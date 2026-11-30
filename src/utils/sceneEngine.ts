import {
  ASPECT_RATIOS,
  SUBTITLE_PRESETS,
  type AspectRatioKey,
  type ColorMoodKey,
  type ExportQualityKey,
  type PromptStyleKey,
  type SceneItem,
  type SceneMediaAsset,
  type ScenePartGroup,
  type SpeechSegmentTiming,
  type SubtitleAnimationKey,
  type ViralSettings,
  type VoiceMode,
  type WatermarkPositionKey,
  type WordTiming,
} from '../types/studio';
import {
  ENGLISH_TONE_OPTIONS,
  ENGLISH_HOOK_STYLE_OPTIONS,
  detectScriptIsPredominantlyEnglish,
  getFirstPersonPronounMeta,
  type EnglishEndingStyleKey,
  type EnglishHookStyleKey,
  type EnglishToneKey,
  type FirstPersonPronounKey,
  type ScriptLanguageKey,
} from './scriptPerspective';

/**
 * Natural alphanumeric comparator for filenames (e.g. 01.jpg, 2.jpg, 10.jpg).
 */
export function naturalSortNames(a: string, b: string): number {
  const tokensA = a.split(/(\d+)/);
  const tokensB = b.split(/(\d+)/);
  const len = Math.max(tokensA.length, tokensB.length);

  for (let i = 0; i < len; i++) {
    const partA = tokensA[i] ?? '';
    const partB = tokensB[i] ?? '';
    const isNumA = /^\d+$/.test(partA);
    const isNumB = /^\d+$/.test(partB);

    if (isNumA && isNumB) {
      const diff = Number(partA) - Number(partB);
      if (diff !== 0) return diff;
    } else {
      const cmp = partA.toLowerCase().localeCompare(partB.toLowerCase(), 'vi');
      if (cmp !== 0) return cmp;
    }
  }
  return 0;
}

/**
 * Smartly extracts a leading/inline `HOOK: ...` line (e.g. pasted from ChatGPT/Gemini)
 * and returns the clean script lines without the HOOK prefix line.
 */
export function extractHookAndScript(rawScript: string): {
  extractedHook: string | null;
  cleanScript: string;
  lines: string[];
} {
  const rawLines = rawScript
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  let extractedHook: string | null = null;
  const lines: string[] = [];

  for (const ln of rawLines) {
    if (ln.toUpperCase().startsWith('HOOK:')) {
      const val = ln.slice(5).trim();
      if (val) extractedHook = val;
    } else {
      lines.push(ln);
    }
  }

  return {
    extractedHook,
    cleanScript: lines.join('\n'),
    lines,
  };
}

/**
 * Parses pasted script text into non-empty lines (1 line = 1 scene),
 * stripping any `HOOK:` line if present.
 */
export function parseScriptLines(rawScript: string): string[] {
  return extractHookAndScript(rawScript).lines;
}

/**
 * Splits a bilingual line formatted as `Vietnamese | English` when bilingual mode is active.
 */
export function splitBilingualLine(
  rawLine: string,
  bilingualEnabled: boolean
): { vi: string; en: string } {
  const idx = rawLine.indexOf('|');
  if (bilingualEnabled && idx !== -1) {
    return {
      vi: rawLine.slice(0, idx).trim(),
      en: rawLine.slice(idx + 1).trim(),
    };
  }
  return { vi: rawLine.trim(), en: '' };
}

export interface TaggedWord {
  word: string;
  isKeyword: boolean;
}

/**
 * Parses `*keyword*` highlights and strips emotion/pause tags like `[ngừng 0.8s]`, `[thở dài]`, `[cười]`, `[hắng giọng]`.
 */
export function parseTaggedSubtitleWords(text: string): TaggedWord[] {
  const stripped = text
    .replace(/\[(?:cười|thở dài|hắng giọng|sigh|(?:ngừng|pause)\s*[\d.]+\s*s?)\]/gi, ' ')
    .replace(/\s+([,.;:!?…])/g, '$1');
  const marked = stripped.replace(/\*([^*]+)\*/g, (_, inner: string) =>
    inner
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => `__KW__${w}`)
      .join(' ')
  );

  const out: TaggedWord[] = [];
  for (const tok of marked.split(/\s+/)) {
    if (!tok) continue;
    if (tok.startsWith('__KW__')) {
      const w = tok.slice(6);
      if (w) out.push({ word: w, isKeyword: true });
    } else {
      out.push({ word: tok, isKeyword: false });
    }
  }
  return out;
}

export function cleanPlainSubtitle(text: string): string {
  return parseTaggedSubtitleWords(text)
    .map((t) => t.word)
    .join(' ');
}

/**
 * Cleans text for TTS narration (strips `*` markers and emotion/pause tags).
 */
export function cleanTextForTts(text: string): string {
  return text
    .replace(/\[(?:cười|thở dài|hắng giọng|sigh|(?:ngừng|pause)\s*[\d.]+\s*s?)\]/gi, ' ')
    .replace(/\s*\|\s*/g, ', ')
    .replace(/\*/g, '')
    .replace(/\s+([,.;:!?…])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Sums inline pause tags such as `[ngừng 0.8s]`, `[pause 0.8s]`, or `[thở dài]`.
 */
export function parseSentencePauseSeconds(text: string): number {
  let total = 0;
  const pauseMatches = text.matchAll(/\[(?:ngừng|pause)\s*([\d.]+)\s*s?\]/gi);
  for (const m of pauseMatches) {
    const val = Number.parseFloat(m[1]);
    if (Number.isFinite(val)) {
      total += Math.min(5.0, Math.max(0.1, val));
    }
  }
  const emotionMatches = text.match(/\[(?:cười|thở dài|hắng giọng|sigh)\]/gi);
  if (emotionMatches) {
    total += emotionMatches.length * 0.4;
  }
  return Number(total.toFixed(2));
}

/**
 * Estimates natural Vietnamese speaking duration in seconds for a sentence,
 * including inline `[ngừng X.Xs]` pauses.
 */
export function estimateVietnameseSpeechDuration(
  rawText: string,
  speedMultiplier = 1.0,
  stripBilingualPipe = true
): number {
  const { vi } = splitBilingualLine(rawText, stripBilingualPipe);
  const clean = cleanTextForTts(vi);
  const extraPause = parseSentencePauseSeconds(vi);
  if (!clean) return Math.max(1.2, 1.5 + extraPause);

  const words = clean.split(/\s+/).filter(Boolean);
  const punctuationPauses = (clean.match(/[,;:.!?…]/g) ?? []).length * 0.16;
  const baseSeconds = words.length * 0.34 + punctuationPauses + 0.35;
  const clampedSpeed = Math.max(0.5, Math.min(2.0, speedMultiplier));
  return Math.max(1.4, Number((baseSeconds / clampedSpeed + extraPause).toFixed(2)));
}

function computeWordSpeechWeight(word: string): number {
  if (word === '|') return 0.5;
  const letters = word.replace(/[^\p{L}\p{N}]/gu, '').length;
  const base = Math.max(1, letters || word.length);
  if (/[.!?…]$/.test(word)) return base + 1.8;
  if (/[,;:]$/.test(word)) return base + 1.1;
  return base;
}

interface InlineWordChunk {
  kind: 'text';
  words: TaggedWord[];
}

interface InlinePauseChunk {
  kind: 'pause';
  seconds: number;
}

type InlineTimingChunk = InlineWordChunk | InlinePauseChunk;

function splitTextIntoInlineTimingChunks(text: string): InlineTimingChunk[] {
  const tagRegex = /\[((?:ngừng|pause)\s*([\d.]+)\s*s?|thở dài|cười|hắng giọng|sigh)\]/gi;
  const chunks: InlineTimingChunk[] = [];
  let lastIdx = 0;

  for (const match of text.matchAll(tagRegex)) {
    const matchIdx = match.index ?? 0;
    const before = text.slice(lastIdx, matchIdx);
    const words = parseTaggedSubtitleWords(before);
    if (words.length > 0) {
      chunks.push({ kind: 'text', words });
    }

    const pauseNum = match[2] ? Number.parseFloat(match[2]) : NaN;
    const pauseSec = Number.isFinite(pauseNum)
      ? Math.min(5.0, Math.max(0.1, pauseNum))
      : /(?:thở dài|sigh)/i.test(match[0])
      ? 0.65
      : 0.35;
    chunks.push({ kind: 'pause', seconds: pauseSec });
    lastIdx = matchIdx + match[0].length;
  }

  const tail = text.slice(lastIdx);
  const tailWords = parseTaggedSubtitleWords(tail);
  if (tailWords.length > 0) {
    chunks.push({ kind: 'text', words: tailWords });
  }

  return chunks;
}

function distributeWordsInsideSpan(
  words: TaggedWord[],
  spanStart: number,
  spanEnd: number
): WordTiming[] {
  if (words.length === 0) return [];
  const safeSpan = Math.max(0.15, spanEnd - spanStart);
  const totalWeight = words.reduce((acc, w) => acc + computeWordSpeechWeight(w.word), 0);

  let cursor = spanStart;
  return words.map((item, idx) => {
    const wWeight = computeWordSpeechWeight(item.word);
    const dur = safeSpan * (wWeight / totalWeight);
    const end = idx === words.length - 1 ? spanStart + safeSpan : cursor + dur;
    const out: WordTiming = {
      word: item.word,
      isKeyword: item.isKeyword,
      start: Number(cursor.toFixed(3)),
      end: Number(end.toFixed(3)),
    };
    cursor = end;
    return out;
  });
}

/**
 * Distributes word timings across [startSec, endSec], respecting:
 * 1) Real sample-accurate Piper ONNX `segmentTimings` when available
 * 2) Inline pause tags (`[ngừng X.Xs]`, `[thở dài]`) & punctuation cadence otherwise
 */
export function distributeWordTimings(
  text: string,
  startSec: number,
  endSec: number,
  segmentTimings?: SpeechSegmentTiming[]
): WordTiming[] {
  const chunks = splitTextIntoInlineTimingChunks(text);
  const textChunks = chunks.filter((c): c is InlineWordChunk => c.kind === 'text');
  if (textChunks.length === 0) return [];

  // Exact hardware/synthesizer timing mode (Piper .ONNX measured chunk intervals)
  if (segmentTimings && segmentTimings.length > 0) {
    const timedTextSegs = segmentTimings.filter((s) => s.kind === 'text');
    if (timedTextSegs.length === textChunks.length) {
      const out: WordTiming[] = [];
      for (let i = 0; i < textChunks.length; i++) {
        const seg = timedTextSegs[i];
        out.push(
          ...distributeWordsInsideSpan(
            textChunks[i].words,
            startSec + seg.startOffset,
            startSec + seg.endOffset
          )
        );
      }
      return out;
    }

    if (timedTextSegs.length > 0) {
      const spanStart = startSec + timedTextSegs[0].startOffset;
      const spanEnd = startSec + timedTextSegs[timedTextSegs.length - 1].endOffset;
      const allWords = textChunks.flatMap((c) => c.words);
      return distributeWordsInsideSpan(allWords, spanStart, spanEnd);
    }
  }

  const safeSpan = Math.max(0.25, endSec - startSec);
  const hasMultipleTextChunks = textChunks.length > 1;
  const rawPauseSum = hasMultipleTextChunks
    ? chunks.reduce((acc, c, idx) => {
        if (c.kind !== 'pause') return acc;
        // Only apply pause time if there are spoken words both before and after this pause
        const hasBefore = chunks.slice(0, idx).some((p) => p.kind === 'text');
        const hasAfter = chunks.slice(idx + 1).some((p) => p.kind === 'text');
        return hasBefore && hasAfter ? acc + c.seconds : acc;
      }, 0)
    : 0;

  const pauseBudget = Math.min(rawPauseSum, safeSpan * 0.55);
  const pauseScale = rawPauseSum > 0 ? pauseBudget / rawPauseSum : 0;
  const speechBudget = Math.max(0.2, safeSpan - pauseBudget);

  const allWords = textChunks.flatMap((c) => c.words);
  const totalWordWeight = allWords.reduce((acc, w) => acc + computeWordSpeechWeight(w.word), 0);

  const result: WordTiming[] = [];
  let cursor = startSec;

  for (let idx = 0; idx < chunks.length; idx++) {
    const ch = chunks[idx];
    if (ch.kind === 'pause') {
      const hasBefore = chunks.slice(0, idx).some((p) => p.kind === 'text');
      const hasAfter = chunks.slice(idx + 1).some((p) => p.kind === 'text');
      if (hasBefore && hasAfter) {
        cursor += ch.seconds * pauseScale;
      }
      continue;
    }

    const chunkWeight = ch.words.reduce((acc, w) => acc + computeWordSpeechWeight(w.word), 0);
    const chunkDur = speechBudget * (chunkWeight / totalWordWeight);
    result.push(...distributeWordsInsideSpan(ch.words, cursor, cursor + chunkDur));
    cursor += chunkDur;
  }

  return result;
}

/**
 * Detects the active voiced interval [activeStart, activeEnd] inside [windowStartSec, windowEndSec]
 * using a precomputed RMS energy envelope so leading/trailing dead silence never shifts captions.
 */
export function detectSpeechWindowFromEnvelope(
  rmsEnvelope: Float32Array | number[] | undefined,
  envelopeHz: number,
  windowStartSec: number,
  windowEndSec: number
): { activeStart: number; activeEnd: number } {
  const safeDur = Math.max(0.2, windowEndSec - windowStartSec);
  const fallbackInset = Math.min(0.05, safeDur * 0.08);
  const fallback = {
    activeStart: Number((windowStartSec + fallbackInset).toFixed(3)),
    activeEnd: Number(Math.max(windowStartSec + fallbackInset + 0.15, windowEndSec - fallbackInset).toFixed(3)),
  };

  if (!rmsEnvelope || rmsEnvelope.length < 2 || envelopeHz <= 0) {
    return fallback;
  }

  const idxStart = Math.max(0, Math.floor(windowStartSec * envelopeHz));
  const idxEnd = Math.min(rmsEnvelope.length - 1, Math.ceil(windowEndSec * envelopeHz));
  if (idxEnd <= idxStart) return fallback;

  let localPeak = 0;
  for (let i = idxStart; i <= idxEnd; i++) {
    if (rmsEnvelope[i] > localPeak) localPeak = rmsEnvelope[i];
  }

  if (localPeak <= 1e-5) {
    return fallback;
  }

  const threshold = Math.max(localPeak * 0.065, 0.008);
  let firstBin = -1;
  let lastBin = -1;

  for (let i = idxStart; i <= idxEnd; i++) {
    if (rmsEnvelope[i] >= threshold) {
      if (firstBin === -1) firstBin = i;
      lastBin = i;
    }
  }

  if (firstBin === -1 || lastBin === -1) {
    return fallback;
  }

  const rawStart = Math.max(windowStartSec, firstBin / envelopeHz - 0.03);
  const rawEnd = Math.min(windowEndSec, (lastBin + 1) / envelopeHz + 0.03);

  if (rawEnd - rawStart < Math.min(0.25, safeDur * 0.5)) {
    return fallback;
  }

  return {
    activeStart: Number(rawStart.toFixed(3)),
    activeEnd: Number(rawEnd.toFixed(3)),
  };
}

export interface AudioSegmentWindow {
  start: number;
  end: number;
}

/**
 * Aligns `targetCount` sentences onto a single continuous voice track using an RMS energy envelope.
 */
export function alignSentencesToEnergyEnvelope(
  lines: string[],
  rmsEnvelope: Float32Array | number[],
  envelopeHz: number,
  totalDuration: number
): AudioSegmentWindow[] {
  const count = lines.length;
  if (count === 0 || totalDuration <= 0) return [];
  if (count === 1) {
    return [{ start: 0, end: Number(totalDuration.toFixed(3)) }];
  }

  const charWeights = lines.map((ln) => Math.max(1, cleanTextForTts(ln).length));
  const totalChars = charWeights.reduce((a, b) => a + b, 0);

  if (!rmsEnvelope || rmsEnvelope.length < 4 || envelopeHz <= 0) {
    const windows: AudioSegmentWindow[] = [];
    let cursor = 0;
    for (let i = 0; i < count; i++) {
      const dur = totalDuration * (charWeights[i] / totalChars);
      const end = i === count - 1 ? totalDuration : cursor + dur;
      windows.push({ start: Number(cursor.toFixed(3)), end: Number(end.toFixed(3)) });
      cursor = end;
    }
    return windows;
  }

  let maxEnergy = 0;
  for (let i = 0; i < rmsEnvelope.length; i++) {
    if (rmsEnvelope[i] > maxEnergy) maxEnergy = rmsEnvelope[i];
  }

  const cuts: number[] = [0];
  let accChars = 0;

  for (let i = 0; i < count - 1; i++) {
    accChars += charWeights[i];
    const targetSec = totalDuration * (accChars / totalChars);

    const avgDur = totalDuration / count;
    const searchRadius = Math.max(0.35, Math.min(1.6, avgDur * 0.32));
    const minCut = cuts[cuts.length - 1] + 0.35;
    const maxCut = totalDuration - (count - 1 - i) * 0.35;

    const winStart = Math.max(minCut, targetSec - searchRadius);
    const winEnd = Math.min(maxCut, targetSec + searchRadius);

    if (winEnd <= winStart) {
      cuts.push(Number(Math.min(maxCut, Math.max(minCut, targetSec)).toFixed(3)));
      continue;
    }

    const idxStart = Math.max(0, Math.floor(winStart * envelopeHz));
    const idxEnd = Math.min(rmsEnvelope.length - 1, Math.ceil(winEnd * envelopeHz));

    let bestIdx = Math.round(targetSec * envelopeHz);
    let bestScore = Number.POSITIVE_INFINITY;

    for (let idx = idxStart; idx <= idxEnd; idx++) {
      const t = idx / envelopeHz;
      const distPenalty = Math.abs(t - targetSec) / searchRadius;
      const normalizedEnergy = maxEnergy > 0 ? rmsEnvelope[idx] / maxEnergy : 0;
      const score = normalizedEnergy * 2.5 + distPenalty * 0.35;
      if (score < bestScore) {
        bestScore = score;
        bestIdx = idx;
      }
    }

    const chosenSec = Math.min(maxCut, Math.max(minCut, bestIdx / envelopeHz));
    cuts.push(Number(chosenSec.toFixed(3)));
  }

  cuts.push(Number(totalDuration.toFixed(3)));

  const windows: AudioSegmentWindow[] = [];
  for (let i = 0; i < count; i++) {
    windows.push({ start: cuts[i], end: cuts[i + 1] });
  }
  return windows;
}

export interface TimelineAudioClip {
  id: string;
  name: string;
  duration: number;
  rmsEnvelope?: Float32Array | number[];
  envelopeHz?: number;
  segmentTimings?: SpeechSegmentTiming[];
}

export interface BuildTimelineParams {
  lines: string[];
  images: SceneMediaAsset[];
  mediaOverrides?: Record<number, SceneMediaAsset>;
  sourceIndices?: number[];
  bilingualEnabled?: boolean;
  mode: 'piper-onnx' | 'builtin-tts' | 'single-audio' | 'multi-audio';
  pauseBetweenScenes: number;
  ttsSpeed?: number;
  singleAudio?: {
    id: string;
    name: string;
    duration: number;
    rmsEnvelope?: Float32Array | number[];
    envelopeHz?: number;
  } | null;
  multiAudioClips?: TimelineAudioClip[];
  piperSceneClips?: Array<TimelineAudioClip | undefined>;
}

/**
 * Builds the complete scene-by-scene video timeline matching each script sentence
 * to an image/video clip (respecting per-scene overrides) and its voice segment.
 */
export function buildScenesTimeline(params: BuildTimelineParams): SceneItem[] {
  const {
    lines,
    images,
    mediaOverrides = {},
    sourceIndices,
    bilingualEnabled = false,
    mode,
    pauseBetweenScenes,
    ttsSpeed = 0.94,
    singleAudio,
    multiAudioClips = [],
    piperSceneClips = [],
  } = params;

  if (images.length === 0 && Object.keys(mediaOverrides).length === 0) return [];

  const safeLines =
    lines.length > 0
      ? lines
      : mode === 'multi-audio' && multiAudioClips.length > 0
      ? multiAudioClips.map((_, i) => `Cảnh ${i + 1}`)
      : images.map((_, i) => `Cảnh ${i + 1}`);

  const scenes: SceneItem[] = [];

  if (mode === 'single-audio' && singleAudio && singleAudio.duration > 0) {
    const linesForTiming = safeLines.map((ln) => splitBilingualLine(ln, bilingualEnabled).vi);
    const windows = alignSentencesToEnergyEnvelope(
      linesForTiming,
      singleAudio.rmsEnvelope ?? [],
      singleAudio.envelopeHz ?? 20,
      singleAudio.duration
    );

    for (let i = 0; i < safeLines.length; i++) {
      const win = windows[i];
      const dur = Math.max(0.35, Number((win.end - win.start).toFixed(3)));
      const speechBounds = detectSpeechWindowFromEnvelope(
        singleAudio.rmsEnvelope,
        singleAudio.envelopeHz ?? 20,
        win.start,
        win.end
      );
      const raw = lines[i] ?? '';
      const { vi, en } = splitBilingualLine(raw, bilingualEnabled);
      const media = mediaOverrides[i] ?? images[i % images.length];

      scenes.push({
        index: i,
        sourceIndex: sourceIndices?.[i] ?? i,
        rawText: raw,
        text: cleanPlainSubtitle(vi),
        englishText: en,
        media,
        audioId: singleAudio.id,
        audioName: singleAudio.name,
        audioStartOffset: win.start,
        audioDuration: dur,
        startTime: win.start,
        endTime: win.end,
        duration: dur,
        kenBurnsMode: (sourceIndices?.[i] ?? i) % 4,
        words: vi
          ? distributeWordTimings(vi, speechBounds.activeStart, speechBounds.activeEnd)
          : [],
      });
    }
    return scenes;
  }

  let cursor = 0;
  for (let i = 0; i < safeLines.length; i++) {
    const raw = lines[i] ?? '';
    const { vi, en } = splitBilingualLine(raw, bilingualEnabled);
    const clip =
      mode === 'multi-audio'
        ? multiAudioClips[i]
        : mode === 'piper-onnx'
        ? piperSceneClips[i]
        : undefined;
    const speechDur = clip
      ? Math.max(0.5, clip.duration)
      : estimateVietnameseSpeechDuration(vi, ttsSpeed, bilingualEnabled);

    const totalSceneDur = Number((speechDur + Math.max(0, pauseBetweenScenes)).toFixed(3));
    const startTime = Number(cursor.toFixed(3));
    const endTime = Number((startTime + totalSceneDur).toFixed(3));
    const media = mediaOverrides[i] ?? images[i % images.length];

    let wordStart = startTime + 0.04;
    let wordEnd = startTime + Math.max(0.3, speechDur - 0.04);

    if (clip?.segmentTimings && clip.segmentTimings.length > 0) {
      wordStart = startTime;
      wordEnd = startTime + speechDur;
    } else if (clip?.rmsEnvelope && clip.rmsEnvelope.length >= 2) {
      const localBounds = detectSpeechWindowFromEnvelope(
        clip.rmsEnvelope,
        clip.envelopeHz ?? 20,
        0,
        speechDur
      );
      wordStart = startTime + localBounds.activeStart;
      wordEnd = startTime + localBounds.activeEnd;
    }

    scenes.push({
      index: i,
      sourceIndex: sourceIndices?.[i] ?? i,
      rawText: raw,
      text: cleanPlainSubtitle(vi),
      englishText: en,
      media,
      audioId: clip?.id,
      audioName: clip?.name,
      audioStartOffset: 0,
      audioDuration: speechDur,
      startTime,
      endTime,
      duration: totalSceneDur,
      kenBurnsMode: (sourceIndices?.[i] ?? i) % 4,
      words: vi
        ? distributeWordTimings(vi, wordStart, wordEnd, clip?.segmentTimings)
        : [],
    });

    cursor = endTime;
  }

  return scenes;
}

/**
 * Partitions scenes into Series Parts ([PHẦN 1/N]) when Series Split is enabled,
 * rebasing each part's timestamps to start at 0s and applying CTA Outro or Infinite Loop trimming.
 */
export function partitionSeriesScenes(
  scenes: SceneItem[],
  settings: Pick<
    ViralSettings,
    | 'seriesSplitEnabled'
    | 'seriesMaxDurationSec'
    | 'ctaEnabled'
    | 'ctaText'
    | 'ctaDuration'
    | 'infiniteLoopEnabled'
    | 'hookText'
  >
): ScenePartGroup[] {
  if (scenes.length === 0) return [];

  const totalBase = scenes[scenes.length - 1].endTime;
  const groups: SceneItem[][] = [];

  if (!settings.seriesSplitEnabled || totalBase <= settings.seriesMaxDurationSec) {
    groups.push(scenes);
  } else {
    let cur: SceneItem[] = [];
    let curSum = 0;
    for (const sc of scenes) {
      if (cur.length > 0 && curSum + sc.duration > settings.seriesMaxDurationSec) {
        groups.push(cur);
        cur = [sc];
        curSum = sc.duration;
      } else {
        cur.push(sc);
        curSum += sc.duration;
      }
    }
    if (cur.length > 0) groups.push(cur);
  }

  const totalParts = groups.length;
  const baseHook = settings.hookText.trim();

  return groups.map((group, pIdx) => {
    const pNum = pIdx + 1;
    const seriesBadge = totalParts > 1 ? `PHẦN ${pNum}/${totalParts}` : '';
    const partHook =
      seriesBadge && baseHook
        ? `[${seriesBadge}] ${baseHook}`
        : seriesBadge || baseHook;

    let ctaDuration = 0;
    let ctaText = '';

    if (totalParts > 1 && pNum < totalParts) {
      ctaDuration = settings.ctaDuration || 2.7;
      ctaText = `👉 Xem tiếp PHẦN ${pNum + 1} ở trang cá nhân nhé!`;
    } else if (
      settings.ctaEnabled &&
      settings.ctaText.trim() &&
      !settings.infiniteLoopEnabled
    ) {
      ctaDuration = settings.ctaDuration || 2.7;
      ctaText = settings.ctaText.trim();
    }

    let cursor = 0;
    const rebased: SceneItem[] = group.map((sc, localIdx) => {
      const isLast = localIdx === group.length - 1;
      let dur = sc.duration;
      if (isLast) {
        if (ctaDuration > 0) {
          dur = Number((sc.duration + ctaDuration).toFixed(3));
        } else if (settings.infiniteLoopEnabled) {
          dur = Math.max(0.4, Number((sc.audioDuration + 0.08).toFixed(3)));
        }
      }

      const delta = cursor - sc.startTime;
      const startTime = Number(cursor.toFixed(3));
      const endTime = Number((startTime + dur).toFixed(3));
      cursor = endTime;

      return {
        ...sc,
        index: localIdx,
        startTime,
        endTime,
        duration: dur,
        words: sc.words.map((w) => ({
          ...w,
          start: Number((w.start + delta).toFixed(3)),
          end: Number((w.end + delta).toFixed(3)),
        })),
      };
    });

    return {
      partNumber: pNum,
      totalParts,
      seriesBadge,
      scenes: rebased,
      totalDuration: rebased[rebased.length - 1]?.endTime ?? 0,
      ctaDuration,
      ctaText,
      hookText: partHook,
    };
  });
}

/**
 * Parses batch text separated by `===` lines into individual video jobs.
 */
export function parseBatchScripts(
  rawBatch: string,
  defaultHook: string
): Array<{ hook: string; lines: string[] }> {
  const blocks = rawBatch.split(/^\s*===\s*$/m);
  const jobs: Array<{ hook: string; lines: string[] }> = [];

  for (const blk of blocks) {
    const rawLines = blk
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (rawLines.length === 0) continue;

    let hook = defaultHook.trim();
    let lines = rawLines;
    if (rawLines[0].toUpperCase().startsWith('HOOK:')) {
      hook = rawLines[0].slice(5).trim();
      lines = rawLines.slice(1);
    }
    if (lines.length > 0) {
      jobs.push({ hook, lines });
    }
  }
  return jobs;
}

/**
 * Generates a ready-to-post viral caption + hashtags tailored to Hook, first quote, and Color Mood.
 */
export interface ViralCaptionOptions {
  bilingual?: boolean;
  scriptLanguage?: ScriptLanguageKey;
  topicKey?: string;
}

const ENGLISH_TOPIC_HASHTAGS: Record<string, string> = {
  stoicism: '#stoicism #dailystoic #innerpeace ',
  'dark-psychology': '#psychology #humanbehavior #mindset ',
  'late-night-pov': '#2amthoughts #latenightthoughts #pov ',
  'quiet-wealth': '#quietwealth #financialfreedom #discipline ',
  'unspoken-rules': '#unspokenrules #lifelessons #selfgrowth ',
  overthinking: '#overthinking #2amthoughts #mentalpeace ',
  mindset: '#mindset #stoicwisdom #selfgrowth ',
  'letting-go': '#healing #lettinggo #innerpeace ',
  discipline: '#discipline #consistency #selfimprovement ',
  love: '#love #relationshiptruths #emotionalmaturity ',
  'two-person-confession': '#lovequotes #twohearts #relationship ',
  breakup: '#movingon #healingjourney #closure ',
  wealth: '#wealthmindset #quietluxury #discipline ',
};

export function generateViralCaption(
  hook: string,
  lines: string[],
  colorMood: ColorMoodKey,
  watermark: string,
  bilingualOrOptions: boolean | ViralCaptionOptions = false
): string {
  const opts: ViralCaptionOptions =
    typeof bilingualOrOptions === 'boolean'
      ? { bilingual: bilingualOrOptions }
      : bilingualOrOptions;
  const bilingual = Boolean(opts.bilingual);
  const hookClean = hook.trim();
  const isEnglishScript =
    opts.scriptLanguage === 'en' ||
    (opts.scriptLanguage !== 'vi' &&
      !bilingual &&
      detectScriptIsPredominantlyEnglish(hookClean, lines));

  if (isEnglishScript) {
    const firstEn =
      lines.length > 0 ? splitBilingualLine(lines[0], false).vi : '';
    const firstQuote = cleanPlainSubtitle(firstEn);

    let moodTags = '';
    if (opts.topicKey && ENGLISH_TOPIC_HASHTAGS[opts.topicKey]) {
      moodTags = ENGLISH_TOPIC_HASHTAGS[opts.topicKey];
    } else if (colorMood === 'noir-bw') {
      moodTags = '#stoicism #hardtruth #mindset ';
    } else if (
      colorMood === 'moody-teal' ||
      colorMood === 'sad-rainy-gray' ||
      colorMood === 'deep-sad-blue'
    ) {
      moodTags = '#2amthoughts #deepthoughts #solitude ';
    } else if (
      colorMood === 'golden-sunset' ||
      colorMood === 'vintage-amber' ||
      colorMood === 'old-sepia-fade' ||
      colorMood === 'lofi-dream'
    ) {
      moodTags = '#healing #innerpeace #selflove ';
    }

    const wmEn = watermark.trim()
      ? `\n👉 Follow ${watermark.trim()} for daily grounded reminders.`
      : '';

    return [
      hookClean,
      '',
      `💬 "${firstQuote}"`,
      'Which line hit you the hardest? Drop your favorite below. 👇',
      `🤍 Save this reminder for the days you need quiet clarity.${wmEn}`,
      '',
      `#mindset #selfimprovement #deepthoughts #wisdom ${moodTags}#fyp #reels #shorts`,
    ]
      .join('\n')
      .trim();
  }

  const firstVi = lines.length > 0 ? splitBilingualLine(lines[0], bilingual).vi : '';
  const firstQuote = cleanPlainSubtitle(firstVi);

  let extraTags = '';
  if (colorMood === 'noir-bw') {
    extraTags = '#tinhngo #suthatcuocsong #tamtrang ';
  } else if (
    colorMood === 'moody-teal' ||
    colorMood === 'sad-rainy-gray' ||
    colorMood === 'deep-sad-blue'
  ) {
    extraTags = '#codon #tamtrang #suyngam ';
  } else if (
    colorMood === 'golden-sunset' ||
    colorMood === 'vintage-amber' ||
    colorMood === 'old-sepia-fade' ||
    colorMood === 'lofi-dream'
  ) {
    extraTags = '#chualanh #binhyen #giadinh ';
  }

  const wmLine = watermark.trim()
    ? `\n👉 Theo dõi ${watermark.trim()} để nghe những bài học ý nghĩa mỗi ngày.`
    : '';

  return [
    hookClean,
    '',
    `💬 "${firstQuote}"`,
    'Bạn tâm đắc nhất câu nói nào trong video này? Hãy để lại bình luận phía dưới nhé! 👇',
    `❤️ Thả tim & Lưu lại để tự nhắc nhở bản thân mỗi khi mệt mỏi.${wmLine}`,
    '',
    `#daoly #trietlycuocsong #baihoccuocsong #phattrienbanthan ${extraTags}#xuhuong #viral #reels #shorts`,
  ]
    .join('\n')
    .trim();
}

/**
 * Builds structured AI prompts matching the Python studio's Prompt AI tab.
 */
export function buildViralAiPrompt(
  styleKey: PromptStyleKey,
  topic: string,
  infiniteLoopHint: boolean,
  perspective?: {
    scriptLanguage?: ScriptLanguageKey;
    firstPersonEnabled?: boolean;
    firstPersonPronoun?: FirstPersonPronounKey;
    englishTone?: EnglishToneKey;
    englishHookStyle?: EnglishHookStyleKey;
    englishEndingStyle?: EnglishEndingStyleKey;
  }
): string {
  const topicClean =
    topic.trim() || 'Cách giữ bình tâm trước thị phi và áp lực cuộc sống';
  const loopRule = infiniteLoopHint
    ? '- VÒNG LẶP VÔ CỰC: Câu cuối cùng phải viết sao cho khi ghép đọc nối tiếp ngay lại câu đầu tiên sẽ tạo thành một mạch ý nghĩa liên hoàn mượt mà.\n'
    : '';
  const lang: ScriptLanguageKey = perspective?.scriptLanguage ?? 'vi';
  const firstPersonEnabled = Boolean(perspective?.firstPersonEnabled);
  const pronounMeta = getFirstPersonPronounMeta(perspective?.firstPersonPronoun);
  const povRule = firstPersonEnabled
    ? lang === 'en'
      ? pronounMeta.isAudienceAddress
        ? '- NGÔI KỂ: Viết ở ngôi thứ nhất (I / my) trò chuyện trực tiếp, chân thành với người nghe ("my friends", "you").\n'
        : '- NGÔI KỂ: Bắt buộc viết toàn bộ ở NGÔI THỨ NHẤT (xưng "I / me / my / myself", tự sự trải nghiệm cá nhân), không xưng "you" giảng đạo.\n'
      : `- NGÔI KỂ: Bắt buộc viết toàn bộ theo ${pronounMeta.promptDesc}.\n`
    : '';

  if (styleKey === 'bilingual' || lang === 'bilingual') {
    return (
      `Bạn là chuyên gia sáng tạo nội dung TikTok / YouTube Shorts triệu view ngách Đạo Lý Song Ngữ.\n` +
      `Hãy viết cho tôi 1 kịch bản về chủ đề: "${topicClean}".\n\n` +
      `YÊU CẦU ĐỊNH DẠNG BẮT BUỘC (để tôi copy dán thẳng vào phần mềm dựng video):\n` +
      `1. Không viết lời chào, không giải thích, không đánh số thứ tự.\n` +
      `2. Dòng đầu tiên ghi đúng cú pháp: HOOK: <Tiêu đề giật tít dưới 10 từ, viết IN HOA>\n` +
      `3. Các dòng tiếp theo gồm 7–9 câu ngắn, thấm thía, sâu sắc. Mỗi dòng PHẢI viết đúng cấu trúc:\n` +
      `   <Câu tiếng Việt> | <Bản dịch tiếng Anh tự nhiên, văn học>\n` +
      `4. Trong phần tiếng Việt, hãy bọc dấu * quanh 1 từ khóa đắt giá nhất mỗi câu (VD: *im lặng*) và có thể chèn [ngừng 0.7s] hoặc [thở dài] ở 1–2 câu cao trào.\n` +
      povRule +
      loopRule +
      `\nVí dụ mẫu chuẩn:\n` +
      `HOOK: CÀNG TRƯỞNG THÀNH CÀNG ÍT NÓI\n` +
      `Đừng bao giờ *giải thích* bản thân với người không muốn hiểu bạn. | Never explain yourself to those committed to misunderstanding you.\n` +
      `Sự *im lặng* đúng lúc [ngừng 0.7s] chính là câu trả lời mạnh mẽ nhất. | Silence at the right time is the loudest answer.`
    );
  }

  if (lang === 'en') {
    const selectedToneMeta = ENGLISH_TONE_OPTIONS.find(
      (t) => t.key === perspective?.englishTone
    );
    const selectedHookMeta = ENGLISH_HOOK_STYLE_OPTIONS.find(
      (h) => h.key === perspective?.englishHookStyle
    );
    const enTone =
      perspective?.englishTone && perspective.englishTone !== 'auto' && selectedToneMeta
        ? `${selectedToneMeta.label}: ${selectedToneMeta.desc}`
        : styleKey === 'wake-up'
        ? 'direct, eye-opening wake-up truth'
        : styleKey === 'series'
        ? 'long 18-24 line deep reflective story split smoothly into 3 narrative arcs'
        : styleKey === 'batch-5'
        ? '5 distinct short scripts separated by a single === line'
        : 'warm, native US/UK reflection';
    const enHookHint =
      perspective?.englishHookStyle &&
      perspective.englishHookStyle !== 'auto' &&
      selectedHookMeta
        ? ` Follow the "${selectedHookMeta.label}" hook formula (${selectedHookMeta.desc}).`
        : '';
    const enPov = firstPersonEnabled
      ? pronounMeta.isAudienceAddress
        ? 'Write in warm first-person conversational storytelling addressing listeners directly (like talking heart-to-heart with close friends).\n'
        : 'Write strictly in FIRST-PERSON POV ("I / my / myself"), sharing personal realizations rather than lecturing "you".\n'
      : '';
    const useLoop = infiniteLoopHint || perspective?.englishEndingStyle === 'infinite-loop';
    const useSaveCta = perspective?.englishEndingStyle === 'save-cta';
    const endingRule = useLoop
      ? '5. INFINITE LOOP: End with a line that flows seamlessly back into the opening line.\n'
      : useSaveCta
      ? '5. SAVE CTA: End with a subtle, natural English reminder inviting viewers to save the post.\n'
      : '';
    return (
      `You are a native US/UK TikTok / Shorts / Reels scriptwriter specializing in philosophy, stoicism, psychology, and healing (${enTone}).\n` +
      `Write an English script (idiomatic, non-translated voice) about: "${topicClean}".\n\n` +
      `STRICT FORMAT (ready to paste into the video studio):\n` +
      `1. No greeting, no commentary, no numbering (no 1., 2., 3.).\n` +
      `2. Line 1 MUST be: HOOK: <Short, gripping UPPERCASE English title under 10 words>.${enHookHint}\n` +
      `3. Next lines: 7-10 concise, punchy native English sentences (10-15 words each, one sentence per line).\n` +
      `4. Wrap 1 key word per sentence in *asterisks* (e.g. *silence*) for highlight color, and optionally include [pause 0.7s] for dramatic pauses.\n` +
      enPov +
      endingRule
    );
  }

  if (styleKey === 'batch-5') {
    return (
      `Bạn là biên kịch TikTok / YouTube Shorts / Reels triệu view ngách Triết Lý Sống.\n` +
      `Hãy viết cho tôi 5 kịch bản ngắn khác nhau (mỗi bài khoảng 35–45 giây đọc) xoay quanh chủ đề: "${topicClean}".\n\n` +
      `YÊU CẦU ĐỊNH DẠNG BẮT BUỘC (để phần mềm tự tách thành 5 video):\n` +
      `1. Ngăn cách giữa các kịch bản bằng đúng 1 dòng chứa 3 dấu bằng: ===\n` +
      `2. Không đánh số thứ tự bài, không viết lời giải thích ngoài lề.\n` +
      `3. Dòng đầu mỗi kịch bản ghi: HOOK: <Câu tiêu đề gây tò mò dưới 10 từ, IN HOA>\n` +
      `4. Mỗi kịch bản gồm 6–8 dòng (mỗi dòng 1 câu ngắn dễ thấm). Bọc dấu * quanh 1–2 từ khóa đắt giá mỗi câu (VD: *giá trị*), chèn thêm [ngừng 0.7s] hoặc [thở dài] ở câu đắt giá để tạo cảm xúc.\n` +
      povRule +
      loopRule +
      `\nVí dụ mẫu:\n` +
      `HOOK: 3 ĐIỀU CÀNG GIẤU CÀNG GIÀU\n` +
      `Thứ nhất, đừng khoe khoang *kế hoạch* khi chưa thành công.\n` +
      `Người khôn ngoan luôn âm thầm [ngừng 0.6s] bước đi trong *im lặng*.\n` +
      `===\n` +
      `HOOK: ĐỪNG SỢ KHI PHẢI ĐI MỘT MÌNH\n` +
      `...`
    );
  }

  if (styleKey === 'series') {
    return (
      `Bạn là bậc thầy kể chuyện tâm lý và đạo lý sâu sắc trên TikTok / YouTube.\n` +
      `Hãy viết 1 bài tâm sự / chiêm nghiệm dài (khoảng 18–24 câu, tương đương 2 phút để cắt thành Series 3 phần) về chủ đề: "${topicClean}".\n\n` +
      `YÊU CẦU ĐỊNH DẠNG BẮT BUỘC:\n` +
      `1. Chỉ xuất ra các dòng văn bản kịch bản, không đánh số thứ tự, không giải thích.\n` +
      `2. Dòng 1 ghi: HOOK: <Tiêu đề cuốn hút IN HOA>\n` +
      `3. Chia nội dung thành 3 giai đoạn mạch lạc (Mở bài gây sốc nhẹ -> Câu chuyện/Chiêm nghiệm -> Kết bài thức tỉnh), mỗi dòng là 1 câu ngắn 10–18 chữ.\n` +
      `4. Bọc *từ khóa* ở những chữ trọng tâm và chèn [ngừng 0.8s] hoặc [thở dài] ở chỗ chuyển mạch cảm xúc.\n` +
      povRule
    );
  }

  const toneDesc =
    styleKey === 'wake-up'
      ? 'góc nhìn thẳng thắn, đánh vào tâm lý thức tỉnh, sự thật phũ phàng nhưng giúp người xem bừng tỉnh'
      : 'giọng điệu trầm ấm, chữa lành, sâu lắng như lời thủ thỉ lúc đêm khuya';

  return (
    `Bạn là chuyên gia viết kịch bản viral TikTok / Shorts / Reels triệu view ngách Đạo Lý.\n` +
    `Hãy viết 1 kịch bản dài khoảng 40–50 giây đọc (${toneDesc}) về chủ đề: "${topicClean}".\n\n` +
    `YÊU CẦU ĐỊNH DẠNG BẮT BUỘC (để dán thẳng vào phần mềm dựng video):\n` +
    `1. Câu đầu tiên phải cực mạnh để giữ chân trong 3 giây đầu. Dòng 1 ghi: HOOK: <Tiêu đề IN HOA dưới 10 từ>\n` +
    `2. Viết 7–10 câu ngắn gọn, giàu hình ảnh, dễ ngấm (mỗi câu xuống 1 dòng riêng, không đánh số).\n` +
    `3. Bọc dấu * quanh 1 từ khóa đắt giá nhất trong mỗi câu (VD: *bình yên*) để chữ đó nổi màu đặc biệt.\n` +
    `4. Dùng tối đa 2 thẻ cảm xúc [thở dài] hoặc [ngừng 0.7s] ở câu cao trào để giọng AI đọc có hồn.\n` +
    povRule +
    loopRule +
    `5. Không viết thêm bất kỳ lời chào hay bình luận nào ngoài kịch bản.`
  );
}

/**
 * Computes symmetric centered crop rectangle so watermark trimming / zooming
 * always keeps the center of the original image dead-center in the frame.
 */
export function computeCenteredCropRect(
  srcW: number,
  srcH: number,
  hideWatermark: boolean,
  cutPct: number
): { cropX: number; cropY: number; cropW: number; cropH: number } {
  const safeCut = hideWatermark ? Math.max(0, Math.min(0.45, cutPct)) : 0;
  const cropW = Math.max(20, srcW * (1 - safeCut));
  const cropH = Math.max(20, srcH * (1 - safeCut));
  const cropX = Math.max(0, (srcW - cropW) / 2);
  const cropY = Math.max(0, (srcH - cropH) / 2);
  return { cropX, cropY, cropW, cropH };
}

/**
 * Computes smooth center-locked Ken Burns zoom parameters for normalized progress p in [0, 1].
 * Always keeps panX = 0 and panY = 0 so the image center remains centered inside the frame.
 */
export function computeKenBurnsTransform(
  progress: number,
  mode: number
): { scale: number; panX: number; panY: number } {
  const p = Math.max(0, Math.min(1, progress));
  const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;

  switch (mode % 4) {
    case 0:
      return { scale: 1.0 + 0.12 * eased, panX: 0, panY: 0 };
    case 1:
      return { scale: 1.12 - 0.12 * eased, panX: 0, panY: 0 };
    case 2:
      return { scale: 1.02 + 0.11 * eased, panX: 0, panY: 0 };
    default:
      return { scale: 1.13 - 0.11 * eased, panX: 0, panY: 0 };
  }
}

/**
 * Splits a sentence's word timings into balanced subtitle lines (max `maxCharsPerLine` per line)
 * grouped by max 2 lines per screen page.
 */
export function groupWordsIntoSubtitlePages(
  words: WordTiming[],
  maxCharsPerLine = 26,
  maxLinesPerPage = 2
): Array<{ lines: WordTiming[][]; start: number; end: number }> {
  if (words.length === 0) return [];

  const lines: WordTiming[][] = [];
  let currentLine: WordTiming[] = [];
  let currentChars = 0;

  for (const wt of words) {
    if (wt.word === '\n') {
      if (currentLine.length > 0) {
        lines.push(currentLine);
        currentLine = [];
        currentChars = 0;
      }
      continue;
    }
    const nextLen = (currentLine.length > 0 ? 1 : 0) + wt.word.length;
    if (currentChars + nextLen > maxCharsPerLine && currentLine.length > 0) {
      lines.push(currentLine);
      currentLine = [wt];
      currentChars = wt.word.length;
    } else {
      currentLine.push(wt);
      currentChars += nextLen;
    }
  }
  if (currentLine.length > 0) {
    lines.push(currentLine);
  }

  const pages: Array<{ lines: WordTiming[][]; start: number; end: number }> = [];
  for (let i = 0; i < lines.length; i += maxLinesPerPage) {
    const chunk = lines.slice(i, i + maxLinesPerPage);
    const firstWord = chunk[0][0];
    const lastLine = chunk[chunk.length - 1];
    const lastWord = lastLine[lastLine.length - 1];
    pages.push({
      lines: chunk,
      start: firstWord.start,
      end: lastWord.end,
    });
  }

  return pages;
}

export const SUBTITLE_FONT_PX_MIN = 20;
export const SUBTITLE_FONT_PX_MAX = 110;
export const SUBTITLE_LINE_HEIGHT_PX_MIN = 22;
export const SUBTITLE_LINE_HEIGHT_PX_MAX = 160;
export const HOOK_FONT_PX_MIN = 18;
export const HOOK_FONT_PX_MAX = 100;

export function clampSubtitleFontPx(px: number | undefined, fallback = 54): number {
  if (typeof px !== 'number' || !Number.isFinite(px)) return fallback;
  return Math.round(Math.max(SUBTITLE_FONT_PX_MIN, Math.min(SUBTITLE_FONT_PX_MAX, px)));
}

export function clampSubtitleLineHeightPx(px: number | undefined, fallback = 72): number {
  if (typeof px !== 'number' || !Number.isFinite(px)) return fallback;
  return Math.round(
    Math.max(SUBTITLE_LINE_HEIGHT_PX_MIN, Math.min(SUBTITLE_LINE_HEIGHT_PX_MAX, px))
  );
}

export function clampHookFontPx(px: number | undefined, fallback = 44): number {
  if (typeof px !== 'number' || !Number.isFinite(px)) return fallback;
  return Math.round(Math.max(HOOK_FONT_PX_MIN, Math.min(HOOK_FONT_PX_MAX, px)));
}

export function resolveSubtitleFontPx(
  settings: Pick<ViralSettings, 'subtitlePreset' | 'subtitleScale' | 'subtitleFontSizePx'>
): number {
  if (typeof settings.subtitleFontSizePx === 'number' && Number.isFinite(settings.subtitleFontSizePx)) {
    return clampSubtitleFontPx(settings.subtitleFontSizePx, 54);
  }
  const presetRatio = SUBTITLE_PRESETS[settings.subtitlePreset]?.fontSizeRatio ?? 54;
  const scale = typeof settings.subtitleScale === 'number' && Number.isFinite(settings.subtitleScale)
    ? settings.subtitleScale
    : 1.0;
  return clampSubtitleFontPx(presetRatio * scale, 54);
}

export function resolveSubtitleLineHeightPx(
  settings: Pick<
    ViralSettings,
    'subtitlePreset' | 'subtitleScale' | 'subtitleFontSizePx' | 'subtitleLineHeightPx'
  >
): number {
  if (
    typeof settings.subtitleLineHeightPx === 'number' &&
    Number.isFinite(settings.subtitleLineHeightPx)
  ) {
    return clampSubtitleLineHeightPx(settings.subtitleLineHeightPx, 72);
  }
  const subPx = resolveSubtitleFontPx(settings);
  return clampSubtitleLineHeightPx(Math.round(subPx * 1.35), 72);
}

export function resolveHookFontPx(
  settings: Pick<ViralSettings, 'hookScale' | 'hookFontSizePx'>
): number {
  if (typeof settings.hookFontSizePx === 'number' && Number.isFinite(settings.hookFontSizePx)) {
    return clampHookFontPx(settings.hookFontSizePx, 44);
  }
  const scale = typeof settings.hookScale === 'number' && Number.isFinite(settings.hookScale)
    ? settings.hookScale
    : 1.0;
  return clampHookFontPx(44 * scale, 44);
}

export function clampWatermarkX(x: number | undefined, fallback = 0.5): number {
  if (typeof x !== 'number' || !Number.isFinite(x)) return fallback;
  return Number(Math.max(0.06, Math.min(0.94, x)).toFixed(3));
}

export function clampWatermarkY(y: number | undefined, fallback = 0.95): number {
  if (typeof y !== 'number' || !Number.isFinite(y)) return fallback;
  return Number(Math.max(0.05, Math.min(0.95, y)).toFixed(3));
}

export function computeWatermarkPlacement(
  w: number,
  h: number,
  position: WatermarkPositionKey = 'bottom-center',
  aspectRatio: AspectRatioKey = '9:16',
  letterboxEnabled = false,
  customX?: number,
  customY?: number
): { x: number; y: number; textAlign: 'left' | 'center' | 'right'; alpha: number } {
  const scale = w / 1080;
  const padX = Math.round(44 * scale);
  const baseTop = Math.round(48 * scale);
  const padTop = letterboxEnabled ? Math.max(baseTop, Math.round(h * 0.09)) : baseTop;
  const baseBottom = Math.round(54 * scale);
  const padBottom = letterboxEnabled ? Math.max(baseBottom, Math.round(h * 0.09)) : baseBottom;

  switch (position) {
    case 'custom': {
      const nx = clampWatermarkX(customX, 0.5);
      const ny = clampWatermarkY(customY, 0.95);
      const textAlign: 'left' | 'center' | 'right' =
        nx < 0.24 ? 'left' : nx > 0.76 ? 'right' : 'center';
      return {
        x: Math.round(w * nx),
        y: Math.round(h * ny),
        textAlign,
        alpha: 0.72,
      };
    }
    case 'top-left':
      return { x: padX, y: padTop, textAlign: 'left', alpha: 0.65 };
    case 'top-center':
      return { x: w / 2, y: padTop, textAlign: 'center', alpha: 0.65 };
    case 'top-right':
      return { x: w - padX, y: padTop, textAlign: 'right', alpha: 0.65 };
    case 'above-subtitles':
      return {
        x: w / 2,
        y: Math.round(aspectRatio === '16:9' ? h * 0.6 : h * 0.56),
        textAlign: 'center',
        alpha: 0.55,
      };
    case 'middle-center':
      return { x: w / 2, y: Math.round(h * 0.48), textAlign: 'center', alpha: 0.36 };
    case 'bottom-left':
      return { x: padX, y: h - padBottom, textAlign: 'left', alpha: 0.65 };
    case 'bottom-right':
      return { x: w - padX, y: h - padBottom, textAlign: 'right', alpha: 0.65 };
    case 'bottom-center':
    default:
      return { x: w / 2, y: h - padBottom, textAlign: 'center', alpha: 0.6 };
  }
}

export function clampSubtitleY(y: number | undefined, fallback = 0.72): number {
  if (typeof y !== 'number' || !Number.isFinite(y)) return fallback;
  return Number(Math.max(0.15, Math.min(0.9, y)).toFixed(2));
}

export function clampHookY(y: number | undefined, fallback = 0.11): number {
  if (typeof y !== 'number' || !Number.isFinite(y)) return fallback;
  return Number(Math.max(0.06, Math.min(0.85, y)).toFixed(2));
}

export function clampBgmStartOffset(offset: number | undefined, bgmDuration: number): number {
  if (!Number.isFinite(bgmDuration) || bgmDuration <= 0.2) return 0;
  if (typeof offset !== 'number' || !Number.isFinite(offset) || offset <= 0) return 0;
  const maxOffset = Math.max(0, bgmDuration - 0.1);
  return Number(Math.min(maxOffset, offset).toFixed(2));
}

export function resolveExportDimensions(
  aspectRatio: AspectRatioKey,
  quality: ExportQualityKey = '1080p'
): { width: number; height: number; videoBitrate: number } {
  const base = ASPECT_RATIOS[aspectRatio];
  const scale = quality === '720p' ? 2 / 3 : 1;
  const width = Math.max(2, Math.round(base.width * scale) & ~1);
  const height = Math.max(2, Math.round(base.height * scale) & ~1);
  const videoBitrate = quality === '720p' ? 3_500_000 : 6_000_000;
  return { width, height, videoBitrate };
}

export function formatTimeDisplay(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  const tenths = Math.floor((safe - Math.floor(safe)) * 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

/**
 * Ensures `sceneOrder` is always a valid permutation of `[0 .. targetCount - 1]`.
 * Existing valid indices keep their relative reordered positions, while newly added
 * scenes are appended at the end.
 */
export function reconcileSceneOrder(prevOrder: number[], targetCount: number): number[] {
  const safeCount = Math.max(0, Math.floor(targetCount));
  if (safeCount === 0) return [];
  const seen = new Set<number>();
  const next: number[] = [];
  for (const idx of prevOrder) {
    if (Number.isInteger(idx) && idx >= 0 && idx < safeCount && !seen.has(idx)) {
      seen.add(idx);
      next.push(idx);
    }
  }
  for (let i = 0; i < safeCount; i++) {
    if (!seen.has(i)) {
      seen.add(i);
      next.push(i);
    }
  }
  return next;
}

export function moveSceneOrderItem(
  order: number[],
  fromIndex: number,
  toIndex: number
): number[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= order.length ||
    toIndex >= order.length
  ) {
    return order;
  }
  const next = [...order];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function isIdentitySceneOrder(order: number[]): boolean {
  for (let i = 0; i < order.length; i++) {
    if (order[i] !== i) return false;
  }
  return true;
}

export interface OrderedTimelineInputs {
  orderedLines: string[];
  orderedMediaOverrides: Record<number, SceneMediaAsset>;
  orderedMultiAudioClips: TimelineAudioClip[];
  orderedPiperSceneClips: Array<TimelineAudioClip | undefined>;
  sourceIndices: number[];
}

/**
 * Applies a visual `sceneOrder` permutation across script lines, visual media (including
 * default cyclic images and per-scene overrides), multi-audio clips, and Piper clips
 * without altering the source script text.
 */
export function applySceneOrderToTimelineInputs(params: {
  sceneOrder: number[];
  lines: string[];
  images: SceneMediaAsset[];
  mediaOverrides?: Record<number, SceneMediaAsset>;
  multiAudioClips?: TimelineAudioClip[];
  piperSceneClips?: Array<TimelineAudioClip | undefined>;
  fallbackCount?: number;
}): OrderedTimelineInputs {
  const {
    sceneOrder,
    lines,
    images,
    mediaOverrides = {},
    multiAudioClips = [],
    piperSceneClips = [],
    fallbackCount = 0,
  } = params;

  const targetCount = lines.length > 0 ? lines.length : fallbackCount;
  const order = reconcileSceneOrder(sceneOrder, targetCount);

  if (order.length === 0) {
    return {
      orderedLines: lines,
      orderedMediaOverrides: mediaOverrides,
      orderedMultiAudioClips: multiAudioClips,
      orderedPiperSceneClips: piperSceneClips,
      sourceIndices: [],
    };
  }

  const orderedLines: string[] = [];
  const orderedMediaOverrides: Record<number, SceneMediaAsset> = {};
  const orderedMultiAudioClips: TimelineAudioClip[] = [];
  const orderedPiperSceneClips: Array<TimelineAudioClip | undefined> = [];

  for (let slot = 0; slot < order.length; slot++) {
    const origIdx = order[slot];
    if (lines.length > 0) {
      orderedLines.push(lines[origIdx] ?? '');
    }
    const media =
      mediaOverrides[origIdx] ??
      (images.length > 0 ? images[origIdx % images.length] : undefined);
    if (media) {
      orderedMediaOverrides[slot] = media;
    }
    if (multiAudioClips[origIdx]) {
      orderedMultiAudioClips[slot] = multiAudioClips[origIdx];
    }
    orderedPiperSceneClips[slot] = piperSceneClips[origIdx];
  }

  return {
    orderedLines: lines.length > 0 ? orderedLines : [],
    orderedMediaOverrides,
    orderedMultiAudioClips,
    orderedPiperSceneClips,
    sourceIndices: order,
  };
}

export interface ExportDurationEstimate {
  totalDurationSec: number;
  formattedDuration: string;
  partCount: number;
  voiceSpeed: number;
  usesSpeechSpeed: boolean;
}

/**
 * Computes the total estimated export duration across all series parts along with
 * the active voice reading speed (TTS rate or Piper ONNX speed) for display before rendering.
 */
export function computeEstimatedExportSummary(params: {
  seriesParts: ScenePartGroup[];
  voiceMode: VoiceMode;
  ttsRate: number;
  piperSpeed: number;
}): ExportDurationEstimate {
  const totalDurationSec = Number(
    params.seriesParts
      .reduce((sum, part) => sum + Math.max(0, part.totalDuration), 0)
      .toFixed(1)
  );
  const usesSpeechSpeed =
    params.voiceMode === 'builtin-tts' || params.voiceMode === 'piper-onnx';
  const rawSpeed =
    params.voiceMode === 'piper-onnx' ? params.piperSpeed : params.ttsRate;
  const voiceSpeed = Number(
    Math.max(0.5, Math.min(2.0, Number.isFinite(rawSpeed) ? rawSpeed : 1.0)).toFixed(2)
  );

  return {
    totalDurationSec,
    formattedDuration: formatTimeDisplay(totalDurationSec),
    partCount: params.seriesParts.length,
    voiceSpeed,
    usesSpeechSpeed,
  };
}

export interface SubtitleWordRenderParams {
  wordStart: number;
  wordEnd: number;
  pageStart: number;
  safeTime: number;
  wordIndexInPage: number;
  totalChars: number;
  isKeyword: boolean;
  isStaticCaption: boolean;
  animation: SubtitleAnimationKey;
}

export interface SubtitleWordRenderState {
  isSpoken: boolean;
  isCurrent: boolean;
  fillProgress: number;
  scale: number;
  offsetYFrac: number;
  alpha: number;
  visibleCharCount: number | null;
}

/**
 * Computes per-word highlight progress and animation transforms (Pop-in, Slide-up, Typewriter)
 * aligned to Piper ONNX `segmentTimings` / `WordTiming` timestamps.
 */
export function computeSubtitleWordRenderState(
  params: SubtitleWordRenderParams
): SubtitleWordRenderState {
  const {
    wordStart,
    wordEnd,
    pageStart,
    safeTime,
    wordIndexInPage,
    totalChars,
    isKeyword,
    isStaticCaption,
    animation,
  } = params;

  const wordSpan = Math.max(0.08, wordEnd - wordStart);
  const rawProgress =
    safeTime <= wordStart
      ? 0
      : safeTime >= wordEnd
      ? 1
      : (safeTime - wordStart) / wordSpan;

  const isSpoken = !isStaticCaption && safeTime >= wordStart;
  const isCurrent = !isStaticCaption && safeTime >= wordStart && safeTime <= wordEnd;
  const fillProgress = isStaticCaption ? 1 : Number(rawProgress.toFixed(3));
  const karaokeBoost = isStaticCaption
    ? 1.0
    : isCurrent
    ? isKeyword
      ? 1.14
      : 1.08
    : isKeyword
    ? 1.07
    : 1.0;

  if (animation === 'pop-in') {
    const triggerAt = !isStaticCaption
      ? wordStart
      : pageStart + Math.max(0, wordIndexInPage) * 0.045;
    const elapsed = safeTime - triggerAt;
    if (elapsed < 0) {
      return {
        isSpoken,
        isCurrent,
        fillProgress,
        scale: isStaticCaption ? 0.72 : 0.96,
        offsetYFrac: 0,
        alpha: isStaticCaption ? 0 : 0.72,
        visibleCharCount: null,
      };
    }
    const p = Math.min(1, elapsed / 0.22);
    const popScale =
      p < 0.6
        ? 0.74 + (p / 0.6) * 0.42
        : 1.16 - ((p - 0.6) / 0.4) * 0.16;
    const emphasis = isCurrent ? 1.04 : isKeyword ? 1.05 : 1.0;
    return {
      isSpoken,
      isCurrent,
      fillProgress,
      scale: Number((popScale * emphasis).toFixed(3)),
      offsetYFrac: 0,
      alpha: Number(Math.min(1, isStaticCaption ? p * 1.4 : 0.72 + p * 0.28).toFixed(3)),
      visibleCharCount: null,
    };
  }

  if (animation === 'slide-up') {
    const triggerAt = !isStaticCaption
      ? Math.max(pageStart, wordStart - 0.04)
      : pageStart + Math.max(0, wordIndexInPage) * 0.04;
    const elapsed = safeTime - triggerAt;
    if (elapsed < 0) {
      return {
        isSpoken,
        isCurrent,
        fillProgress,
        scale: karaokeBoost,
        offsetYFrac: isStaticCaption ? 0.35 : 0.22,
        alpha: isStaticCaption ? 0 : 0.58,
        visibleCharCount: null,
      };
    }
    const p = Math.min(1, elapsed / 0.22);
    const easeOut = 1 - Math.pow(1 - p, 3);
    const startDrop = isStaticCaption ? 0.35 : 0.22;
    return {
      isSpoken,
      isCurrent,
      fillProgress,
      scale: karaokeBoost,
      offsetYFrac: Number(((1 - easeOut) * startDrop).toFixed(3)),
      alpha: Number((isStaticCaption ? easeOut : 0.58 + easeOut * 0.42).toFixed(3)),
      visibleCharCount: null,
    };
  }

  if (animation === 'typewriter') {
    const safeLen = Math.max(0, Math.floor(totalChars));
    if (safeTime < wordStart) {
      return {
        isSpoken,
        isCurrent,
        fillProgress,
        scale: 1.0,
        offsetYFrac: 0,
        alpha: 0,
        visibleCharCount: 0,
      };
    }
    const visibleCharCount =
      safeTime >= wordEnd
        ? safeLen
        : Math.max(1, Math.min(safeLen, Math.ceil(rawProgress * Math.max(1, safeLen))));
    return {
      isSpoken,
      isCurrent,
      fillProgress,
      scale: isStaticCaption ? 1.0 : isCurrent ? (isKeyword ? 1.1 : 1.05) : isKeyword ? 1.05 : 1.0,
      offsetYFrac: 0,
      alpha: 1,
      visibleCharCount,
    };
  }

  return {
    isSpoken,
    isCurrent,
    fillProgress,
    scale: karaokeBoost,
    offsetYFrac: 0,
    alpha: 1,
    visibleCharCount: null,
  };
}



