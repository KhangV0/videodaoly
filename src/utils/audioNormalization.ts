import type { VoiceLoudnessStats } from '../types/studio';

const MIN_ACTIVE_RMS = 1e-5;
const DEFAULT_TARGET_DB = -16;
const DEFAULT_PEAK_CEILING = 0.89125; // -1.0 dBFS safety ceiling
const MIN_GAIN = 0.25; // -12 dB
const MAX_GAIN = 10.0; // +20 dB

export function linearToDb(amp: number): number {
  if (!Number.isFinite(amp) || amp <= 1e-6) return -120;
  return 20 * Math.log10(amp);
}

export function dbToLinear(db: number): number {
  if (!Number.isFinite(db)) return 1;
  return Math.pow(10, db / 20);
}

export interface LoudnessAnalysis {
  dcOffsets: number[];
  activeRms: number;
  peak: number;
  targetGain: number;
  stats: VoiceLoudnessStats;
}

/**
 * Measures active-speech RMS across 25ms windows, ignoring silences & room floor,
 * so voice clips with varying silence durations still normalize to identical loudness.
 */
export function analyzeChannelsLoudness(
  channels: Float32Array[],
  sampleRate: number,
  targetDb = DEFAULT_TARGET_DB
): LoudnessAnalysis {
  if (channels.length === 0 || channels[0].length === 0) {
    return {
      dcOffsets: [],
      activeRms: 0,
      peak: 0,
      targetGain: 1,
      stats: { activeDb: -120, peakDb: -120, appliedGainDb: 0, isSilent: true },
    };
  }

  const numCh = channels.length;
  const len = channels[0].length;
  const dcOffsets: number[] = new Array(numCh).fill(0);

  for (let ch = 0; ch < numCh; ch++) {
    const data = channels[ch];
    let sum = 0;
    for (let i = 0; i < data.length; i++) sum += data[i];
    dcOffsets[ch] = sum / Math.max(1, data.length);
  }

  const safeSr = Math.max(8000, Math.round(sampleRate || 44100));
  const frameLen = Math.max(64, Math.round(safeSr * 0.025)); // 25ms frame
  const numFrames = Math.max(1, Math.ceil(len / frameLen));
  const frameRms = new Float32Array(numFrames);

  let maxFrameRms = 0;
  let peak = 0;

  for (let f = 0; f < numFrames; f++) {
    const start = f * frameLen;
    const end = Math.min(len, start + frameLen);
    let sqSum = 0;
    let count = 0;
    for (let i = start; i < end; i++) {
      let mono = 0;
      for (let ch = 0; ch < numCh; ch++) {
        mono += channels[ch][i] - dcOffsets[ch];
      }
      mono /= numCh;
      const absMono = Math.abs(mono);
      if (absMono > peak) peak = absMono;
      sqSum += mono * mono;
      count++;
    }
    const rms = Math.sqrt(sqSum / Math.max(1, count));
    frameRms[f] = rms;
    if (rms > maxFrameRms) maxFrameRms = rms;
  }

  // Also check per-channel peak after DC removal
  for (let ch = 0; ch < numCh; ch++) {
    const data = channels[ch];
    const dc = dcOffsets[ch];
    for (let i = 0; i < data.length; i++) {
      const a = Math.abs(data[i] - dc);
      if (a > peak) peak = a;
    }
  }

  if (maxFrameRms < MIN_ACTIVE_RMS) {
    return {
      dcOffsets,
      activeRms: 0,
      peak,
      targetGain: 1,
      stats: {
        activeDb: -120,
        peakDb: linearToDb(peak),
        appliedGainDb: 0,
        isSilent: true,
      },
    };
  }

  // Active speech gate: frames within ~18 dB of max speech frame
  const gate = Math.max(0.0015, maxFrameRms * 0.12);
  let activeSqSum = 0;
  let activeCount = 0;
  for (let f = 0; f < numFrames; f++) {
    if (frameRms[f] >= gate) {
      activeSqSum += frameRms[f] * frameRms[f];
      activeCount++;
    }
  }
  const activeRms =
    activeCount > 0 ? Math.sqrt(activeSqSum / activeCount) : maxFrameRms;

  const targetRms = dbToLinear(targetDb);
  const rawGain = activeRms > MIN_ACTIVE_RMS ? targetRms / activeRms : 1;
  const targetGain = Math.max(MIN_GAIN, Math.min(MAX_GAIN, rawGain));

  return {
    dcOffsets,
    activeRms,
    peak,
    targetGain,
    stats: {
      activeDb: Number(linearToDb(activeRms).toFixed(1)),
      peakDb: Number(linearToDb(peak).toFixed(1)),
      appliedGainDb: Number(linearToDb(targetGain).toFixed(1)),
      isSilent: false,
    },
  };
}

/**
 * Normalizes multi-channel PCM samples to uniform active speech loudness with
 * transparent soft-knee peak limiting so quiet voices never clip when boosted.
 */
export function normalizePcmChannels(
  channels: Float32Array[],
  sampleRate: number,
  options: { targetDb?: number; peakCeiling?: number } = {}
): { channels: Float32Array[]; stats: VoiceLoudnessStats } {
  const targetDb = options.targetDb ?? DEFAULT_TARGET_DB;
  const peakCeiling = Math.max(0.5, Math.min(0.99, options.peakCeiling ?? DEFAULT_PEAK_CEILING));
  const knee = peakCeiling * 0.8;
  const headroom = peakCeiling - knee;

  const analysis = analyzeChannelsLoudness(channels, sampleRate, targetDb);
  const outChannels: Float32Array[] = [];

  if (analysis.stats.isSilent) {
    for (const ch of channels) {
      outChannels.push(new Float32Array(ch));
    }
    return { channels: outChannels, stats: analysis.stats };
  }

  const gain = analysis.targetGain;

  for (let c = 0; c < channels.length; c++) {
    const src = channels[c];
    const dc = analysis.dcOffsets[c] ?? 0;
    const dst = new Float32Array(src.length);

    for (let i = 0; i < src.length; i++) {
      const scaled = (src[i] - dc) * gain;
      const absX = Math.abs(scaled);
      if (absX <= knee || headroom <= 1e-6) {
        dst[i] = Math.max(-peakCeiling, Math.min(peakCeiling, scaled));
      } else {
        const excess = (absX - knee) / headroom;
        const shaped = knee + headroom * Math.tanh(excess);
        dst[i] = scaled < 0 ? -shaped : shaped;
      }
    }

    outChannels.push(dst);
  }

  return {
    channels: outChannels,
    stats: analysis.stats,
  };
}

export interface FolderLoudnessSummary {
  count: number;
  minDb: number;
  maxDb: number;
  spreadDb: number;
}

export function summarizeVoiceBankLoudness(
  statsList: VoiceLoudnessStats[]
): FolderLoudnessSummary {
  const active = statsList.filter((s) => !s.isSilent && Number.isFinite(s.activeDb));
  if (active.length === 0) {
    return { count: 0, minDb: -120, maxDb: -120, spreadDb: 0 };
  }
  let minDb = Infinity;
  let maxDb = -Infinity;
  for (const s of active) {
    if (s.activeDb < minDb) minDb = s.activeDb;
    if (s.activeDb > maxDb) maxDb = s.activeDb;
  }
  return {
    count: active.length,
    minDb: Number(minDb.toFixed(1)),
    maxDb: Number(maxDb.toFixed(1)),
    spreadDb: Number(Math.max(0, maxDb - minDb).toFixed(1)),
  };
}
