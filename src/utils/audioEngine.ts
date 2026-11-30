import type { AmbientSoundKey, IntroSfxKey, TrendingMusicItem, VoiceLoudnessStats } from '../types/studio';
import { normalizePcmChannels } from './audioNormalization';

export interface DecodedAudioInfo {
  buffer: AudioBuffer;
  duration: number;
  rmsEnvelope: Float32Array;
  envelopeHz: number;
}

let sharedAudioCtx: AudioContext | null = null;

export function getAudioContext(): AudioContext {
  if (!sharedAudioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

/**
 * Decodes an audio Blob offline and computes a 20Hz RMS energy envelope
 * used to detect natural sentence pauses in single-file voiceovers.
 */
export async function decodeAudioAndEnvelope(blob: Blob): Promise<DecodedAudioInfo> {
  const arrBuf = await blob.arrayBuffer();
  let buffer: AudioBuffer;
  try {
    const ctx = getAudioContext();
    buffer = await ctx.decodeAudioData(arrBuf.slice(0));
  } catch {
    const offline = new OfflineAudioContext(2, 44100, 44100);
    buffer = await offline.decodeAudioData(arrBuf.slice(0));
  }
  const envelopeHz = 20;
  const channel = buffer.getChannelData(0);
  const step = Math.max(1, Math.floor(buffer.sampleRate / envelopeHz));
  const totalBins = Math.max(1, Math.ceil(channel.length / step));
  const rmsEnvelope = new Float32Array(totalBins);

  for (let b = 0; b < totalBins; b++) {
    const start = b * step;
    const end = Math.min(channel.length, start + step);
    let sumSq = 0;
    for (let i = start; i < end; i++) {
      const v = channel[i];
      sumSq += v * v;
    }
    rmsEnvelope[b] = Math.sqrt(sumSq / Math.max(1, end - start));
  }

  return {
    buffer,
    duration: buffer.duration,
    rmsEnvelope,
    envelopeHz,
  };
}

/**
 * Creates a loudness-normalized copy of an AudioBuffer using active-speech RMS equalization
 * and a soft-knee peak ceiling so multi-clip and recorded voiceovers play at consistent levels.
 */
export function normalizeAudioBuffer(
  buffer: AudioBuffer,
  targetDb = -16
): { buffer: AudioBuffer; stats: VoiceLoudnessStats } {
  const rawChannels: Float32Array[] = [];
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    rawChannels.push(buffer.getChannelData(ch));
  }
  const { channels, stats } = normalizePcmChannels(rawChannels, buffer.sampleRate, {
    targetDb,
  });

  const ctx = getAudioContext();
  const out = ctx.createBuffer(buffer.numberOfChannels, buffer.length, buffer.sampleRate);
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    out.getChannelData(ch).set(channels[ch]);
  }
  return { buffer: out, stats };
}

/**
 * Encodes an AudioBuffer into a standard 16-bit PCM WAV Blob completely offline.
 */
export function audioBufferToWavBlob(buffer: AudioBuffer): Blob {
  const numChannels = Math.min(2, buffer.numberOfChannels);
  const sampleRate = buffer.sampleRate;
  const length = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = length * blockAlign;
  const ab = new ArrayBuffer(44 + dataSize);
  const view = new DataView(ab);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([ab], { type: 'audio/wav' });
}

/**
 * Synthesizes Intro Hook SFX completely offline matching the studio's presets:
 * - singing-bowl-528: 528Hz + 1056Hz harmonic singing bowl (2.2s)
 * - bass-impact: 95Hz -> 45Hz cinematic sub-bass drop (1.2s)
 */
export async function synthesizeIntroSfxBuffer(
  sfx: IntroSfxKey
): Promise<AudioBuffer | null> {
  if (sfx === 'none') return null;
  const sampleRate = 44100;
  const duration = sfx === 'singing-bowl-528' ? 2.2 : 1.2;
  const offline = new OfflineAudioContext(2, Math.round(sampleRate * duration), sampleRate);
  const buf = offline.createBuffer(2, Math.round(sampleRate * duration), sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      const attack = Math.min(1, t / 0.015);
      if (sfx === 'singing-bowl-528') {
        const env = Math.exp(-1.8 * t) * attack;
        data[i] =
          0.18 *
          (Math.sin(2 * Math.PI * 528 * t) + 0.4 * Math.sin(2 * Math.PI * 1056 * t)) *
          env;
      } else {
        const env = Math.exp(-3.2 * t) * attack;
        data[i] = 0.38 * Math.sin(2 * Math.PI * (95 - 50 * t) * t) * env;
      }
    }
  }

  return buf;
}

/**
 * Synthesizes a seamless 6-second stereo ambient texture offline (rain, vinyl crackle, or ocean surf)
 * for royalty-free looping in both live preview and offline video export.
 */
export async function synthesizeAmbientSoundBuffer(
  ambient: AmbientSoundKey
): Promise<AudioBuffer | null> {
  if (ambient === 'none') return null;
  const sampleRate = 44100;
  const duration = 6.0;
  const totalSamples = Math.round(sampleRate * duration);
  const offline = new OfflineAudioContext(2, totalSamples, sampleRate);
  const noiseBuf = offline.createBuffer(2, totalSamples, sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = noiseBuf.getChannelData(ch);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let seed = (ch + 1) * 1337 + ambient.length * 97;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return (seed / 0xffffffff) * 2 - 1;
    };

    for (let i = 0; i < totalSamples; i++) {
      const t = i / sampleRate;
      const white = nextRand();
      // Pink-ish noise smoothing
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      const pink = (b0 + b1 + b2 + white * 0.04) * 1.4;

      if (ambient === 'rain') {
        const droplet = nextRand() > 0.9988 ? nextRand() * 0.45 : 0;
        data[i] = Math.max(-0.9, Math.min(0.9, pink * 0.45 + droplet));
      } else if (ambient === 'vinyl') {
        const crackle = nextRand() > 0.9992 ? (nextRand() > 0 ? 0.55 : -0.55) : 0;
        const hum = 0.015 * Math.sin(2 * Math.PI * 58 * t);
        data[i] = Math.max(-0.9, Math.min(0.9, pink * 0.16 + crackle + hum));
      } else {
        // Ocean surf: 2 slow rolling wave cycles inside the 6-second loop
        const waveEnv = 0.35 + 0.65 * Math.pow(0.5 - 0.5 * Math.cos((2 * Math.PI * 2 * t) / duration), 1.4);
        data[i] = Math.max(-0.9, Math.min(0.9, pink * 0.55 * waveEnv));
      }
    }

    // Crossfade first/last 40ms for seamless loop wrap
    const fadeSamples = Math.round(sampleRate * 0.04);
    for (let k = 0; k < fadeSamples; k++) {
      const a = k / fadeSamples;
      const tailIdx = totalSamples - fadeSamples + k;
      const blended = data[k] * a + data[tailIdx] * (1 - a);
      data[k] = blended;
      data[tailIdx] = blended;
    }
  }

  const src = offline.createBufferSource();
  src.buffer = noiseBuf;
  const filter = offline.createBiquadFilter();
  if (ambient === 'rain') {
    filter.type = 'bandpass';
    filter.frequency.value = 1150;
    filter.Q.value = 0.55;
  } else if (ambient === 'vinyl') {
    filter.type = 'lowpass';
    filter.frequency.value = 2400;
  } else {
    filter.type = 'lowpass';
    filter.frequency.value = 720;
  }
  const gain = offline.createGain();
  gain.gain.value = ambient === 'vinyl' ? 0.65 : 0.75;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(offline.destination);
  src.start(0);

  return offline.startRendering();
}

/**
 * Synthesizes warm, reflective ambient background music offline via OfflineAudioContext.
 */
export async function synthesizeAmbientBgm(
  preset: 'piano-pad' | 'warm-rain'
): Promise<{ blob: Blob; duration: number }> {
  const duration = 16.0;
  const sampleRate = 44100;
  const offline = new OfflineAudioContext(2, sampleRate * duration, sampleRate);

  const master = offline.createGain();
  master.gain.value = 0.45;
  master.connect(offline.destination);

  const chords =
    preset === 'piano-pad'
      ? [
          [220.0, 261.63, 329.63, 493.88],
          [174.61, 220.0, 261.63, 329.63],
          [130.81, 261.63, 329.63, 392.0],
          [164.81, 246.94, 293.66, 392.0],
        ]
      : [
          [196.0, 246.94, 293.66, 369.99],
          [146.83, 220.0, 261.63, 329.63],
          [164.81, 246.94, 329.63, 392.0],
          [130.81, 196.0, 246.94, 329.63],
        ];

  const chordLen = duration / chords.length;

  chords.forEach((freqs, cIdx) => {
    const startT = cIdx * chordLen;
    freqs.forEach((freq, fIdx) => {
      const osc = offline.createOscillator();
      const filter = offline.createBiquadFilter();
      const g = offline.createGain();

      osc.type = fIdx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, startT);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(preset === 'piano-pad' ? 680 : 520, startT);

      g.gain.setValueAtTime(0.0001, startT);
      g.gain.linearRampToValueAtTime(0.14 / freqs.length, startT + 0.65);
      g.gain.setValueAtTime(0.12 / freqs.length, startT + chordLen - 0.8);
      g.gain.exponentialRampToValueAtTime(0.0001, startT + chordLen);

      osc.connect(filter);
      filter.connect(g);
      g.connect(master);

      osc.start(startT);
      osc.stop(startT + chordLen + 0.05);
    });

    freqs.slice(1).forEach((freq, nIdx) => {
      const noteStart = startT + nIdx * 0.95;
      if (noteStart >= duration - 0.5) return;
      const osc = offline.createOscillator();
      const g = offline.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 2, noteStart);

      g.gain.setValueAtTime(0.0001, noteStart);
      g.gain.linearRampToValueAtTime(0.06, noteStart + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, noteStart + 2.4);

      osc.connect(g);
      g.connect(master);
      osc.start(noteStart);
      osc.stop(noteStart + 2.5);
    });
  });

  if (preset === 'warm-rain') {
    const noiseBuf = offline.createBuffer(1, sampleRate * duration, sampleRate);
    const data = noiseBuf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 0.45;
    }
    const noiseSrc = offline.createBufferSource();
    noiseSrc.buffer = noiseBuf;
    const bp = offline.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1100;
    bp.Q.value = 0.7;
    const ng = offline.createGain();
    ng.gain.value = 0.09;
    noiseSrc.connect(bp);
    bp.connect(ng);
    ng.connect(master);
    noiseSrc.start(0);
  }

  const rendered = await offline.startRendering();
  // Normalize ambient BGM peak to ~-2.8 dBFS (0.72) so settings.bgmVolume (e.g. 18%) stays clearly audible
  let peak = 0;
  for (let ch = 0; ch < rendered.numberOfChannels; ch++) {
    const data = rendered.getChannelData(ch);
    for (let i = 0; i < data.length; i++) {
      const a = Math.abs(data[i]);
      if (a > peak) peak = a;
    }
  }
  if (peak > 0.0001) {
    const scale = 0.72 / peak;
    for (let ch = 0; ch < rendered.numberOfChannels; ch++) {
      const data = rendered.getChannelData(ch);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.max(-0.98, Math.min(0.98, data[i] * scale));
      }
    }
  }
  return {
    blob: audioBufferToWavBlob(rendered),
    duration: rendered.duration,
  };
}

/**
 * Generates a JPEG thumbnail Data URL from a local video Object URL.
 */
export async function generateVideoThumbnailUrl(videoUrl: string): Promise<string | undefined> {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.crossOrigin = 'anonymous';
    let done = false;

    const finish = (url?: string) => {
      if (done) return;
      done = true;
      video.src = '';
      resolve(url);
    };

    const timer = window.setTimeout(() => finish(undefined), 3500);

    video.onloadeddata = () => {
      try {
        video.currentTime = Math.min(0.25, video.duration / 4 || 0);
      } catch {
        // ignore seek error
      }
    };

    video.onseeked = () => {
      window.clearTimeout(timer);
      try {
        const c = document.createElement('canvas');
        c.width = 160;
        c.height = Math.max(90, Math.round((video.videoHeight / Math.max(1, video.videoWidth)) * 160));
        const ctx = c.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, c.width, c.height);
          finish(c.toDataURL('image/jpeg', 0.8));
          return;
        }
      } catch {
        // ignore
      }
      finish(undefined);
    };

    video.onerror = () => {
      window.clearTimeout(timer);
      finish(undefined);
    };

    video.src = videoUrl;
  });
}

/**
 * Fetches music suggestions when online via Apple Music Search API or live Apple Music Top Charts RSS (`rss:vn`).
 * Gracefully returns `{ online: false, items: [] }` when offline or blocked.
 */
export async function fetchTrendingMusicOnline(
  query: string,
  limit = 15
): Promise<{ online: boolean; items: TrendingMusicItem[] }> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { online: false, items: [] };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 6000);

  try {
    if (query.startsWith('rss:')) {
      const country = query.slice(4).trim() || 'vn';
      const rssUrl = `https://itunes.apple.com/${encodeURIComponent(
        country
      )}/rss/topsongs/limit=${limit}/json`;
      const res = await fetch(rssUrl, { signal: controller.signal });
      window.clearTimeout(timeoutId);
      if (!res.ok) return { online: false, items: [] };

      const data = (await res.json()) as {
        feed?: {
          entry?: Array<{
            id?: { attributes?: { 'im:id'?: string } };
            'im:name'?: { label?: string };
            'im:artist'?: { label?: string };
            link?: Array<{
              'im:duration'?: { label?: string };
              attributes?: { rel?: string; href?: string; type?: string };
            }>;
          }>;
        };
      };

      const rawEntries = data.feed?.entry;
      const entries = Array.isArray(rawEntries) ? rawEntries : rawEntries ? [rawEntries] : [];
      const items: TrendingMusicItem[] = [];

      entries.forEach((entry, idx) => {
        const links = Array.isArray(entry.link) ? entry.link : entry.link ? [entry.link] : [];
        const altLink = links.find((l) => l.attributes?.rel === 'alternate')?.attributes?.href;
        const encLink = links.find((l) => l.attributes?.rel === 'enclosure');
        const previewUrl = encLink?.attributes?.href;
        const ms = Number(encLink?.['im:duration']?.label ?? 0);
        const totalSec = Math.floor(ms / 1000);
        const mm = Math.floor(totalSec / 60);
        const ss = totalSec % 60;

        if (!altLink) return;
        items.push({
          id: entry.id?.attributes?.['im:id'] || `rss-${country}-${idx}`,
          title: entry['im:name']?.label || 'Top Trending Track',
          channel: entry['im:artist']?.label || 'Artist',
          views: `BXH #${idx + 1} Live`,
          duration:
            ms > 0 ? `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}` : '',
          url: altLink,
          previewUrl,
          source: 'Apple Music Top Charts',
        });
      });

      return { online: true, items: items.slice(0, limit) };
    }

    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(
      query
    )}&country=vn&media=music&limit=${limit}`;
    const res = await fetch(url, { signal: controller.signal });
    window.clearTimeout(timeoutId);
    if (!res.ok) {
      return { online: false, items: [] };
    }
    const payload = (await res.json()) as {
      results?: Array<{
        trackId?: number;
        trackName?: string;
        artistName?: string;
        trackTimeMillis?: number;
        trackViewUrl?: string;
        collectionViewUrl?: string;
        previewUrl?: string;
      }>;
    };

    const items: TrendingMusicItem[] = [];
    for (const r of payload.results ?? []) {
      const link = r.trackViewUrl || r.collectionViewUrl;
      if (!link) continue;
      const ms = r.trackTimeMillis ?? 0;
      const totalSec = Math.floor(ms / 1000);
      const mm = Math.floor(totalSec / 60);
      const ss = totalSec % 60;
      items.push({
        id: String(r.trackId ?? `${r.trackName}-${items.length}`),
        title: r.trackName || 'Nhạc nền không lời',
        channel: r.artistName || 'Artist',
        views: 'Apple Music',
        duration:
          ms > 0 ? `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}` : '',
        url: link,
        previewUrl: r.previewUrl,
        source: 'Apple Music Search',
      });
    }

    return { online: true, items: items.slice(0, limit) };
  } catch {
    window.clearTimeout(timeoutId);
    return { online: false, items: [] };
  }
}

export interface TtsVoiceOption {
  voiceURI: string;
  name: string;
  lang: string;
}

export function getAvailableTtsVoices(): TtsVoiceOption[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const all = window.speechSynthesis.getVoices();
  const sorted = [...all].sort((a, b) => {
    const aVi = a.lang.toLowerCase().startsWith('vi') ? 0 : 1;
    const bVi = b.lang.toLowerCase().startsWith('vi') ? 0 : 1;
    if (aVi !== bVi) return aVi - bVi;
    return a.name.localeCompare(b.name);
  });
  return sorted.map((v) => ({
    voiceURI: v.voiceURI,
    name: v.name,
    lang: v.lang,
  }));
}

export interface TtsSpeakCallbacks {
  onStart?: () => void;
  onBoundary?: (charIndex: number, charLength?: number) => void;
  onEnd?: () => void;
  onError?: () => void;
}

export function speakTextWithTts(
  text: string,
  options: { voiceURI?: string; rate?: number; pitch?: number } = {},
  callbacksOrOnEnd?: (() => void) | TtsSpeakCallbacks
): SpeechSynthesisUtterance | null {
  const callbacks: TtsSpeakCallbacks =
    typeof callbacksOrOnEnd === 'function'
      ? { onEnd: callbacksOrOnEnd }
      : callbacksOrOnEnd ?? {};

  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) {
    if (callbacks.onError) {
      callbacks.onError();
    } else {
      callbacks.onEnd?.();
    }
    return null;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  const hasVietnameseChars =
    /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i.test(
      text
    );
  const inferredLang = hasVietnameseChars ? 'vi' : 'en';
  if (options.voiceURI) {
    const found = voices.find((v) => v.voiceURI === options.voiceURI);
    if (found) utter.voice = found;
  } else {
    const matched = voices.find((v) =>
      v.lang.toLowerCase().startsWith(inferredLang)
    );
    if (matched) utter.voice = matched;
  }
  utter.lang = utter.voice?.lang || (inferredLang === 'en' ? 'en-US' : 'vi-VN');
  utter.rate = options.rate ?? 0.94;
  utter.pitch = options.pitch ?? 0.95;
  utter.onstart = () => callbacks.onStart?.();
  utter.onboundary = (ev) => {
    if (typeof ev.charIndex === 'number') {
      callbacks.onBoundary?.(ev.charIndex, ev.charLength);
    }
  };
  utter.onend = () => callbacks.onEnd?.();
  utter.onerror = () => {
    if (callbacks.onError) {
      callbacks.onError();
    } else {
      callbacks.onEnd?.();
    }
  };
  window.speechSynthesis.speak(utter);
  return utter;
}

export function stopTtsSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
