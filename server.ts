import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import process from 'node:process';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  extractGroundingSources,
  formatAiScriptOutput,
} from './src/utils/aiScriptParser.ts';
import {
  clampFreeScriptLineCount,
  composeFreeTrendingScript,
  ENGLISH_FREE_TRENDING_QUERIES,
  FREE_SCRIPT_TOPICS,
  FREE_TRENDING_QUERIES,
  getQueryForScriptTopic,
  isValidFreeScriptTopicSelection,
  isValidScriptFormatKey,
  parseGoogleSuggestTerms,
  parseRssSearchItems,
  type FreeScriptTopicSelection,
  type ScriptFormatKey,
} from './src/utils/freeScriptGenerator.ts';
import {
  ENGLISH_HOOK_STYLE_OPTIONS,
  ENGLISH_TONE_OPTIONS,
  getFirstPersonPronounMeta,
  isValidEnglishEndingStyleKey,
  isValidEnglishHookStyleKey,
  isValidEnglishToneKey,
  isValidFirstPersonPronounKey,
  resolveScriptLanguage,
  type EnglishEndingStyleKey,
  type EnglishHookStyleKey,
  type EnglishToneKey,
  type FirstPersonPronounKey,
  type ScriptLanguageKey,
} from './src/utils/scriptPerspective.ts';

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'Chưa cấu hình GEMINI_API_KEY trong Settings > Secrets để gọi Gợi ý Kịch bản AI.'
    ) as Error & { statusCode?: number };
    err.statusCode = 503;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getUpstreamStatus(err: unknown): number {
  if (typeof err === 'object' && err !== null) {
    if ('statusCode' in err && Number.isFinite(Number((err as { statusCode?: unknown }).statusCode))) {
      return Number((err as { statusCode?: unknown }).statusCode);
    }
    if ('status' in err && Number.isFinite(Number((err as { status?: unknown }).status))) {
      return Number((err as { status?: unknown }).status);
    }
  }
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err ?? '').toLowerCase();
  if (msg.includes('resource_exhausted') || msg.includes('"code":429') || msg.includes('429')) {
    return 429;
  }
  return 500;
}

function isRetryableGeminiError(err: unknown): boolean {
  const status = getUpstreamStatus(err);
  const raw = err instanceof Error ? err.message.toLowerCase() : String(err ?? '').toLowerCase();
  if (raw.includes('limit: 0') || raw.includes('quota_limit_value":"0')) {
    return false;
  }
  return status === 429 || status === 500 || status === 503;
}

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchFreeTrendingWebSignals(
  topicHint?: string,
  topicKey?: FreeScriptTopicSelection,
  scriptLanguage: ScriptLanguageKey = 'vi'
) {
  const isEnglishMarket = scriptLanguage === 'en';
  const queryPool = isEnglishMarket
    ? ENGLISH_FREE_TRENDING_QUERIES
    : FREE_TRENDING_QUERIES;
  const randomQuery =
    queryPool[Math.floor(Math.random() * queryPool.length)];
  const mappedTopicQuery = getQueryForScriptTopic(topicKey, scriptLanguage);
  const query =
    topicHint && topicHint.trim().length > 0
      ? topicHint.trim()
      : mappedTopicQuery || randomQuery;

  const rssUrl = isEnglishMarket
    ? `https://news.google.com/rss/search?q=${encodeURIComponent(
        query
      )}&hl=en-US&gl=US&ceid=US:en`
    : `https://news.google.com/rss/search?q=${encodeURIComponent(
        query
      )}&hl=vi&gl=VN&ceid=VN:vi`;
  const suggestUrl = isEnglishMarket
    ? `https://suggestqueries.google.com/complete/search?client=firefox&hl=en&q=${encodeURIComponent(
        query
      )}`
    : `https://suggestqueries.google.com/complete/search?client=firefox&hl=vi&q=${encodeURIComponent(
        query
      )}`;

  const [rssRes, suggestRes] = await Promise.allSettled([
    fetch(rssUrl, { signal: AbortSignal.timeout(3500) }).then((r) =>
      r.ok ? r.text() : ''
    ),
    fetch(suggestUrl, { signal: AbortSignal.timeout(3500) }).then((r) =>
      r.ok ? r.text() : ''
    ),
  ]);

  const rssXml = rssRes.status === 'fulfilled' ? rssRes.value : '';
  const suggestJson = suggestRes.status === 'fulfilled' ? suggestRes.value : '';

  return {
    query,
    rssItems: parseRssSearchItems(rssXml, 5),
    suggestTerms: parseGoogleSuggestTerms(suggestJson),
  };
}

const serverSeenIds = new Set<string>();
const serverSeenSignatures = new Set<string>();

async function buildFreeTrendingResponsePayload(options: {
  topicKey?: FreeScriptTopicSelection;
  topicHint?: string;
  sentenceCount: number;
  scriptFormat?: ScriptFormatKey;
  bilingual: boolean;
  scriptLanguage?: ScriptLanguageKey;
  firstPersonEnabled?: boolean;
  firstPersonPronoun?: FirstPersonPronounKey;
  englishTone?: EnglishToneKey;
  englishHookStyle?: EnglishHookStyleKey;
  englishEndingStyle?: EnglishEndingStyleKey;
  excludeIds: string[];
  excludeSignatures: string[];
  fallbackFromGemini?: boolean;
}) {
  const mergedExcludeIds = Array.from(
    new Set([...options.excludeIds, ...serverSeenIds])
  );
  const mergedExcludeSigs = Array.from(
    new Set([...options.excludeSignatures, ...serverSeenSignatures])
  );
  const signals = await fetchFreeTrendingWebSignals(
    options.topicHint,
    options.topicKey,
    options.scriptLanguage ?? 'vi'
  );
  const composed = composeFreeTrendingScript({
    rssItems: signals.rssItems,
    suggestTerms: signals.suggestTerms,
    bilingualEnabled: options.bilingual,
    scriptLanguage: options.scriptLanguage,
    firstPersonEnabled: options.firstPersonEnabled,
    firstPersonPronoun: options.firstPersonPronoun,
    englishTone: options.englishTone,
    englishHookStyle: options.englishHookStyle,
    englishEndingStyle: options.englishEndingStyle,
    excludeIds: mergedExcludeIds,
    excludeSignatures: mergedExcludeSigs,
    topicKey: options.topicKey,
    topicHint: options.topicHint,
    sentenceCount: options.sentenceCount,
    scriptFormat: options.scriptFormat,
  });

  if (serverSeenIds.size > 4000) serverSeenIds.clear();
  if (serverSeenSignatures.size > 4000) serverSeenSignatures.clear();
  serverSeenIds.add(composed.scriptId);
  serverSeenSignatures.add(composed.scriptSignature);

  return {
    ...composed,
    mode: signals.rssItems.length > 0 ? ('free-web' as const) : ('free-offline' as const),
    fallbackFromGemini: Boolean(options.fallbackFromGemini),
  };
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/ai/suggest-script', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as {
      mode?: unknown;
      topicKey?: unknown;
      topic?: unknown;
      sentenceCount?: unknown;
      scriptFormat?: unknown;
      bilingualEnabled?: unknown;
      scriptLanguage?: unknown;
      firstPersonEnabled?: unknown;
      firstPersonPronoun?: unknown;
      englishTone?: unknown;
      englishHookStyle?: unknown;
      englishEndingStyle?: unknown;
      excludeIds?: unknown;
      excludeSignatures?: unknown;
    };

    const requestedMode = body.mode === 'gemini' ? 'gemini' : 'free';
    const topicKey: FreeScriptTopicSelection = isValidFreeScriptTopicSelection(body.topicKey)
      ? body.topicKey
      : 'all';
    const topicHint =
      typeof body.topic === 'string' && body.topic.trim().length > 0
        ? body.topic.trim().slice(0, 120)
        : '';
    const sentenceCount = clampFreeScriptLineCount(body.sentenceCount);
    const scriptFormat: ScriptFormatKey = isValidScriptFormatKey(body.scriptFormat)
      ? body.scriptFormat
      : 'auto';
    const bilingual = Boolean(body.bilingualEnabled);
    const scriptLanguage: ScriptLanguageKey = resolveScriptLanguage(
      body.scriptLanguage as ScriptLanguageKey | undefined,
      bilingual
    );
    const firstPersonEnabled = Boolean(body.firstPersonEnabled);
    const firstPersonPronoun: FirstPersonPronounKey = isValidFirstPersonPronounKey(
      body.firstPersonPronoun
    )
      ? body.firstPersonPronoun
      : 'toi';
    const englishTone: EnglishToneKey = isValidEnglishToneKey(body.englishTone)
      ? body.englishTone
      : 'auto';
    const englishHookStyle: EnglishHookStyleKey = isValidEnglishHookStyleKey(
      body.englishHookStyle
    )
      ? body.englishHookStyle
      : 'auto';
    const englishEndingStyle: EnglishEndingStyleKey = isValidEnglishEndingStyleKey(
      body.englishEndingStyle
    )
      ? body.englishEndingStyle
      : 'none';
    const excludeIds = Array.isArray(body.excludeIds)
      ? body.excludeIds.filter((id): id is string => typeof id === 'string')
      : [];
    const excludeSignatures = Array.isArray(body.excludeSignatures)
      ? body.excludeSignatures.filter((sig): sig is string => typeof sig === 'string')
      : [];

    if (requestedMode === 'free') {
      const freePayload = await buildFreeTrendingResponsePayload({
        topicKey,
        topicHint,
        sentenceCount,
        scriptFormat,
        bilingual,
        scriptLanguage,
        firstPersonEnabled,
        firstPersonPronoun,
        englishTone,
        englishHookStyle,
        englishEndingStyle,
        excludeIds,
        excludeSignatures,
      });
      res.json(freePayload);
      return;
    }

    try {
      const topicLabel =
        topicKey !== 'all'
          ? FREE_SCRIPT_TOPICS.find((t) => t.key === topicKey)?.label
          : '';
      const isEnglishOnly = scriptLanguage === 'en';
      const effectiveTopic =
        topicHint ||
        (isEnglishOnly && topicKey !== 'all'
          ? getQueryForScriptTopic(topicKey, 'en')
          : topicLabel) ||
        (isEnglishOnly
          ? 'stoicism, dark psychology, emotional healing, and late-night life truths trending on US/UK Shorts and Reels'
          : 'châm ngôn sống, đạo lý tỉnh thức, tình yêu, chữa lành tâm hồn đang viral trên TikTok/Reels Việt Nam hiện nay');
      const ai = getGeminiClient();
      const pronounMeta = getFirstPersonPronounMeta(firstPersonPronoun);

      const isBilingualMode = scriptLanguage === 'bilingual';
      const formatInstruction = isBilingualMode
        ? 'Mỗi dòng kịch bản bắt buộc theo đúng định dạng song ngữ: Tiếng Việt tự nhiên | English natural translation'
        : isEnglishOnly
        ? 'Each line must be a complete, poetic, natural US/UK English sentence (10-16 words, easy to narrate aloud).'
        : 'Mỗi dòng là một câu thoại tiếng Việt hoàn chỉnh, sâu lắng, dễ đọc thành tiếng.';

      const povInstruction = firstPersonEnabled
        ? isEnglishOnly
          ? pronounMeta.isAudienceAddress
            ? '- POV RULE: Write in warm first-person conversational storytelling addressing listeners directly ("my friends", "I / my").'
            : '- POV RULE: Strictly write in FIRST-PERSON ("I / my / myself"), sharing personal reflections rather than lecturing "you".'
          : `- NGÔI KỂ: Bắt buộc viết toàn bộ kịch bản và tiêu đề theo ${pronounMeta.promptDesc}.`
        : '';

      const toneMeta = ENGLISH_TONE_OPTIONS.find((t) => t.key === englishTone);
      const hookMeta = ENGLISH_HOOK_STYLE_OPTIONS.find((h) => h.key === englishHookStyle);
      const enToneInstruction =
        isEnglishOnly && englishTone !== 'auto' && toneMeta
          ? `- VOICE TONE: ${toneMeta.label} (${toneMeta.desc}).`
          : '';
      const enHookInstruction =
        isEnglishOnly && englishHookStyle !== 'auto' && hookMeta
          ? `- HOOK FORMULA: Match the "${hookMeta.label}" hook pattern (${hookMeta.desc}).`
          : '';
      const enEndingInstruction =
        isEnglishOnly && englishEndingStyle === 'save-cta'
          ? '- ENDING: Close the final line with a soft English reminder inviting viewers to save the video.'
          : isEnglishOnly && englishEndingStyle === 'infinite-loop'
          ? '- ENDING: Close the final line as an infinite loop bridging smoothly back into line 1.'
          : '';

      const isTopList = scriptFormat === 'top-list';
      const prompt = isEnglishOnly
        ? isTopList
          ? [
              `Use Google Search to find viral US/UK short-video ideas in the "${sentenceCount} things / signs / unspoken rules" format about: ${effectiveTopic}.`,
              `Write 1 English short-video script:`,
              `- Line 1 MUST be uppercase: HOOK: ${sentenceCount} <CATCHY UPPERCASE ENGLISH TITLE>`,
              `- Followed by exactly ${sentenceCount} distinct, concise English lines (8-15 words each). ${formatInstruction}`,
              `- DO NOT add numbering prefixes (no 1., 2., 3. or bullet symbols).`,
              `- Wrap 1 impactful word in *asterisks* per line for emphasis.`,
              enToneInstruction,
              enHookInstruction,
              enEndingInstruction,
              povInstruction,
              `Return ONLY the HOOK: line and the ${sentenceCount} unnumbered lines.`,
            ]
              .filter(Boolean)
              .join('\n')
          : [
              `Use Google Search to find resonant philosophy, stoicism, psychology, and healing quotes trending on US/UK Shorts/TikTok/Reels about: ${effectiveTopic}.`,
              `Write 1 idiomatic English short-video script:`,
              `- Line 1 MUST be: HOOK: <SHORT CATCHY UPPERCASE ENGLISH TITLE UNDER 10 WORDS>`,
              `- Followed by exactly ${sentenceCount} poetic English sentences (10-16 words each). ${formatInstruction}`,
              `- Wrap 1 impactful word in *asterisks* per line and optionally include 1-2 [pause 0.6s] pause tags.`,
              enToneInstruction,
              enHookInstruction,
              enEndingInstruction,
              povInstruction,
              `Return ONLY the HOOK: line and the ${sentenceCount} script lines without numbering.`,
            ]
              .filter(Boolean)
              .join('\n')
        : isTopList
        ? [
            `Hãy sử dụng Google Search để tìm các ý tưởng dạng "${sentenceCount} điều / ${sentenceCount} cảm giác / ${sentenceCount} dấu hiệu" đang viral trên TikTok/Reels về chủ đề: ${effectiveTopic}.`,
            `Biên tập thành 1 kịch bản video ngắn gồm:`,
            `- Dòng đầu tiên bắt buộc viết theo dạng tự nhiên: HOOK: ${sentenceCount} <chủ đề thu hút bằng chữ IN HOA, ví dụ: ${sentenceCount} CẢM GIÁC CHỈ NGƯỜI YÊU XA MỚI HIỂU>`,
            `- Tiếp theo là đúng ${sentenceCount} dòng ý riêng biệt (mỗi dòng 1 câu súc tích ~8-15 chữ chạm đúng tâm lý). ${formatInstruction}`,
            `- TUYỆT ĐỐI KHÔNG đánh số thứ tự (không viết 1., 2., 3. hay dấu gạch đầu dòng trước mỗi câu).`,
            `- Dùng dấu *từ khóa* để tô nổi 1 từ đắt giá trong mỗi câu.`,
            povInstruction,
            `Chỉ trả về đúng dòng HOOK: và đúng ${sentenceCount} dòng không đánh số, không giải thích thêm.`,
          ]
            .filter(Boolean)
            .join('\n')
        : [
            `Hãy sử dụng Google Search để tìm các câu châm ngôn, triết lý sống hoặc đạo lý sâu sắc đang được chia sẻ nhiều và trending hiện nay về chủ đề: ${effectiveTopic}.`,
            `Từ kết quả tìm kiếm thực tế đó, hãy biên tập thành 1 kịch bản video ngắn dạng đạo lý gồm:`,
            `- Dòng đầu tiên bắt buộc viết: HOOK: <câu tiêu đề giật gân giữ chân 3 giây đầu bằng chữ IN HOA ngắn gọn>`,
            `- Tiếp theo là đúng ${sentenceCount} dòng kịch bản (mỗi dòng 1 câu ngắn ~10-16 chữ để khớp phụ đề video, liền mạch từ mở đầu đến kết thúc). ${formatInstruction}`,
            `- Dùng dấu *từ khóa* để tô nổi 1 từ đắt giá trong mỗi câu, và có thể chèn 1-2 thẻ [ngừng 0.6s] ở đoạn cần lắng đọng.`,
            povInstruction,
            `Chỉ trả về đúng dòng HOOK: và đúng ${sentenceCount} dòng kịch bản, không giải thích dài dòng, không đánh số thứ tự.`,
          ]
            .filter(Boolean)
            .join('\n');

      const systemInstruction = isEnglishOnly
        ? 'You are an expert English TikTok/Shorts/Reels scriptwriter specializing in philosophy, emotional storytelling, and healing. Always follow the exact HOOK + unnumbered lines format.'
        : 'Bạn là biên tập viên kịch bản video ngắn tiếng Việt (TikTok/Shorts/Reels) chuyên phong cách triết lý sống và chữa lành. Luôn tìm câu nói thịnh hành mới qua Google Search và trình bày đúng định dạng studio yêu cầu.';

      const candidateConfigs = [
        {
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            tools: [{ googleSearch: {} }],
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        },
        {
          model: 'gemini-3.1-flash-lite',
          contents: prompt,
          config: {
            tools: [{ googleSearch: {} }],
            systemInstruction,
          },
        },
      ];

      let response: Awaited<ReturnType<typeof ai.models.generateContent>> | null = null;
      let lastError: unknown = null;

      for (const reqParams of candidateConfigs) {
        const maxAttempts = 2;
        let switchModel = false;
        for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
          try {
            response = await ai.models.generateContent(reqParams);
            break;
          } catch (err) {
            lastError = err;
            const status = getUpstreamStatus(err);
            if (attempt < maxAttempts && isRetryableGeminiError(err)) {
              const delayMs = 650 * attempt + Math.floor(Math.random() * 200);
              await sleep(delayMs);
              continue;
            }
            if (status === 429) {
              switchModel = true;
            }
            break;
          }
        }
        if (response) break;
        if (!switchModel) break;
      }

      if (!response) {
        throw lastError ?? new Error('Không nhận được phản hồi từ Gemini.');
      }

      const rawText = (response.text ?? '').trim();
      const formatted = formatAiScriptOutput(rawText, {
        maxLines: sentenceCount,
        preserveNumbering: false,
      });

      if (!formatted.scriptText || formatted.lineCount === 0) {
        throw new Error('Gemini output empty');
      }

      const groundingChunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      const sources = extractGroundingSources(groundingChunks);

      res.json({
        scriptText: formatted.scriptText,
        hookText: formatted.hookText,
        lineCount: formatted.lineCount,
        sources,
        mode: 'gemini',
      });
    } catch (err) {
      const rawMessage = err instanceof Error ? err.message : String(err ?? 'Unknown error');
      console.warn('[POST /api/ai/suggest-script] Falling back to Free mode:', rawMessage);
      const fallbackPayload = await buildFreeTrendingResponsePayload({
        topicKey,
        topicHint,
        sentenceCount,
        scriptFormat,
        bilingual,
        scriptLanguage,
        firstPersonEnabled,
        firstPersonPronoun,
        englishTone,
        englishHookStyle,
        englishEndingStyle,
        excludeIds,
        excludeSignatures,
        fallbackFromGemini: true,
      });
      res.json(fallbackPayload);
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const isHmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        port: PORT,
        allowedHosts: true,
        hmr: isHmrDisabled ? false : { server: httpServer },
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
