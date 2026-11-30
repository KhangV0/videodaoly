import { extractHookAndScript } from './sceneEngine';
import {
  buildCustomKeywordScriptCraft,
  inferTopicFromCustomKeyword,
} from './customKeywordScript';
import {
  FREE_SCRIPT_TOPICS,
  FREE_VIRAL_SCRIPT_SETS,
  THEME_COMPOSER_POOLS,
  type FreeScriptTopicSelection,
} from './freeScriptGenerator';
import {
  ENGLISH_TOPIC_HOOKS,
  TWO_PERSON_POV_SCRIPT_SETS,
  applyEnglishToneToLine,
  formatEnglishHookByStyle,
  highlightEnglishKeywordIfMissing,
  renderTwoPersonTemplateString,
  resolveScriptLanguage,
  transformEnglishHookToFirstPerson,
  transformEnglishLineToFirstPerson,
  transformVietnameseHookToFirstPerson,
  transformVietnameseLineToFirstPerson,
  type EnglishHookStyleKey,
  type EnglishToneKey,
  type FirstPersonPronounKey,
  type ScriptLanguageKey,
} from './scriptPerspective';
import { TOP_LIST_SCRIPT_POOL } from './topListScripts';

export type HookAngleKey = 'curiosity' | 'pain' | 'direct';

export interface HookAngleOption {
  angle: HookAngleKey;
  angleLabel: string;
  description: string;
  hookText: string;
}

const VI_STOPWORDS = new Set([
  'những', 'nhung', 'không', 'khong', 'được', 'duoc', 'trong', 'người', 'nguoi',
  'chỉ', 'nhưng', 'cũng', 'vẫn', 'luôn', 'một', 'điều', 'cách', 'lúc', 'khi',
  'rằng', 'nếu', 'của', 'với', 'bằng', 'cho', 'đến', 'để', 'mình', 'bạn',
  'chính', 'làm', 'phải', 'thấy', 'biết', 'muốn', 'đừng', 'hãy', 'rồi',
  'từng', 'đang', 'nào', 'này', 'kia', 'đây', 'ấy', 'thì', 'vì', 'mà',
]);

/**
 * Ensures a Vietnamese line contains at least one `*keyword*` emphasis span
 * without touching `[ngừng ...]` tags or already-highlighted text.
 */
export function highlightVietnameseKeywordIfMissing(viLine: string): string {
  const trimmed = viLine.trim();
  if (!trimmed || /\*[^*]+\*/.test(trimmed)) {
    return trimmed;
  }

  const tokens = trimmed.split(/(\s+)/);
  let bestIdx = -1;
  let bestScore = -1;

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (!tok || /^\s+$/.test(tok) || tok.startsWith('[')) continue;
    const match = tok.match(/^([^\p{L}]*)([\p{L}]{2,})([^\p{L}]*)$/u);
    if (!match) continue;
    const lower = match[2].toLowerCase();
    if (lower.length < 3 || VI_STOPWORDS.has(lower)) continue;
    const positionBonus = (i / Math.max(1, tokens.length)) * 2.5;
    const score = lower.length + positionBonus;
    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }

  if (bestIdx === -1) return trimmed;
  tokens[bestIdx] = tokens[bestIdx].replace(
    /^([^\p{L}]*)([\p{L}]{2,})([^\p{L}]*)$/u,
    '$1*$2*$3'
  );
  return tokens.join('');
}

function extractFocusSubjectFromScript(params: {
  scriptText: string;
  customKeyword?: string;
  topicKey?: FreeScriptTopicSelection;
  isEnglish: boolean;
}): { viSubject: string; enSubject: string } {
  const cleanKw = (params.customKeyword ?? '').trim();
  if (cleanKw) {
    return {
      viSubject: cleanKw.toUpperCase(),
      enSubject: cleanKw.toUpperCase(),
    };
  }

  const parsed = extractHookAndScript(params.scriptText);
  const starredMatch = parsed.lines.join(' ').match(/\*([^*]{2,28})\*/);
  if (starredMatch) {
    const kw = starredMatch[1].trim().toUpperCase();
    return { viSubject: kw, enSubject: kw };
  }

  if (params.topicKey && params.topicKey !== 'all') {
    const meta = FREE_SCRIPT_TOPICS.find((t) => t.key === params.topicKey);
    if (meta) {
      const shortLabel = meta.label.split('(')[0].trim().toUpperCase();
      const enPool = ENGLISH_TOPIC_HOOKS[params.topicKey];
      const enTopicShort =
        enPool?.[0]
          ?.replace(/^(?:THE |STOP |NOBODY TELLS YOU THIS ABOUT )/i, '')
          .slice(0, 26)
          .trim() || 'QUIET PEACE';
      return {
        viSubject: shortLabel,
        enSubject: params.isEnglish ? enTopicShort : 'LIFE & PEACE',
      };
    }
  }

  return {
    viSubject: 'CUỘC SỐNG & CẢM XÚC',
    enSubject: 'QUIET INNER PEACE',
  };
}

/**
 * Generates 3 distinct viral Hook title angles (Curiosity / Pain / Direct)
 * matching the current script, topic, keyword, language, and 1st-person POV.
 */
export function generateThreeHookAngles(params: {
  scriptText: string;
  currentHook?: string;
  topicKey?: FreeScriptTopicSelection;
  customKeyword?: string;
  scriptLanguage?: ScriptLanguageKey;
  bilingualEnabled?: boolean;
  firstPersonEnabled?: boolean;
  firstPersonPronoun?: FirstPersonPronounKey;
  englishHookStyle?: EnglishHookStyleKey;
  isTopList?: boolean;
  excludeTitles?: string[];
  seed?: number;
}): HookAngleOption[] {
  const scriptLanguage = resolveScriptLanguage(
    params.scriptLanguage,
    params.bilingualEnabled
  );
  const isEn = scriptLanguage === 'en';
  const cleanKw = (params.customKeyword ?? '').trim();
  const inferredTopic = cleanKw ? inferTopicFromCustomKeyword(cleanKw) : null;
  const effectiveTopic: FreeScriptTopicSelection =
    params.topicKey && params.topicKey !== 'all'
      ? params.topicKey
      : inferredTopic ?? 'all';
  const parsedLines = extractHookAndScript(params.scriptText).lines;
  const lineCount = Math.max(3, parsedLines.length || 5);
  const seed = Math.abs(params.seed ?? 0);
  const pronoun: FirstPersonPronounKey = params.firstPersonPronoun ?? 'toi';
  const fpEnabled = Boolean(params.firstPersonEnabled);
  const { viSubject, enSubject } = extractFocusSubjectFromScript({
    scriptText: params.scriptText,
    customKeyword: cleanKw,
    topicKey: effectiveTopic,
    isEnglish: isEn,
  });

  const isTwoPerson =
    fpEnabled && (pronoun === 'anh' || pronoun === 'em');
  const otherUpper = pronoun === 'anh' ? 'EM' : 'ANH';
  const selfUpper = pronoun === 'anh' ? 'ANH' : 'EM';

  const topicKeyResolved =
    effectiveTopic === 'all' ? 'mindset' : effectiveTopic;

  const customCraft = cleanKw
    ? buildCustomKeywordScriptCraft({
        keyword: cleanKw,
        scriptLanguage,
        firstPersonEnabled: fpEnabled,
        firstPersonPronoun: pronoun,
        isTopList: params.isTopList,
        lineCount,
        topicKey: topicKeyResolved,
        variantIndex: seed,
      })
    : null;

  const curiosityCandidatesEn = [
    customCraft?.hookEn,
    `WHAT NOBODY TELLS YOU ABOUT ${enSubject}`,
    `${lineCount} QUIET SIGNS ABOUT ${enSubject} NOBODY MENTIONS`,
    `WHY ${enSubject} HITS DIFFERENT AFTER MIDNIGHT`,
  ].filter((x): x is string => Boolean(x));

  const painCandidatesEn = [
    `THE QUIET HURT OF ${enSubject} AT 2 AM`,
    `POV: YOU CARRIED ${enSubject} ALONE FOR TOO LONG`,
    `IT HURTS MOST WHEN NOBODY NOTICES YOUR ${enSubject}`,
    `WHAT SILENCE HIDES BEHIND ${enSubject}`,
  ];

  const enTopicList =
    ENGLISH_TOPIC_HOOKS[topicKeyResolved] ?? ENGLISH_TOPIC_HOOKS.mindset;
  const directCandidatesEn = [
    `UNPOPULAR TRUTH ABOUT ${enSubject}`,
    enTopicList[seed % enTopicList.length],
    enTopicList[(seed + 1) % enTopicList.length],
    `STOP IGNORING THIS TRUTH ABOUT ${enSubject}`,
  ];

  const curiosityCandidatesVi = [
    customCraft?.hookVi,
    params.isTopList
      ? `${lineCount} DẤU HIỆU VỀ ${viSubject} ÍT AI NHẬN RA SỚM`
      : `ĐIỀU ÍT AI NÓI VỀ ${viSubject} MÀ BẠN NÊN NGHE MỘT LẦN`,
    `SỰ THẬT PHÍA SAU ${viSubject} KHIẾN NHIỀU NGƯỜI LẶNG LẼ GẬT ĐẦU`,
    `TẠI SAO CÀNG TRƯỞNG THÀNH, CHUYỆN ${viSubject} CÀNG KHÓ NÓI RA`,
  ].filter((x): x is string => Boolean(x));

  const painCandidatesVi = [
    isTwoPerson
      ? `${otherUpper} À, ĐÊM NAY ${selfUpper} LẠI CHÔNG CHÊNH VÌ ${viSubject}`
      : `CẢM GIÁC NẶNG LÒNG NHẤT VỀ ${viSubject} LÚC 2 GIỜ SÁNG`,
    `NGOÀI MẶT CỐ TỎ RA ỔN, BÊN TRONG ĐÃ MỆT NHOÀI VÌ ${viSubject}`,
    `AI TỪNG MỘT MÌNH ĐI QUA ${viSubject} MỚI HIỂU NỖI BUỒN NÀY`,
    `ĐỌC CHẬM LẠI 10 GIÂY NẾU HÔM NAY BẠN THẤY MỆT VÌ ${viSubject}`,
  ];

  const poolHooks =
    (
      THEME_COMPOSER_POOLS.find((p) => p.topicKey === topicKeyResolved)?.hooks ??
      FREE_VIRAL_SCRIPT_SETS.filter((e) => e.topicKey === topicKeyResolved).map(
        (e) => e.hook
      )
    ).filter(Boolean) || [];

  const directCandidatesVi = [
    `SỰ THẬT THẲNG THẮN VỀ ${viSubject} ĐỪNG TỰ LỪA DỐI NỮA`,
    poolHooks[seed % Math.max(1, poolHooks.length)] ??
      `ĐỪNG ĐỂ ${viSubject} LẤY MẤT SỰ BÌNH YÊN CỦA BẠN`,
    `ĐỪNG BỎ QUA NẾU ${viSubject} ĐANG KHIẾN BẠN CHÙN BƯỚC`,
    `CHỈ MỘT CÂU NÓI GIÚP BẠN TỈNH NGỘ GIỮA ${viSubject}`,
  ];

  const formatCandidate = (raw: string, angle: HookAngleKey): string => {
    let out = raw.trim().toUpperCase();
    if (isEn) {
      if (fpEnabled) {
        out = transformEnglishHookToFirstPerson(out, pronoun);
      }
      if (params.englishHookStyle && params.englishHookStyle !== 'auto') {
        const mappedStyle =
          angle === 'curiosity'
            ? 'curiosity-gap'
            : angle === 'pain'
            ? 'pov'
            : params.englishHookStyle;
        out = formatEnglishHookByStyle(out, mappedStyle, topicKeyResolved, {
          isTopList: params.isTopList,
          countN: lineCount,
        });
      }
      return out;
    }

    if (fpEnabled) {
      out = transformVietnameseHookToFirstPerson(out, pronoun, {
        topicKey: effectiveTopic === 'all' ? undefined : effectiveTopic,
      });
    }
    return out;
  };

  const seenUpper = new Set<string>(
    [params.currentHook ?? '', ...(params.excludeTitles ?? [])]
      .map((t) => t.trim().toUpperCase())
      .filter(Boolean)
  );

  const pickUniqueFrom = (
    candidates: string[],
    angle: HookAngleKey
  ): string => {
    const rotated = candidates.map(
      (_, i) => candidates[(i + seed) % candidates.length]
    );
    for (const cand of rotated) {
      const formatted = formatCandidate(cand, angle);
      if (!seenUpper.has(formatted)) {
        seenUpper.add(formatted);
        return formatted;
      }
    }
    const fallback = formatCandidate(rotated[0], angle);
    seenUpper.add(fallback);
    return fallback;
  };

  return [
    {
      angle: 'curiosity',
      angleLabel: isEn ? 'Curiosity Gap' : 'Gây tò mò',
      description: isEn
        ? 'Opens an untold question in the first 2 seconds'
        : 'Khơi sự tò mò giữ chân người xem 3 giây đầu',
      hookText: pickUniqueFrom(
        isEn ? curiosityCandidatesEn : curiosityCandidatesVi,
        'curiosity'
      ),
    },
    {
      angle: 'pain',
      angleLabel: isEn ? 'Emotional Pain' : 'Chạm nỗi đau',
      description: isEn
        ? 'Hits raw 2 AM vulnerability and empathy'
        : 'Đánh thẳng vào tâm sự & cảm giác đồng cảm sâu',
      hookText: pickUniqueFrom(
        isEn ? painCandidatesEn : painCandidatesVi,
        'pain'
      ),
    },
    {
      angle: 'direct',
      angleLabel: isEn ? 'Bold Truth' : 'Trực diện',
      description: isEn
        ? 'Sharp contrarian statement that sparks saves/comments'
        : 'Câu khẳng định mạnh mẽ, dễ tạo tranh luận & lưu video',
      hookText: pickUniqueFrom(
        isEn ? directCandidatesEn : directCandidatesVi,
        'direct'
      ),
    },
  ];
}

function normalizeLineCompare(text: string): string {
  return text
    .replace(/\*+/g, '')
    .replace(/\[[^\]]+\]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function paraphraseCustomVietnameseLine(line: string, seed: number): string {
  const trimmed = line.trim();
  const body = trimmed.replace(/^[\s•\-–]+/, '');
  const lowerStart = body.startsWith('*')
    ? '*' + body.charAt(1).toLowerCase() + body.slice(2)
    : body.charAt(0).toLowerCase() + body.slice(1);

  const transforms: Array<(s: string) => string> = [
    (s) =>
      s.replace(/^Có những /i, 'Không ít ').replace(/^Đừng /i, 'Hãy thôi '),
    (s) =>
      /^Thật ra|^Có lẽ|^Đôi khi/i.test(s)
        ? s.replace(/^(?:Thật ra|Có lẽ|Đôi khi),?\s*/i, 'Suy cho cùng, ')
        : `Đôi khi, ${lowerStart}`,
    (s) =>
      /\[ngừng[^\]]+\]/i.test(s)
        ? s.replace(/\s*\[ngừng[^\]]+\]\s*/gi, ', ')
        : s.includes(',')
        ? s.replace(/,\s*/, ' [ngừng 0.5s] ')
        : `Có lẽ, ${lowerStart}`,
  ];

  for (let i = 0; i < transforms.length; i++) {
    const candidate = highlightVietnameseKeywordIfMissing(
      transforms[(seed + i) % transforms.length](body)
    );
    if (normalizeLineCompare(candidate) !== normalizeLineCompare(trimmed)) {
      return candidate;
    }
  }
  return highlightVietnameseKeywordIfMissing(`Thật ra, ${lowerStart}`);
}

function paraphraseCustomEnglishLine(line: string, seed: number): string {
  const trimmed = line.trim();
  const lowerStart = trimmed.startsWith('*')
    ? '*' + trimmed.charAt(1).toLowerCase() + trimmed.slice(2)
    : trimmed.charAt(0).toLowerCase() + trimmed.slice(1);

  const transforms: Array<(s: string) => string> = [
    (s) => s.replace(/^Never /i, 'Stop ').replace(/^Always /i, 'Quietly '),
    (s) =>
      /^(?:Sometimes|Honestly|Quietly)/i.test(s)
        ? s.replace(/^(?:Sometimes|Honestly|Quietly),?\s*/i, 'Deep down, ')
        : `Quietly, ${lowerStart}`,
    (s) =>
      /\[pause[^\]]+\]/i.test(s)
        ? s.replace(/\s*\[pause[^\]]+\]\s*/gi, ', ')
        : `Honestly, ${lowerStart}`,
  ];

  for (let i = 0; i < transforms.length; i++) {
    const candidate = highlightEnglishKeywordIfMissing(
      transforms[(seed + i) % transforms.length](trimmed)
    );
    if (normalizeLineCompare(candidate) !== normalizeLineCompare(trimmed)) {
      return candidate;
    }
  }
  return highlightEnglishKeywordIfMissing(`Quietly, ${lowerStart}`);
}

/**
 * Rewrites a single line inside `scriptText` (preserving all other lines, bilingual split,
 * POV pronouns, and `*keyword*` highlights), strictly guaranteeing the rewritten line differs.
 */
export function rewriteSingleScriptLine(params: {
  scriptText: string;
  lineIndex: number;
  topicKey?: FreeScriptTopicSelection;
  customKeyword?: string;
  scriptLanguage?: ScriptLanguageKey;
  bilingualEnabled?: boolean;
  firstPersonEnabled?: boolean;
  firstPersonPronoun?: FirstPersonPronounKey;
  englishTone?: EnglishToneKey;
  variantSeed?: number;
}): {
  updatedScriptText: string;
  previousLine: string;
  nextLine: string;
} {
  const parsed = extractHookAndScript(params.scriptText);
  const lines = [...parsed.lines];
  if (
    params.lineIndex < 0 ||
    params.lineIndex >= lines.length ||
    lines.length === 0
  ) {
    return {
      updatedScriptText: params.scriptText,
      previousLine: '',
      nextLine: '',
    };
  }

  const previousLine = lines[params.lineIndex];
  const scriptLanguage = resolveScriptLanguage(
    params.scriptLanguage,
    params.bilingualEnabled
  );
  const cleanKw = (params.customKeyword ?? '').trim();
  const inferredTopic = cleanKw ? inferTopicFromCustomKeyword(cleanKw) : null;
  const effectiveTopic: FreeScriptTopicSelection =
    params.topicKey && params.topicKey !== 'all'
      ? params.topicKey
      : inferredTopic ?? 'all';
  const fpEnabled = Boolean(params.firstPersonEnabled);
  const pronoun: FirstPersonPronounKey = params.firstPersonPronoun ?? 'toi';
  const enTone: EnglishToneKey = params.englishTone ?? 'auto';
  const seed = Math.abs(params.variantSeed ?? 0);

  const otherLinesNorm = new Set(
    lines
      .filter((_, idx) => idx !== params.lineIndex)
      .map((ln) => normalizeLineCompare(ln.split('|')[0] ?? ln))
  );
  const prevNorm = normalizeLineCompare(previousLine.split('|')[0] ?? previousLine);
  const prevEnNorm = normalizeLineCompare(previousLine.split('|')[1] ?? previousLine);

  const poolCandidates: Array<{ vi: string; en: string }> = [];

  if (
    fpEnabled &&
    (pronoun === 'anh' || pronoun === 'em') &&
    (effectiveTopic === 'all' || effectiveTopic === 'two-person-confession')
  ) {
    for (const set of TWO_PERSON_POV_SCRIPT_SETS) {
      for (const ln of set.lines) {
        poolCandidates.push({
          vi: renderTwoPersonTemplateString(ln.vi, pronoun),
          en: ln.en,
        });
      }
    }
  }

  const matchingPools =
    effectiveTopic === 'all'
      ? THEME_COMPOSER_POOLS
      : THEME_COMPOSER_POOLS.filter((p) => p.topicKey === effectiveTopic);
  const activePools = matchingPools.length > 0 ? matchingPools : THEME_COMPOSER_POOLS;

  const targetSlot = Math.min(7, Math.max(0, Math.round((params.lineIndex / Math.max(1, lines.length - 1)) * 7)));
  for (const pool of activePools) {
    for (const item of pool.slots[targetSlot] ?? []) {
      poolCandidates.push(item);
    }
  }
  for (const entry of FREE_VIRAL_SCRIPT_SETS) {
    if (effectiveTopic === 'all' || entry.topicKey === effectiveTopic) {
      for (const item of entry.lines) {
        poolCandidates.push(item);
      }
    }
  }
  for (const top of TOP_LIST_SCRIPT_POOL) {
    if (effectiveTopic === 'all' || top.topicKey === effectiveTopic) {
      for (const item of top.items) {
        poolCandidates.push(item);
      }
    }
  }

  const formatCandidate = (pair: { vi: string; en: string }): string => {
    const viOut = fpEnabled
      ? transformVietnameseLineToFirstPerson(pair.vi, pronoun, {
          index: params.lineIndex,
          topicKey: effectiveTopic === 'all' ? undefined : effectiveTopic,
        })
      : pair.vi;
    const enPov = fpEnabled
      ? transformEnglishLineToFirstPerson(pair.en, pronoun, {
          index: params.lineIndex,
        })
      : pair.en;
    const enOut = highlightEnglishKeywordIfMissing(
      scriptLanguage === 'en' && enTone !== 'auto'
        ? applyEnglishToneToLine(enPov, enTone, { index: params.lineIndex })
        : enPov
    );

    if (scriptLanguage === 'en') return enOut;
    if (scriptLanguage === 'bilingual' || previousLine.includes('|')) {
      return `${viOut} | ${enOut}`;
    }
    return viOut;
  };

  let pickedNextLine = '';
  if (poolCandidates.length > 0) {
    const startIdx = (seed * 3 + params.lineIndex * 5) % poolCandidates.length;
    for (let step = 0; step < poolCandidates.length; step++) {
      const rawCand = poolCandidates[(startIdx + step) % poolCandidates.length];
      const formatted = formatCandidate(rawCand);
      const viNorm = normalizeLineCompare(formatted.split('|')[0] ?? formatted);
      const enNorm = normalizeLineCompare(formatted.split('|')[1] ?? formatted);
      const changed =
        scriptLanguage === 'en' ? enNorm !== prevEnNorm : viNorm !== prevNorm;
      if (changed && !otherLinesNorm.has(viNorm)) {
        pickedNextLine = formatted;
        break;
      }
    }
  }

  if (!pickedNextLine) {
    if (previousLine.includes('|')) {
      const [viPart, ...rest] = previousLine.split('|');
      const enPart = rest.join('|').trim();
      pickedNextLine = `${paraphraseCustomVietnameseLine(viPart, seed)} | ${paraphraseCustomEnglishLine(
        enPart || 'Keep protecting your inner peace every single day.',
        seed
      )}`;
    } else if (scriptLanguage === 'en') {
      pickedNextLine = paraphraseCustomEnglishLine(previousLine, seed);
    } else {
      pickedNextLine = paraphraseCustomVietnameseLine(previousLine, seed);
    }
  }

  lines[params.lineIndex] = pickedNextLine;
  const updatedScriptText = parsed.extractedHook
    ? [`HOOK: ${parsed.extractedHook}`, ...lines].join('\n')
    : lines.join('\n');

  return {
    updatedScriptText,
    previousLine,
    nextLine: pickedNextLine,
  };
}

export interface EngagementCriterion {
  key: 'hook' | 'rhythm' | 'emphasis' | 'pacing' | 'ending';
  label: string;
  score: number;
  maxScore: number;
  status: 'good' | 'warn' | 'weak';
  tip: string;
}

export interface ScriptEngagementReport {
  totalScore: number;
  grade: 'A' | 'B' | 'C' | 'D';
  verdict: string;
  criteria: EngagementCriterion[];
  canAutoPolish: boolean;
  missingHighlightLines: number;
  hasPauseTag: boolean;
}

function countWordsInLine(line: string): number {
  const clean = line
    .split('|')[0]
    .replace(/\[[^\]]+\]/g, ' ')
    .replace(/\*/g, '')
    .trim();
  if (!clean) return 0;
  return clean.split(/\s+/).filter(Boolean).length;
}

/**
 * Evaluates hook punch, sentence rhythm variation, `*keyword*` highlights,
 * breathing pauses/WPM comfort, and closing resonance on a 0–100 scale.
 */
export function evaluateScriptEngagementScore(params: {
  hookText: string;
  scriptText: string;
  scriptLanguage?: ScriptLanguageKey;
  bilingualEnabled?: boolean;
}): ScriptEngagementReport {
  const scriptLanguage = resolveScriptLanguage(
    params.scriptLanguage,
    params.bilingualEnabled
  );
  const parsed = extractHookAndScript(params.scriptText);
  const lines = parsed.lines;
  const effectiveHook = (params.hookText || parsed.extractedHook || '').trim();
  const isEn = scriptLanguage === 'en';

  // 1. Hook strength (max 25)
  const hookWords = effectiveHook
    ? effectiveHook.split(/\s+/).filter(Boolean).length
    : 0;
  let hookScore = 0;
  let hookTip = 'Thêm tiêu đề Hook ngắn 4–12 từ để giữ chân 3 giây đầu.';
  if (hookWords > 0) {
    hookScore = 14;
    if (hookWords >= 4 && hookWords <= 13) hookScore += 6;
    else if (hookWords <= 16) hookScore += 3;

    const hasViralTrigger =
      /\b(?:\d+|đừng|sự thật|càng|tại sao|ít ai|nếu|chuyện|giờ sáng|stop|nobody|truth|why|pov|signs|never|2 am)\b/i.test(
        effectiveHook
      ) || /[?!:]/.test(effectiveHook);
    if (hasViralTrigger) {
      hookScore += 5;
      hookTip = 'Hook sắc nét, có từ khóa kích thích tò mò ngay 3 giây đầu.';
    } else {
      hookTip =
        hookWords > 13
          ? 'Hook hơi dài — rút gọn còn 5–11 từ hoặc bấm "3 Hook" để tăng lực.'
          : 'Thử thêm yếu tố tò mò, con số hoặc nỗi đau bằng nút "3 Hook".';
    }
  }
  hookScore = Math.min(25, hookScore);

  // 2. Rhythm & variation (max 25)
  const wordCounts = lines.map(countWordsInLine).filter((c) => c > 0);
  let rhythmScore = 0;
  let rhythmTip = 'Cần tối thiểu 3–8 câu ngắn gọn để tạo nhịp video cuốn.';
  if (wordCounts.length > 0) {
    const countPts =
      wordCounts.length >= 3 && wordCounts.length <= 12
        ? 14
        : wordCounts.length === 2 || wordCounts.length > 12
        ? 10
        : 5;
    const minW = Math.min(...wordCounts);
    const maxW = Math.max(...wordCounts);
    const spread = maxW - minW;
    const spreadPts =
      wordCounts.length >= 2
        ? spread >= 4
          ? 11
          : spread >= 2
          ? 8
          : 5
        : 3;
    rhythmScore = Math.min(25, countPts + spreadPts);
    rhythmTip =
      spread >= 4 && wordCounts.length >= 3
        ? 'Độ dài các câu đan xen tự nhiên, tránh cảm giác đọc đều đều.'
        : wordCounts.length < 3
        ? 'Nên có từ 3–8 câu để giữ nhịp kể chuyện trọn vẹn.'
        : 'Các câu có độ dài khá giống nhau — thử viết lại 1–2 câu ngắn tạo điểm nhấn.';
  }

  // 3. Emphasis *keyword* density (max 20)
  const linesWithStar = lines.filter((ln) => /\*[^*]+\*/.test(ln)).length;
  const missingHighlightLines = Math.max(0, lines.length - linesWithStar);
  const emphasisRatio = lines.length > 0 ? linesWithStar / lines.length : 0;
  const emphasisScore =
    lines.length === 0 ? 0 : Math.round(emphasisRatio * 20);
  const emphasisTip =
    lines.length === 0
      ? 'Thêm kịch bản rồi tô *từ khóa* để phụ đề bật sáng.'
      : missingHighlightLines === 0
      ? 'Tất cả các cảnh đều đã có *từ khóa* nổi bật.'
      : `Còn ${missingHighlightLines} cảnh chưa có *từ khóa* nhấn — bấm "Tối ưu ngay".`;

  // 4. Pacing & Pause tags (max 15)
  const hasPauseTag = lines.some((ln) =>
    /\[(?:ngừng|pause)\s*\d*(?:\.\d+)?s?\]/i.test(ln)
  );
  const avgWords =
    wordCounts.length > 0
      ? wordCounts.reduce((a, b) => a + b, 0) / wordCounts.length
      : 0;
  let pacingScore = 0;
  let pacingTip = isEn
    ? 'Giữ trung bình 8–16 từ/cảnh và chèn 1 thẻ [pause 0.6s] để người nghe kịp thấm.'
    : 'Giữ trung bình 8–17 từ/cảnh và chèn thẻ [ngừng 0.6s] để giọng đọc lắng đọng.';
  if (wordCounts.length > 0) {
    if (avgWords >= 7 && avgWords <= 18) pacingScore += 9;
    else if (avgWords >= 4 && avgWords <= 22) pacingScore += 6;
    else pacingScore += 3;

    if (hasPauseTag) {
      pacingScore += 6;
      pacingTip = 'Nhịp đọc vừa vặn và đã có khoảng lặng [ngừng/pause] tạo cảm xúc.';
    } else if (lines.some((ln) => /[,—…]/.test(ln))) {
      pacingScore += 3;
    }
  }
  pacingScore = Math.min(15, pacingScore);

  // 5. Ending punchline (max 15)
  let endingScore = 0;
  let endingTip = 'Câu kết nên gọn, có *từ khóa* đắt giá hoặc dư âm chiêm nghiệm.';
  if (lines.length > 0) {
    const lastLine = lines[lines.length - 1];
    const lastWords = countWordsInLine(lastLine);
    if (lastWords >= 5 && lastWords <= 18) endingScore += 8;
    else if (lastWords > 0) endingScore += 4;
    if (/\*[^*]+\*/.test(lastLine)) endingScore += 4;
    if (
      /(?:\.\.\.|…|bình yên|chính mình|ngày mai|tự do|cảm ơn|save|peace|remember|silence|yourself|light|home)/i.test(
        lastLine
      )
    ) {
      endingScore += 3;
      endingTip = 'Câu kết có điểm rơi cảm xúc rõ, dễ giữ người xem xem hết.';
    }
  }
  endingScore = Math.min(15, endingScore);

  const totalScore = Math.max(
    0,
    Math.min(100, hookScore + rhythmScore + emphasisScore + pacingScore + endingScore)
  );
  const grade: ScriptEngagementReport['grade'] =
    totalScore >= 85 ? 'A' : totalScore >= 70 ? 'B' : totalScore >= 50 ? 'C' : 'D';

  const verdict =
    totalScore >= 85
      ? 'Kịch bản rất cuốn, nhịp chắc & sẵn sàng lên xu hướng!'
      : totalScore >= 70
      ? 'Khá ổn — tinh chỉnh thêm 1–2 điểm nhấn để tối ưu giữ chân.'
      : totalScore >= 50
      ? 'Cần tăng lực cho Hook hoặc thêm *từ khóa* & khoảng ngừng.'
      : 'Kịch bản còn mỏng — nên tạo Hook mới và nhấn *từ khóa*.';

  const toStatus = (s: number, max: number): 'good' | 'warn' | 'weak' =>
    s >= max * 0.78 ? 'good' : s >= max * 0.45 ? 'warn' : 'weak';

  const criteria: EngagementCriterion[] = [
    {
      key: 'hook',
      label: 'Hook 3 giây đầu',
      score: hookScore,
      maxScore: 25,
      status: toStatus(hookScore, 25),
      tip: hookTip,
    },
    {
      key: 'rhythm',
      label: 'Nhịp câu đa dạng',
      score: rhythmScore,
      maxScore: 25,
      status: toStatus(rhythmScore, 25),
      tip: rhythmTip,
    },
    {
      key: 'emphasis',
      label: 'Nhấn *từ khóa*',
      score: emphasisScore,
      maxScore: 20,
      status: toStatus(emphasisScore, 20),
      tip: emphasisTip,
    },
    {
      key: 'pacing',
      label: 'Khoảng thở & tốc độ',
      score: pacingScore,
      maxScore: 15,
      status: toStatus(pacingScore, 15),
      tip: pacingTip,
    },
    {
      key: 'ending',
      label: 'Câu chốt đọng lại',
      score: endingScore,
      maxScore: 15,
      status: toStatus(endingScore, 15),
      tip: endingTip,
    },
  ];

  return {
    totalScore,
    grade,
    verdict,
    criteria,
    canAutoPolish:
      lines.length > 0 && (missingHighlightLines > 0 || (!hasPauseTag && lines.length >= 3)),
    missingHighlightLines,
    hasPauseTag,
  };
}

/**
 * One-click script optimizer for Feature #4:
 * - Adds `*keyword*` highlights to any line missing emphasis markers.
 * - Inserts one natural `[ngừng 0.6s]` (or `[pause 0.6s]` for English) at midpoint if missing.
 */
export function autoPolishScriptForEngagement(params: {
  scriptText: string;
  scriptLanguage?: ScriptLanguageKey;
  bilingualEnabled?: boolean;
}): {
  nextScriptText: string;
  highlightsAdded: number;
  pauseAdded: boolean;
} {
  const parsed = extractHookAndScript(params.scriptText);
  if (parsed.lines.length === 0) {
    return {
      nextScriptText: params.scriptText,
      highlightsAdded: 0,
      pauseAdded: false,
    };
  }

  const scriptLanguage = resolveScriptLanguage(
    params.scriptLanguage,
    params.bilingualEnabled
  );
  const pauseTag = scriptLanguage === 'en' ? '[pause 0.6s]' : '[ngừng 0.6s]';

  let highlightsAdded = 0;
  const nextLines = parsed.lines.map((line) => {
    if (line.includes('|')) {
      const [viRaw, ...rest] = line.split('|');
      const enRaw = rest.join('|').trim();
      const viNext = highlightVietnameseKeywordIfMissing(viRaw);
      const enNext = highlightEnglishKeywordIfMissing(enRaw);
      if (viNext !== viRaw.trim() || enNext !== enRaw) {
        highlightsAdded += 1;
      }
      return `${viNext} | ${enNext}`;
    }
    const next =
      scriptLanguage === 'en'
        ? highlightEnglishKeywordIfMissing(line)
        : highlightVietnameseKeywordIfMissing(line);
    if (next !== line.trim()) {
      highlightsAdded += 1;
    }
    return next;
  });

  const alreadyHasPause = nextLines.some((ln) =>
    /\[(?:ngừng|pause)\s*\d*(?:\.\d+)?s?\]/i.test(ln)
  );
  let pauseAdded = false;
  if (!alreadyHasPause && nextLines.length >= 3) {
    const midIdx = Math.floor(nextLines.length / 2);
    const target = nextLines[midIdx];
    const [firstHalf, ...rest] = target.split('|');
    if (/[,;—]/.test(firstHalf)) {
      const patchedFirst = firstHalf.replace(
        /([,;—])\s*/,
        `$1 ${pauseTag} `
      );
      nextLines[midIdx] =
        rest.length > 0 ? `${patchedFirst.trim()} | ${rest.join('|').trim()}` : patchedFirst.trim();
    } else {
      const trimmedFirst = firstHalf.trim().replace(/([.!?…]+)$/, '');
      const punctMatch = firstHalf.trim().match(/([.!?…]+)$/);
      const punct = punctMatch ? punctMatch[1] : '';
      const patchedFirst = `${trimmedFirst} ${pauseTag}${punct}`;
      nextLines[midIdx] =
        rest.length > 0 ? `${patchedFirst.trim()} | ${rest.join('|').trim()}` : patchedFirst.trim();
    }
    pauseAdded = true;
  }

  const nextScriptText = parsed.extractedHook
    ? [`HOOK: ${parsed.extractedHook}`, ...nextLines].join('\n')
    : nextLines.join('\n');

  return {
    nextScriptText,
    highlightsAdded,
    pauseAdded,
  };
}
