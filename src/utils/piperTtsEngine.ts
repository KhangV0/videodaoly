import {
  PIPER_EMOTION_PRESETS,
  type PiperEmotionKey,
  type PiperModelConfig,
  type PiperSpeakerOption,
  type SpeechSegmentTiming,
  type StoredPiperModel,
} from '../types/studio';

export interface PairedPiperUpload<T extends { name: string }> {
  baseName: string;
  onnxFile: T;
  jsonFile: T;
}

export interface UnpairedPiperFiles<T extends { name: string }> {
  paired: Array<PairedPiperUpload<T>>;
  unpairedOnnx: T[];
  unpairedJson: T[];
}

function stripPiperExtension(name: string): { kind: 'onnx' | 'json' | 'other'; stem: string } {
  const leaf = name.split('/').pop() ?? name;
  const lower = leaf.toLowerCase();
  if (lower.endsWith('.onnx.json')) {
    return { kind: 'json', stem: leaf.slice(0, -10) };
  }
  if (lower.endsWith('.onnx')) {
    return { kind: 'onnx', stem: leaf.slice(0, -5) };
  }
  if (lower.endsWith('.json')) {
    return { kind: 'json', stem: leaf.slice(0, -5) };
  }
  return { kind: 'other', stem: leaf };
}

/**
 * Pairs uploaded `.onnx` and `.onnx.json` (or `.json`) files by base model name,
 * and falls back to 1-to-1 pairing if the user selected 1 `.onnx` + 1 `.json` with mismatched names.
 */
export function pairPiperModelFiles<T extends { name: string }>(
  files: T[]
): UnpairedPiperFiles<T> {
  const onnxByStem = new Map<string, { rawStem: string; file: T }>();
  const jsonByStem = new Map<string, { rawStem: string; file: T }>();

  for (const file of files) {
    const info = stripPiperExtension(file.name);
    const key = info.stem.trim().toLowerCase();
    if (!key) continue;
    if (info.kind === 'onnx') {
      onnxByStem.set(key, { rawStem: info.stem, file });
    } else if (info.kind === 'json') {
      jsonByStem.set(key, { rawStem: info.stem, file });
    }
  }

  const paired: Array<PairedPiperUpload<T>> = [];
  const remainingOnnx: T[] = [];
  const remainingJson: T[] = [];

  for (const [key, onnxEntry] of onnxByStem.entries()) {
    const jsonEntry = jsonByStem.get(key);
    if (jsonEntry) {
      paired.push({
        baseName: onnxEntry.rawStem,
        onnxFile: onnxEntry.file,
        jsonFile: jsonEntry.file,
      });
      jsonByStem.delete(key);
    } else {
      remainingOnnx.push(onnxEntry.file);
    }
  }

  for (const jsonEntry of jsonByStem.values()) {
    remainingJson.push(jsonEntry.file);
  }

  // Fallback: if exactly 1 unpaired .onnx and 1 unpaired .json were selected together, pair them
  if (remainingOnnx.length === 1 && remainingJson.length === 1) {
    const onnxFile = remainingOnnx.pop()!;
    const jsonFile = remainingJson.pop()!;
    const { stem } = stripPiperExtension(onnxFile.name);
    paired.push({
      baseName: stem,
      onnxFile,
      jsonFile,
    });
  }

  return {
    paired,
    unpairedOnnx: remainingOnnx,
    unpairedJson: remainingJson,
  };
}

/**
 * Parses a Piper `.onnx.json` configuration string and extracts metadata cleanly.
 */
export function parsePiperConfig(jsonText: string): {
  config: PiperModelConfig;
  language: string;
  sampleRate: number;
  speakers: PiperSpeakerOption[];
} {
  let parsed: PiperModelConfig;
  try {
    parsed = JSON.parse(jsonText) as PiperModelConfig;
  } catch {
    throw new Error('File .onnx.json không đúng định dạng JSON hợp lệ.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Nội dung .onnx.json không hợp lệ.');
  }

  if (!parsed.phoneme_id_map && !parsed.espeak?.voice) {
    throw new Error('File .json này không phải cấu hình model Piper TTS (thiếu phoneme_id_map / espeak).');
  }

  const sampleRate =
    typeof parsed.audio?.sample_rate === 'number' && parsed.audio.sample_rate > 4000
      ? parsed.audio.sample_rate
      : 22050;

  const language =
    parsed.espeak?.voice ||
    parsed.language?.code ||
    'vi';

  const speakers: PiperSpeakerOption[] = [];
  if (parsed.speaker_id_map && typeof parsed.speaker_id_map === 'object') {
    for (const [name, id] of Object.entries(parsed.speaker_id_map)) {
      if (typeof id === 'number' && Number.isFinite(id)) {
        speakers.push({ name, id });
      }
    }
    speakers.sort((a, b) => a.id - b.id);
  } else if (typeof parsed.num_speakers === 'number' && parsed.num_speakers > 1) {
    for (let i = 0; i < parsed.num_speakers; i++) {
      speakers.push({ name: `Giọng #${i + 1}`, id: i });
    }
  }

  return { config: parsed, language, sampleRate, speakers };
}

/**
 * Maps an array of IPA/text phoneme tokens to model integer IDs using Piper's `phoneme_id_map`
 * (inserting BOS `^`, EOS `$`, and inter-phoneme PAD `_` tokens just like piper-phonemize).
 */
export function mapPiperPhonemesToIds(
  phonemes: string[],
  config: PiperModelConfig
): number[] {
  const idMap = config.phoneme_id_map;
  if (!idMap) return [];

  const phonemeMap = config.phoneme_map ?? {};
  const bosIds = idMap['^'];
  const eosIds = idMap['$'];
  const padIds = idMap['_'] ?? [0];

  const ids: number[] = [];
  if (Array.isArray(bosIds)) {
    ids.push(...bosIds);
  }

  for (const rawSym of phonemes) {
    const mappedSymbols = phonemeMap[rawSym] ?? [rawSym];
    for (const sym of mappedSymbols) {
      const symIds = idMap[sym];
      if (!Array.isArray(symIds) || symIds.length === 0) continue;
      for (const id of symIds) {
        ids.push(id);
      }
      for (const pId of padIds) {
        ids.push(pId);
      }
    }
  }

  if (Array.isArray(eosIds)) {
    ids.push(...eosIds);
  }

  return ids;
}

export type ScriptPauseSegment =
  | { kind: 'text'; text: string }
  | { kind: 'pause'; seconds: number };

/**
 * Splits a raw script sentence into spoken chunks and explicit silence pauses (`[ngừng 0.8s]`, `[thở dài]`),
 * stripping `*keyword*` highlights and `| English` bilingual suffixes so Piper speaks natural Vietnamese.
 */
export function splitTextByPauseTags(rawText: string, bilingualPipeStrip = true): ScriptPauseSegment[] {
  let working = rawText.trim();
  if (bilingualPipeStrip) {
    const pipeIdx = working.indexOf('|');
    if (pipeIdx !== -1) {
      working = working.slice(0, pipeIdx).trim();
    }
  } else {
    working = working.replace(/\s*\|\s*/g, ', ');
  }
  if (!working) return [];

  const tagRegex = /\[((?:ngừng|pause)\s*([\d.]+)\s*s?|thở dài|sigh|cười|hắng giọng)\]/gi;
  const segments: ScriptPauseSegment[] = [];
  let lastIdx = 0;

  for (const match of working.matchAll(tagRegex)) {
    const matchIdx = match.index ?? 0;
    const before = working
      .slice(lastIdx, matchIdx)
      .replace(/\*/g, '')
      .replace(/\s+([,.;:!?…])/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();

    if (before) {
      segments.push({ kind: 'text', text: before });
    }

    const pauseNum = match[2] ? Number.parseFloat(match[2]) : NaN;
    const pauseSec = Number.isFinite(pauseNum)
      ? Math.min(5.0, Math.max(0.1, pauseNum))
      : /(?:thở dài|sigh)/i.test(match[0])
      ? 0.65
      : 0.35;

    segments.push({ kind: 'pause', seconds: pauseSec });
    lastIdx = matchIdx + match[0].length;
  }

  const tail = working
    .slice(lastIdx)
    .replace(/\*/g, '')
    .replace(/\s+([,.;:!?…])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

  if (tail) {
    segments.push({ kind: 'text', text: tail });
  }

  return segments;
}

/**
 * Trims dead leading and trailing silence from a synthesized PCM waveform while keeping
 * brief 25ms lead-in and 35ms decay margins so consonants never clip.
 */
export function trimPcmSilence(
  samples: Float32Array,
  sampleRate: number,
  threshold = 0.004
): Float32Array {
  if (samples.length === 0 || sampleRate <= 0) return samples;
  let firstActive = -1;
  let lastActive = -1;

  for (let i = 0; i < samples.length; i++) {
    if (Math.abs(samples[i]) >= threshold) {
      if (firstActive === -1) firstActive = i;
      lastActive = i;
    }
  }

  if (firstActive === -1) return samples;

  const leadPad = Math.round(sampleRate * 0.025);
  const tailPad = Math.round(sampleRate * 0.035);
  const start = Math.max(0, firstActive - leadPad);
  const end = Math.min(samples.length, lastActive + 1 + tailPad);
  if (start === 0 && end === samples.length) return samples;
  return samples.slice(start, end);
}

/**
 * Encodes mono Float32Array PCM samples into a 16-bit PCM WAV ArrayBuffer.
 */
export function pcmToWavArrayBuffer(
  samples: Float32Array,
  sampleRate: number
): ArrayBuffer {
  const bufferLength = samples.length;
  const headerLength = 44;
  const view = new DataView(new ArrayBuffer(bufferLength * 2 + headerLength));
  // RIFF chunk descriptor
  view.setUint32(0, 1179011410, true); // "RIFF"
  view.setUint32(4, view.buffer.byteLength - 8, true);
  view.setUint32(8, 1163280727, true); // "WAVE"
  // fmt sub-chunk
  view.setUint32(12, 544501094, true); // "fmt "
  view.setUint32(16, 16, true); // PCM
  view.setUint16(20, 1, true); // Linear quantization
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, 2 * sampleRate, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  // data sub-chunk
  view.setUint32(36, 1635017060, true); // "data"
  view.setUint32(40, 2 * bufferLength, true);

  let p = headerLength;
  for (let i = 0; i < bufferLength; i++) {
    const v = samples[i];
    if (v >= 1) view.setInt16(p, 32767, true);
    else if (v <= -1) view.setInt16(p, -32768, true);
    else view.setInt16(p, (v * 32768) | 0, true);
    p += 2;
  }
  return view.buffer;
}

// ---------- Browser Runtime Pipeline (Lazy, Iframe-Safe) ----------

declare global {
  interface Window {
    createPiperPhonemize?: (moduleArg?: Record<string, unknown>) => Promise<{
      callMain: (args: string[]) => void;
    }>;
  }
}

let phonemizeScriptPromise: Promise<NonNullable<Window['createPiperPhonemize']>> | null = null;

async function ensurePhonemizerFactory(): Promise<NonNullable<Window['createPiperPhonemize']>> {
  if (typeof window === 'undefined') {
    throw new Error('Piper phonemizer chỉ chạy trên trình duyệt.');
  }
  if (window.createPiperPhonemize) {
    return window.createPiperPhonemize;
  }
  if (!phonemizeScriptPromise) {
    phonemizeScriptPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>(
        'script[data-piper-phonemize="1"]'
      );
      if (existing && window.createPiperPhonemize) {
        resolve(window.createPiperPhonemize);
        return;
      }
      const script = existing ?? document.createElement('script');
      script.src = '/tts-wasm/piper_phonemize.js';
      script.async = true;
      script.dataset.piperPhonemize = '1';
      script.onload = () => {
        if (window.createPiperPhonemize) {
          resolve(window.createPiperPhonemize);
        } else {
          reject(new Error('Không khởi tạo được createPiperPhonemize.'));
        }
      };
      script.onerror = () => {
        phonemizeScriptPromise = null;
        reject(new Error('Không tải được /tts-wasm/piper_phonemize.js.'));
      };
      if (!existing) {
        document.head.appendChild(script);
      }
    });
  }
  return phonemizeScriptPromise;
}

type OrtModule = typeof import('onnxruntime-web/wasm');
let ortPromise: Promise<OrtModule> | null = null;
const sessionCache = new Map<string, Promise<import('onnxruntime-web/wasm').InferenceSession>>();

async function ensureOrt(): Promise<OrtModule> {
  if (!ortPromise) {
    ortPromise = import('onnxruntime-web/wasm').then((mod) => {
      const ort = (mod.default || mod) as OrtModule;
      if (ort.env?.wasm) {
        ort.env.wasm.wasmPaths = '/tts-wasm/';
        ort.env.wasm.numThreads = 1;
        ort.env.wasm.proxy = false;
      }
      return ort;
    });
  }
  return ortPromise;
}

export async function getOrCreatePiperSession(
  model: StoredPiperModel
): Promise<{ ort: OrtModule; session: import('onnxruntime-web/wasm').InferenceSession }> {
  const ort = await ensureOrt();
  let pending = sessionCache.get(model.id);
  if (!pending) {
    pending = model.onnxBlob
      .arrayBuffer()
      .then((buf) =>
        ort.InferenceSession.create(buf, {
          executionProviders: ['wasm'],
        })
      )
      .catch((err) => {
        sessionCache.delete(model.id);
        throw err;
      });
    sessionCache.set(model.id, pending);
  }
  const session = await pending;
  return { ort, session };
}

export function evictPiperSession(modelId: string): void {
  sessionCache.delete(modelId);
}

async function phonemizeTextToIds(
  text: string,
  config: PiperModelConfig
): Promise<number[]> {
  if (config.phoneme_type === 'text' && config.phoneme_id_map) {
    return mapPiperPhonemesToIds(Array.from(text), config);
  }

  const createPhonemizer = await ensurePhonemizerFactory();
  const voiceCode = config.espeak?.voice || 'vi';
  const inputJson = JSON.stringify([{ text: text.trim() }]);

  return new Promise<number[]>((resolve, reject) => {
    let settled = false;
    let errOutput = '';

    createPhonemizer({
      print: (line: string) => {
        if (settled) return;
        const trimmed = String(line).trim();
        if (!trimmed.startsWith('{')) return;
        try {
          const parsed = JSON.parse(trimmed) as {
            phonemes?: string[];
            phoneme_ids?: number[];
          };
          const mapped =
            parsed.phonemes && config.phoneme_id_map
              ? mapPiperPhonemesToIds(parsed.phonemes, config)
              : parsed.phoneme_ids ?? [];
          settled = true;
          resolve(mapped);
        } catch (err) {
          settled = true;
          reject(err);
        }
      },
      printErr: (msg: string) => {
        errOutput += String(msg) + '\n';
      },
      locateFile: (url: string) => {
        if (url.endsWith('.wasm')) return '/tts-wasm/piper_phonemize.wasm';
        if (url.endsWith('.data')) return '/tts-wasm/piper_phonemize.data';
        return url;
      },
    })
      .then((mod) => {
        mod.callMain([
          '-l',
          voiceCode,
          '--input',
          inputJson,
          '--espeak_data',
          '/espeak-ng-data',
        ]);
        if (!settled) {
          settled = true;
          reject(
            new Error(
              errOutput.trim() || 'Bộ tách âm vị eSpeak không trả về kết quả.'
            )
          );
        }
      })
      .catch((err) => {
        if (!settled) {
          settled = true;
          reject(err);
        }
      });
  });
}

function splitLongText(text: string, maxLen = 360): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  const parts = cleaned.match(/[^.!?…\n]+[.!?…]*\s*/g) ?? [cleaned];
  const out: string[] = [];
  let buf = '';
  for (const p of parts) {
    if ((buf + p).length > maxLen && buf.trim()) {
      out.push(buf.trim());
      buf = p;
    } else {
      buf += p;
    }
  }
  if (buf.trim()) out.push(buf.trim());
  return out;
}

export interface PiperResolvedInference {
  emotion: PiperEmotionKey;
  noise_scale: number;
  length_scale: number;
  noise_w: number;
}

export function clampPiperNoiseScale(val: number): number {
  if (!Number.isFinite(val)) return 0.667;
  return Number(Math.min(1.25, Math.max(0.1, val)).toFixed(3));
}

export function clampPiperNoiseW(val: number): number {
  if (!Number.isFinite(val)) return 0.8;
  return Number(Math.min(1.45, Math.max(0.1, val)).toFixed(3));
}

/**
 * Resolves Piper VITS inference config (`noise_scale`, `length_scale`, `noise_w`)
 * from the model's `.onnx.json` defaults, speaking speed, selected emotion preset,
 * and optional custom overrides.
 */
export function resolvePiperInferenceConfig(
  config: PiperModelConfig | undefined,
  options?: {
    speed?: number;
    emotion?: PiperEmotionKey;
    noiseScale?: number;
    noiseW?: number;
  }
): PiperResolvedInference {
  const defaultNoiseScale =
    typeof config?.inference?.noise_scale === 'number' &&
    Number.isFinite(config.inference.noise_scale)
      ? config.inference.noise_scale
      : 0.667;
  const defaultLengthScale =
    typeof config?.inference?.length_scale === 'number' &&
    Number.isFinite(config.inference.length_scale)
      ? config.inference.length_scale
      : 1.0;
  const defaultNoiseW =
    typeof config?.inference?.noise_w === 'number' &&
    Number.isFinite(config.inference.noise_w)
      ? config.inference.noise_w
      : 0.8;

  const clampedSpeed = Math.max(0.5, Math.min(2.0, options?.speed ?? 1.0));
  const lengthScale = Number((defaultLengthScale / clampedSpeed).toFixed(4));
  const emotion: PiperEmotionKey = options?.emotion ?? 'neutral';

  if (emotion === 'custom') {
    return {
      emotion,
      noise_scale: clampPiperNoiseScale(options?.noiseScale ?? defaultNoiseScale),
      length_scale: lengthScale,
      noise_w: clampPiperNoiseW(options?.noiseW ?? defaultNoiseW),
    };
  }

  const preset = PIPER_EMOTION_PRESETS.find((p) => p.key === emotion);
  const rawNoiseScale = preset?.noiseScale ?? defaultNoiseScale;
  const rawNoiseW = preset?.noiseW ?? defaultNoiseW;

  return {
    emotion,
    noise_scale: clampPiperNoiseScale(rawNoiseScale),
    length_scale: lengthScale,
    noise_w: clampPiperNoiseW(rawNoiseW),
  };
}

export async function synthesizePiperSpeech(options: {
  model: StoredPiperModel;
  text: string;
  speed?: number;
  speakerId?: number;
  bilingualEnabled?: boolean;
  emotion?: PiperEmotionKey;
  noiseScale?: number;
  noiseW?: number;
}): Promise<{ wavBlob: Blob; duration: number; segmentTimings: SpeechSegmentTiming[] }> {
  const {
    model,
    text,
    speed = 1.0,
    speakerId = 0,
    bilingualEnabled = true,
    emotion = 'neutral',
    noiseScale: customNoiseScale,
    noiseW: customNoiseW,
  } = options;
  const sampleRate = model.sampleRate || model.config.audio?.sample_rate || 22050;
  const segments = splitTextByPauseTags(text, bilingualEnabled);

  if (segments.length === 0) {
    const empty = new Float32Array(Math.round(sampleRate * 0.8));
    const wav = pcmToWavArrayBuffer(empty, sampleRate);
    return {
      wavBlob: new Blob([wav], { type: 'audio/wav' }),
      duration: 0.8,
      segmentTimings: [],
    };
  }

  const { ort, session } = await getOrCreatePiperSession(model);
  const resolvedInference = resolvePiperInferenceConfig(model.config, {
    speed,
    emotion,
    noiseScale: customNoiseScale,
    noiseW: customNoiseW,
  });
  const noiseScale = resolvedInference.noise_scale;
  const lengthScale = resolvedInference.length_scale;
  const noiseW = resolvedInference.noise_w;
  const hasSpeakers =
    (model.config.num_speakers ?? 0) > 1 ||
    Object.keys(model.config.speaker_id_map ?? {}).length > 0;

  const pcmChunks: Float32Array[] = [];
  const segmentTimings: SpeechSegmentTiming[] = [];
  let runningSamples = 0;

  for (const seg of segments) {
    if (seg.kind === 'pause') {
      const gapSamples = Math.max(1, Math.round(seg.seconds * sampleRate));
      const startOffset = Number((runningSamples / sampleRate).toFixed(3));
      runningSamples += gapSamples;
      const endOffset = Number((runningSamples / sampleRate).toFixed(3));
      pcmChunks.push(new Float32Array(gapSamples));
      segmentTimings.push({ kind: 'pause', startOffset, endOffset });
      continue;
    }

    const subTexts = splitLongText(seg.text);
    const segStartSample = runningSamples;

    for (const sub of subTexts) {
      const ids = await phonemizeTextToIds(sub, model.config);
      if (ids.length === 0) continue;

      const inputTensor = new ort.Tensor(
        'int64',
        BigInt64Array.from(ids.map((n) => BigInt(n))),
        [1, ids.length]
      );
      const lengthsTensor = new ort.Tensor(
        'int64',
        BigInt64Array.from([BigInt(ids.length)]),
        [1]
      );
      const scalesTensor = new ort.Tensor(
        'float32',
        Float32Array.from([noiseScale, lengthScale, noiseW]),
        [3]
      );

      const feeds: Record<string, import('onnxruntime-web/wasm').Tensor> = {
        input: inputTensor,
        input_lengths: lengthsTensor,
        scales: scalesTensor,
      };
      if (hasSpeakers) {
        feeds.sid = new ort.Tensor(
          'int64',
          BigInt64Array.from([BigInt(speakerId)]),
          [1]
        );
      }

      const outputs = await session.run(feeds);
      const firstKey = session.outputNames[0] ?? 'output';
      const outTensor = outputs[firstKey] ?? Object.values(outputs)[0];
      if (!outTensor?.data) continue;
      const trimmed = trimPcmSilence(outTensor.data as Float32Array, sampleRate);
      pcmChunks.push(trimmed);
      runningSamples += trimmed.length;
    }

    if (runningSamples > segStartSample) {
      segmentTimings.push({
        kind: 'text',
        text: seg.text,
        startOffset: Number((segStartSample / sampleRate).toFixed(3)),
        endOffset: Number((runningSamples / sampleRate).toFixed(3)),
      });
    }
  }

  const totalSamples = pcmChunks.reduce((acc, c) => acc + c.length, 0);
  if (totalSamples === 0) {
    const empty = new Float32Array(Math.round(sampleRate * 0.8));
    const wav = pcmToWavArrayBuffer(empty, sampleRate);
    return {
      wavBlob: new Blob([wav], { type: 'audio/wav' }),
      duration: 0.8,
      segmentTimings: [],
    };
  }

  const merged = new Float32Array(totalSamples);
  let offset = 0;
  for (const chunk of pcmChunks) {
    merged.set(chunk, offset);
    offset += chunk.length;
  }

  const wavBuffer = pcmToWavArrayBuffer(merged, sampleRate);
  return {
    wavBlob: new Blob([wavBuffer], { type: 'audio/wav' }),
    duration: Number((totalSamples / sampleRate).toFixed(3)),
    segmentTimings,
  };
}

// ---------- Piper Scene Audio LRU Cache Management ----------

export interface PiperCacheEntryBase {
  id: string;
  duration: number;
  lastUsedAt: number;
  byteSize: number;
}

export interface PiperCachePruneOptions {
  maxEntries?: number;
  maxBytes?: number;
  maxUnusedEntries?: number;
  maxUnusedBytes?: number;
}

export interface PiperCachePruneResult<T extends PiperCacheEntryBase> {
  cache: Record<string, T>;
  evictedKeys: string[];
  evictedCount: number;
  freedBytes: number;
  totalBytes: number;
  entryCount: number;
}

export const PIPER_CACHE_DEFAULT_MAX_ENTRIES = 80;
export const PIPER_CACHE_DEFAULT_MAX_TOTAL_BYTES = 64 * 1024 * 1024; // ~64 MB PCM float32 budget

let piperCacheAccessSeq = 0;

/**
 * Generates a strictly monotonic access timestamp for deterministic LRU eviction ordering
 * even when multiple clips are accessed or synthesized within the same millisecond.
 */
export function nextPiperCacheAccessTime(nowMs = Date.now()): number {
  piperCacheAccessSeq = Math.max(nowMs * 1000, piperCacheAccessSeq + 1);
  return piperCacheAccessSeq;
}

/**
 * Builds the deterministic cache key for a synthesized Piper TTS line + inference config.
 */
export function buildPiperCacheKey(params: {
  modelId: string;
  speakerId: number;
  speed: number;
  noiseScale: number;
  noiseW: number;
  bilingualEnabled: boolean;
  rawLine: string;
}): string {
  return `piper|${params.modelId}|${params.speakerId}|${params.speed.toFixed(2)}|${params.noiseScale.toFixed(3)}|${params.noiseW.toFixed(3)}|${params.bilingualEnabled ? 1 : 0}|${params.rawLine}`;
}

/**
 * Estimates decoded PCM Float32 memory footprint in bytes for an AudioBuffer-like object.
 */
export function estimateAudioBufferBytes(
  buffer: { length: number; numberOfChannels?: number } | null | undefined
): number {
  if (!buffer || !Number.isFinite(buffer.length) || buffer.length <= 0) return 0;
  const channels =
    typeof buffer.numberOfChannels === 'number' && buffer.numberOfChannels > 0
      ? buffer.numberOfChannels
      : 1;
  return buffer.length * channels * 4;
}

/**
 * Computes total entry count and estimated PCM byte footprint of a Piper scene cache map.
 */
export function getPiperCacheStats<T extends PiperCacheEntryBase>(
  cache: Record<string, T>
): { entryCount: number; totalBytes: number } {
  let entryCount = 0;
  let totalBytes = 0;
  for (const key of Object.keys(cache)) {
    const entry = cache[key];
    if (!entry) continue;
    entryCount += 1;
    totalBytes += Math.max(0, entry.byteSize || 0);
  }
  return { entryCount, totalBytes };
}

/**
 * Marks existing entries matching `keys` as recently used with fresh monotonic `lastUsedAt` timestamps.
 * Returns the original `cache` reference unchanged if no matching keys exist.
 */
export function touchPiperCacheEntries<T extends PiperCacheEntryBase>(
  cache: Record<string, T>,
  keys: Iterable<string>,
  now?: number
): Record<string, T> {
  let next: Record<string, T> | null = null;
  for (const key of keys) {
    const existing = cache[key];
    if (!existing) continue;
    const stamp = typeof now === 'number' ? now : nextPiperCacheAccessTime();
    if (existing.lastUsedAt === stamp) continue;
    if (!next) next = { ...cache };
    next[key] = { ...existing, lastUsedAt: stamp };
  }
  return next ?? cache;
}

/**
 * Prunes a Piper scene cache using Least-Recently-Used (LRU) eviction:
 * 1) Unused entries (keys not in `activeKeys`) are evicted oldest-first down to `maxUnusedEntries` / `maxUnusedBytes`.
 * 2) Total cache size is bounded to `maxEntries` / `maxBytes` (evicting remaining unused entries first,
 *    then oldest active entries so long 100+ scene videos never overflow browser memory).
 */
export function prunePiperCacheLRU<T extends PiperCacheEntryBase>(
  cache: Record<string, T>,
  activeKeys: ReadonlySet<string>,
  options?: PiperCachePruneOptions
): PiperCachePruneResult<T> {
  const maxEntries = Math.max(0, options?.maxEntries ?? PIPER_CACHE_DEFAULT_MAX_ENTRIES);
  const maxBytes = Math.max(0, options?.maxBytes ?? PIPER_CACHE_DEFAULT_MAX_TOTAL_BYTES);
  const maxUnusedEntries =
    options?.maxUnusedEntries === undefined
      ? Number.POSITIVE_INFINITY
      : Math.max(0, options.maxUnusedEntries);
  const maxUnusedBytes =
    options?.maxUnusedBytes === undefined
      ? Number.POSITIVE_INFINITY
      : Math.max(0, options.maxUnusedBytes);

  const unusedQueue: Array<{ key: string; entry: T }> = [];
  const activeQueue: Array<{ key: string; entry: T }> = [];
  let unusedBytes = 0;
  let activeBytes = 0;

  for (const key of Object.keys(cache)) {
    const entry = cache[key];
    if (!entry) continue;
    const safeBytes = Math.max(0, entry.byteSize || 0);
    if (activeKeys.has(key)) {
      activeQueue.push({ key, entry });
      activeBytes += safeBytes;
    } else {
      unusedQueue.push({ key, entry });
      unusedBytes += safeBytes;
    }
  }

  // Sort oldest (smallest lastUsedAt) first for O(N log N) LRU eviction
  const byOldestLru = (
    a: { key: string; entry: T },
    b: { key: string; entry: T }
  ) => {
    if (a.entry.lastUsedAt !== b.entry.lastUsedAt) {
      return a.entry.lastUsedAt - b.entry.lastUsedAt;
    }
    return a.key.localeCompare(b.key);
  };
  unusedQueue.sort(byOldestLru);
  activeQueue.sort(byOldestLru);

  const evictedKeys: string[] = [];
  let freedBytes = 0;

  let unusedIdx = 0;
  while (
    unusedIdx < unusedQueue.length &&
    (unusedQueue.length - unusedIdx > maxUnusedEntries || unusedBytes > maxUnusedBytes)
  ) {
    const victim = unusedQueue[unusedIdx++];
    const b = Math.max(0, victim.entry.byteSize || 0);
    unusedBytes = Math.max(0, unusedBytes - b);
    freedBytes += b;
    evictedKeys.push(victim.key);
  }

  let activeIdx = 0;
  while (
    unusedQueue.length - unusedIdx + (activeQueue.length - activeIdx) > maxEntries ||
    unusedBytes + activeBytes > maxBytes
  ) {
    if (unusedIdx < unusedQueue.length) {
      const victim = unusedQueue[unusedIdx++];
      const b = Math.max(0, victim.entry.byteSize || 0);
      unusedBytes = Math.max(0, unusedBytes - b);
      freedBytes += b;
      evictedKeys.push(victim.key);
    } else if (activeIdx < activeQueue.length) {
      const victim = activeQueue[activeIdx++];
      const b = Math.max(0, victim.entry.byteSize || 0);
      activeBytes = Math.max(0, activeBytes - b);
      freedBytes += b;
      evictedKeys.push(victim.key);
    } else {
      break;
    }
  }

  if (evictedKeys.length === 0) {
    return {
      cache,
      evictedKeys: [],
      evictedCount: 0,
      freedBytes: 0,
      totalBytes: unusedBytes + activeBytes,
      entryCount: unusedQueue.length + activeQueue.length,
    };
  }

  const evictedSet = new Set(evictedKeys);
  const nextCache: Record<string, T> = {};
  for (const key of Object.keys(cache)) {
    if (!evictedSet.has(key)) {
      nextCache[key] = cache[key];
    }
  }

  return {
    cache: nextCache,
    evictedKeys,
    evictedCount: evictedKeys.length,
    freedBytes,
    totalBytes: unusedBytes + activeBytes,
    entryCount: unusedQueue.length - unusedIdx + (activeQueue.length - activeIdx),
  };
}

/**
 * Inserts or updates a cache entry and immediately enforces LRU bounds.
 */
export function upsertPiperCacheEntry<T extends PiperCacheEntryBase>(
  cache: Record<string, T>,
  key: string,
  entry: T,
  activeKeys: ReadonlySet<string>,
  options?: PiperCachePruneOptions
): PiperCachePruneResult<T> {
  const nextRaw: Record<string, T> = {
    ...cache,
    [key]: entry,
  };
  return prunePiperCacheLRU(nextRaw, activeKeys, options);
}

/**
 * Removes all cached audio entries generated by a deleted Piper ONNX model.
 */
export function purgePiperCacheByModelId<T extends PiperCacheEntryBase>(
  cache: Record<string, T>,
  modelId: string
): Record<string, T> {
  if (!modelId) return cache;
  const prefix = `piper|${modelId}|`;
  let removed = false;
  const next: Record<string, T> = {};
  for (const key of Object.keys(cache)) {
    if (key.startsWith(prefix)) {
      removed = true;
    } else {
      next[key] = cache[key];
    }
  }
  return removed ? next : cache;
}
