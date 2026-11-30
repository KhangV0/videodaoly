import * as Mp4Muxer from 'mp4-muxer';
import * as WebMMuxer from 'webm-muxer';
import {
  type SceneItem,
  type ViralSettings,
  type VoiceMode,
} from '../types/studio';
import { renderVideoFrame, type MediaElement } from './canvasRenderer';
import { clampBgmStartOffset, resolveExportDimensions } from './sceneEngine';
import { ensureStudioFontsLoaded } from './studioFonts';

export interface ExportVideoOptions {
  scenes: SceneItem[];
  mediaCache: Map<string, MediaElement>;
  settings: ViralSettings;
  voiceMode: VoiceMode;
  audioBufferMap: Map<string, AudioBuffer>;
  singleAudioBuffer: AudioBuffer | null;
  bgmBuffer: AudioBuffer | null;
  introSfxBuffer: AudioBuffer | null;
  ambientBuffer?: AudioBuffer | null;
  hookTextOverride?: string;
  seriesBadge?: string;
  ctaText?: string;
  ctaDuration?: number;
  onProgress: (progress: number, label: string) => void;
  abortSignal: AbortSignal;
}

export interface ExportResult {
  blob: Blob;
  extension: string;
  mimeType: string;
}

export interface ExportFrameSchedule {
  totalFrames: number;
  fps: number;
  frameDurationUs: number;
  keyFrameEvery: number;
}

export function computeExportFrameSchedule(
  totalDurationSec: number,
  fps = 30,
  keyFrameIntervalSec = 1
): ExportFrameSchedule {
  const safeFps = Math.max(1, Math.round(fps));
  const safeDur = Math.max(0.1, totalDurationSec);
  const totalFrames = Math.max(1, Math.ceil(safeDur * safeFps));
  const frameDurationUs = Math.round(1_000_000 / safeFps);
  const keyFrameEvery = Math.max(1, Math.round(safeFps * keyFrameIntervalSec));
  return {
    totalFrames,
    fps: safeFps,
    frameDurationUs,
    keyFrameEvery,
  };
}

export function buildPlanarAudioChunk(
  channels: Float32Array[],
  sampleOffset: number,
  frameCount: number
): Float32Array<ArrayBuffer> {
  const numChannels = Math.max(1, channels.length);
  const out = new Float32Array(new ArrayBuffer(numChannels * frameCount * 4));
  for (let ch = 0; ch < numChannels; ch++) {
    const src = channels[ch];
    const destOffset = ch * frameCount;
    const avail = Math.max(0, Math.min(frameCount, src.length - sampleOffset));
    if (avail > 0) {
      out.set(src.subarray(sampleOffset, sampleOffset + avail), destOffset);
    }
  }
  return out;
}

export function pickMediaRecorderFallbackMimeType(
  isTypeSupported?: (mime: string) => boolean
): { mimeType: string; extension: string } {
  const checker =
    isTypeSupported ??
    ((m: string) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m));
  // Never pick bare 'video/mp4' on MediaRecorder because Chromium writes Opus-in-fMP4
  // with single-fragment seeking issues and silent/incompatible audio in desktop players.
  const candidates = [
    { mimeType: 'video/webm;codecs=vp9,opus', extension: 'webm' },
    { mimeType: 'video/webm;codecs=vp8,opus', extension: 'webm' },
    { mimeType: 'video/webm', extension: 'webm' },
  ];
  for (const c of candidates) {
    if (checker(c.mimeType)) return c;
  }
  return { mimeType: 'video/webm', extension: 'webm' };
}

/**
 * Mixes all Voice + Intro Hook SFX + Looped BGM deterministically offline via OfflineAudioContext
 * into a 48kHz stereo AudioBuffer so audio tracks are sample-accurate and never drop samples.
 */
async function renderMixedAudioBuffer(options: {
  totalDuration: number;
  scenes: SceneItem[];
  settings: ViralSettings;
  voiceMode: VoiceMode;
  audioBufferMap: Map<string, AudioBuffer>;
  singleAudioBuffer: AudioBuffer | null;
  bgmBuffer: AudioBuffer | null;
  introSfxBuffer: AudioBuffer | null;
  ambientBuffer?: AudioBuffer | null;
}): Promise<AudioBuffer> {
  const {
    totalDuration,
    scenes,
    settings,
    voiceMode,
    audioBufferMap,
    singleAudioBuffer,
    bgmBuffer,
    introSfxBuffer,
    ambientBuffer,
  } = options;

  const sampleRate = 48000;
  const totalSamples = Math.max(sampleRate / 10, Math.ceil(totalDuration * sampleRate));
  const offline = new OfflineAudioContext(2, totalSamples, sampleRate);

  const master = offline.createGain();
  master.gain.value = 1.0;
  master.connect(offline.destination);

  // 1. Voice track(s)
  if (voiceMode === 'single-audio' && singleAudioBuffer) {
    const firstOffset = Math.max(0, scenes[0]?.audioStartOffset ?? 0);
    if (firstOffset < singleAudioBuffer.duration) {
      const src = offline.createBufferSource();
      src.buffer = singleAudioBuffer;
      const g = offline.createGain();
      g.gain.value = 1.0;
      src.connect(g);
      g.connect(master);
      const playDur = Math.max(
        0.05,
        Math.min(singleAudioBuffer.duration - firstOffset, totalDuration)
      );
      src.start(0, firstOffset, playDur);
    }
  } else if (voiceMode === 'multi-audio' || voiceMode === 'piper-onnx') {
    for (const sc of scenes) {
      if (!sc.audioId) continue;
      const buf = audioBufferMap.get(sc.audioId);
      if (!buf) continue;
      const src = offline.createBufferSource();
      src.buffer = buf;
      const g = offline.createGain();
      g.gain.value = 1.0;
      src.connect(g);
      g.connect(master);
      const dur = Math.min(buf.duration, Math.max(0.05, sc.audioDuration));
      src.start(Math.max(0, sc.startTime), 0, dur);
    }
  }

  // 2. Intro Hook SFX at 0.0s
  if (introSfxBuffer) {
    const sfxSrc = offline.createBufferSource();
    sfxSrc.buffer = introSfxBuffer;
    sfxSrc.connect(master);
    sfxSrc.start(0, 0, Math.min(introSfxBuffer.duration, totalDuration));
  }

  // 3. Fixed-volume BGM looped across totalDuration from user-selected chorus/start offset
  if (bgmBuffer && settings.bgmVolume > 0) {
    const bgmOffset = clampBgmStartOffset(settings.bgmStartOffset, bgmBuffer.duration);
    const bgmSrc = offline.createBufferSource();
    bgmSrc.buffer = bgmBuffer;
    bgmSrc.loop = true;
    const bgmGain = offline.createGain();
    bgmGain.gain.setValueAtTime(settings.bgmVolume, 0);
    if (!settings.infiniteLoopEnabled && totalDuration > 1.8) {
      bgmGain.gain.setValueAtTime(settings.bgmVolume, totalDuration - 1.2);
      bgmGain.gain.linearRampToValueAtTime(0.001, totalDuration);
    }
    bgmSrc.connect(bgmGain);
    bgmGain.connect(master);
    bgmSrc.start(0, bgmOffset, totalDuration);
  }

  // 4. Optional Procedural Ambient Texture (Rain / Vinyl / Ocean)
  if (settings.ambientSoundEnabled && ambientBuffer && settings.ambientSoundVolume > 0) {
    const ambSrc = offline.createBufferSource();
    ambSrc.buffer = ambientBuffer;
    ambSrc.loop = true;
    const ambGain = offline.createGain();
    ambGain.gain.setValueAtTime(settings.ambientSoundVolume, 0);
    if (!settings.infiniteLoopEnabled && totalDuration > 1.8) {
      ambGain.gain.setValueAtTime(settings.ambientSoundVolume, totalDuration - 1.2);
      ambGain.gain.linearRampToValueAtTime(0.001, totalDuration);
    }
    ambSrc.connect(ambGain);
    ambGain.connect(master);
    ambSrc.start(0, 0, totalDuration);
  }

  return offline.startRendering();
}

interface WebCodecsExportProfile {
  container: 'mp4' | 'webm';
  videoCodec: string;
  webmVideoCodec?: 'V_VP9' | 'V_VP8';
  audioCodec: string;
  extension: 'mp4' | 'webm';
  mimeType: string;
}

async function pickWebCodecsProfile(
  width: number,
  height: number,
  fps: number,
  videoBitrate: number
): Promise<WebCodecsExportProfile | null> {
  if (
    typeof VideoEncoder === 'undefined' ||
    typeof AudioEncoder === 'undefined' ||
    typeof VideoFrame === 'undefined' ||
    typeof AudioData === 'undefined'
  ) {
    return null;
  }

  const audioBitrate = 192_000;

  // Priority 1: Standard seekable MP4 (H.264 + AAC) — universal across Windows/Mac/iOS/Android/CapCut
  try {
    const aacSupport = await AudioEncoder.isConfigSupported({
      codec: 'mp4a.40.2',
      numberOfChannels: 2,
      sampleRate: 48000,
      bitrate: audioBitrate,
    });
    if (aacSupport.supported) {
      const h264Candidates = ['avc1.64002a', 'avc1.4d002a', 'avc1.42001f', 'avc1.42E01E'];
      for (const avcCodec of h264Candidates) {
        const vidSupport = await VideoEncoder.isConfigSupported({
          codec: avcCodec,
          width,
          height,
          bitrate: videoBitrate,
          framerate: fps,
        });
        if (vidSupport.supported) {
          return {
            container: 'mp4',
            videoCodec: avcCodec,
            audioCodec: 'mp4a.40.2',
            extension: 'mp4',
            mimeType: 'video/mp4',
          };
        }
      }
    }
  } catch {
    // Fall through to WebM WebCodecs check
  }

  // Priority 2: Fully seekable WebM (VP9/VP8 + Opus with EBML Duration & Cues index)
  try {
    const opusSupport = await AudioEncoder.isConfigSupported({
      codec: 'opus',
      numberOfChannels: 2,
      sampleRate: 48000,
      bitrate: audioBitrate,
    });
    if (opusSupport.supported) {
      const webmCandidates: Array<{ codec: string; muxCodec: 'V_VP9' | 'V_VP8' }> = [
        { codec: 'vp8', muxCodec: 'V_VP8' },
        { codec: 'vp09.00.10.08', muxCodec: 'V_VP9' },
      ];
      for (const vc of webmCandidates) {
        const vidSupport = await VideoEncoder.isConfigSupported({
          codec: vc.codec,
          width,
          height,
          bitrate: videoBitrate,
          framerate: fps,
        });
        if (vidSupport.supported) {
          return {
            container: 'webm',
            videoCodec: vc.codec,
            webmVideoCodec: vc.muxCodec,
            audioCodec: 'opus',
            extension: 'webm',
            mimeType: 'video/webm',
          };
        }
      }
    }
  } catch {
    // Fall through to MediaRecorder fallback
  }

  return null;
}

async function seekHtmlVideoForFrame(
  video: HTMLVideoElement,
  targetTime: number
): Promise<void> {
  if (!Number.isFinite(video.duration) || video.duration <= 0) return;
  const wrapped = Math.max(0, targetTime % video.duration);
  if (Math.abs(video.currentTime - wrapped) <= 0.025) return;

  await new Promise<void>((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      video.removeEventListener('seeked', finish);
      resolve();
    };
    const timer = window.setTimeout(finish, 90);
    video.addEventListener(
      'seeked',
      () => {
        window.clearTimeout(timer);
        finish();
      },
      { once: true }
    );
    try {
      video.currentTime = wrapped;
    } catch {
      window.clearTimeout(timer);
      finish();
    }
  });
}

async function exportWithWebCodecs(options: {
  profile: WebCodecsExportProfile;
  ctx: CanvasRenderingContext2D;
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  videoBitrate: number;
  totalDuration: number;
  scenes: SceneItem[];
  mediaCache: Map<string, MediaElement>;
  settings: ViralSettings;
  mixedAudio: AudioBuffer;
  renderOpts: {
    hookTextOverride?: string;
    seriesBadge?: string;
    ctaText?: string;
    ctaDuration?: number;
    antiShadowbanSeed: number;
  };
  onProgress: (progress: number, label: string) => void;
  abortSignal: AbortSignal;
}): Promise<ExportResult> {
  const {
    profile,
    ctx,
    canvas,
    width,
    height,
    videoBitrate,
    totalDuration,
    scenes,
    mediaCache,
    settings,
    mixedAudio,
    renderOpts,
    onProgress,
    abortSignal,
  } = options;

  const schedule = computeExportFrameSchedule(totalDuration, 30, 1);
  let encoderError: Error | null = null;

  const mp4Target = profile.container === 'mp4' ? new Mp4Muxer.ArrayBufferTarget() : null;
  const webmTarget = profile.container === 'webm' ? new WebMMuxer.ArrayBufferTarget() : null;

  const mp4Muxer = mp4Target
    ? new Mp4Muxer.Muxer({
        target: mp4Target,
        video: {
          codec: 'avc',
          width,
          height,
          frameRate: schedule.fps,
        },
        audio: {
          codec: 'aac',
          numberOfChannels: 2,
          sampleRate: 48000,
        },
        fastStart: 'in-memory',
        firstTimestampBehavior: 'offset',
      })
    : null;

  const webmMuxer = webmTarget
    ? new WebMMuxer.Muxer({
        target: webmTarget,
        video: {
          codec: profile.webmVideoCodec ?? 'V_VP9',
          width,
          height,
          frameRate: schedule.fps,
        },
        audio: {
          codec: 'A_OPUS',
          numberOfChannels: 2,
          sampleRate: 48000,
        },
        streaming: false,
        firstTimestampBehavior: 'offset',
      })
    : null;

  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => {
      if (mp4Muxer) mp4Muxer.addVideoChunk(chunk, meta);
      if (webmMuxer) webmMuxer.addVideoChunk(chunk, meta);
    },
    error: (err) => {
      encoderError = err instanceof Error ? err : new Error(String(err));
    },
  });

  const audioEncoder = new AudioEncoder({
    output: (chunk, meta) => {
      if (mp4Muxer) mp4Muxer.addAudioChunk(chunk, meta);
      if (webmMuxer) webmMuxer.addAudioChunk(chunk, meta);
    },
    error: (err) => {
      encoderError = err instanceof Error ? err : new Error(String(err));
    },
  });

  videoEncoder.configure({
    codec: profile.videoCodec,
    width,
    height,
    bitrate: videoBitrate,
    framerate: schedule.fps,
    ...(profile.container === 'webm' ? { latencyMode: 'realtime' as const } : {}),
  });

  audioEncoder.configure({
    codec: profile.audioCodec,
    numberOfChannels: 2,
    sampleRate: 48000,
    bitrate: 192_000,
  });

  try {
    // 1. Encode mixed stereo audio offline first (voice + SFX + BGM)
    onProgress(0.05, 'Đang mã hóa luồng âm thanh (Voice + Nhạc nền)...');
    const ch0 = mixedAudio.getChannelData(0);
    const ch1 = mixedAudio.numberOfChannels > 1 ? mixedAudio.getChannelData(1) : ch0;
    const audioChannels = [ch0, ch1];
    const audioChunkFrames = profile.container === 'mp4' ? 1024 : 960;

    for (let offset = 0; offset < mixedAudio.length; offset += audioChunkFrames) {
      if (abortSignal.aborted) throw new Error('Đã hủy xuất video.');
      if (encoderError) throw encoderError;

      const count = Math.min(audioChunkFrames, mixedAudio.length - offset);
      const planar = buildPlanarAudioChunk(audioChannels, offset, count);
      const timestampUs = Math.round((offset / mixedAudio.sampleRate) * 1_000_000);
      const audioData = new AudioData({
        format: 'f32-planar',
        sampleRate: mixedAudio.sampleRate,
        numberOfFrames: count,
        numberOfChannels: 2,
        timestamp: timestampUs,
        data: planar,
      });
      audioEncoder.encode(audioData);
      audioData.close();

      while (audioEncoder.encodeQueueSize > 16) {
        await new Promise((r) => setTimeout(r, 4));
      }
    }

    // 2. Render & encode every video frame deterministically with keyframes every 1.0s
    for (let i = 0; i < schedule.totalFrames; i++) {
      if (abortSignal.aborted) throw new Error('Đã hủy xuất video.');
      if (encoderError) throw encoderError;

      const tSec = Math.min(totalDuration, i / schedule.fps);
      const activeScene =
        scenes.find((s) => tSec >= s.startTime && tSec < s.endTime) ?? scenes[scenes.length - 1];
      if (activeScene) {
        const el = mediaCache.get(activeScene.media.url);
        if (el instanceof HTMLVideoElement) {
          await seekHtmlVideoForFrame(el, Math.max(0, tSec - activeScene.startTime));
        }
      }

      renderVideoFrame(ctx, scenes, mediaCache, tSec, totalDuration, settings, renderOpts);

      const timestampUs = i * schedule.frameDurationUs;
      const frame = new VideoFrame(canvas, {
        timestamp: timestampUs,
        duration: schedule.frameDurationUs,
      });
      videoEncoder.encode(frame, { keyFrame: i % schedule.keyFrameEvery === 0 });
      frame.close();

      if (i % 6 === 0 || i === schedule.totalFrames - 1) {
        const frac = (i + 1) / schedule.totalFrames;
        onProgress(
          0.08 + frac * 0.88,
          `Đang đóng gói ${profile.extension.toUpperCase()} (${tSec.toFixed(1)}s / ${totalDuration.toFixed(1)}s)`
        );
        await new Promise((r) => setTimeout(r, 0));
      }

      while (videoEncoder.encodeQueueSize >= 12) {
        if (abortSignal.aborted) throw new Error('Đã hủy xuất video.');
        await new Promise((r) => setTimeout(r, 6));
      }
    }

    if (encoderError) throw encoderError;
    onProgress(0.97, 'Đang ghi bảng chỉ mục tua (Seek Index)...');
    await Promise.all([videoEncoder.flush(), audioEncoder.flush()]);
    if (encoderError) throw encoderError;

    if (mp4Muxer && mp4Target) {
      mp4Muxer.finalize();
      const blob = new Blob([mp4Target.buffer], { type: 'video/mp4' });
      onProgress(1, 'Hoàn tất xuất video MP4 (Hỗ trợ tua & đầy đủ âm thanh)');
      return { blob, extension: 'mp4', mimeType: 'video/mp4' };
    }

    if (webmMuxer && webmTarget) {
      webmMuxer.finalize();
      const blob = new Blob([webmTarget.buffer], { type: 'video/webm' });
      onProgress(1, 'Hoàn tất xuất video WebM (Hỗ trợ tua & đầy đủ âm thanh)');
      return { blob, extension: 'webm', mimeType: 'video/webm' };
    }

    throw new Error('Không khởi tạo được bộ đóng gói video.');
  } finally {
    try {
      if (videoEncoder.state !== 'closed') videoEncoder.close();
    } catch {
      // ignore
    }
    try {
      if (audioEncoder.state !== 'closed') audioEncoder.close();
    } catch {
      // ignore
    }
  }
}

async function exportWithMediaRecorderFallback(options: {
  ctx: CanvasRenderingContext2D;
  canvas: HTMLCanvasElement;
  videoBitrate: number;
  totalDuration: number;
  scenes: SceneItem[];
  mediaCache: Map<string, MediaElement>;
  settings: ViralSettings;
  mixedAudio: AudioBuffer;
  renderOpts: {
    hookTextOverride?: string;
    seriesBadge?: string;
    ctaText?: string;
    ctaDuration?: number;
    antiShadowbanSeed: number;
  };
  onProgress: (progress: number, label: string) => void;
  abortSignal: AbortSignal;
}): Promise<ExportResult> {
  const {
    ctx,
    canvas,
    videoBitrate,
    totalDuration,
    scenes,
    mediaCache,
    settings,
    mixedAudio,
    renderOpts,
    onProgress,
    abortSignal,
  } = options;

  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const audioCtx = new Ctx({ sampleRate: 48000 });
  if (audioCtx.state === 'suspended') {
    await audioCtx.resume();
  }
  const dest = audioCtx.createMediaStreamDestination();

  // Keep audio stream continuously alive in Chromium so MediaRecorder never drops the audio track
  const keepAliveOsc = audioCtx.createOscillator();
  const keepAliveGain = audioCtx.createGain();
  keepAliveGain.gain.value = 0.00001;
  keepAliveOsc.connect(keepAliveGain);
  keepAliveGain.connect(dest);

  const src = audioCtx.createBufferSource();
  src.buffer = mixedAudio;
  src.connect(dest);

  const startBase = audioCtx.currentTime + 0.08;
  keepAliveOsc.start(startBase);
  src.start(startBase, 0, totalDuration);

  const videoStream = canvas.captureStream(30);
  const combinedStream = new MediaStream([
    ...videoStream.getVideoTracks(),
    ...dest.stream.getAudioTracks(),
  ]);

  const { mimeType, extension } = pickMediaRecorderFallbackMimeType();
  const recorder = new MediaRecorder(combinedStream, {
    mimeType,
    videoBitsPerSecond: videoBitrate,
    audioBitsPerSecond: 192_000,
  });

  const chunks: Blob[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const activeVideoEls = new Set<HTMLVideoElement>();
  scenes.forEach((sc) => {
    const el = mediaCache.get(sc.media.url);
    if (el instanceof HTMLVideoElement) {
      el.loop = true;
      el.muted = true;
      el.play().catch(() => {});
      activeVideoEls.add(el);
    }
  });

  return new Promise<ExportResult>((resolve, reject) => {
    let timerId = 0;
    let finished = false;

    const cleanup = () => {
      if (timerId) window.clearTimeout(timerId);
      try {
        src.stop();
      } catch {
        // ignore
      }
      try {
        keepAliveOsc.stop();
      } catch {
        // ignore
      }
      activeVideoEls.forEach((v) => v.pause());
      audioCtx.close().catch(() => {});
    };

    abortSignal.addEventListener('abort', () => {
      if (finished) return;
      finished = true;
      if (recorder.state !== 'inactive') recorder.stop();
      cleanup();
      reject(new Error('Đã hủy xuất video.'));
    });

    recorder.onerror = () => {
      if (finished) return;
      finished = true;
      cleanup();
      reject(new Error('Lỗi khi ghi luồng video MediaRecorder.'));
    };

    recorder.onstop = () => {
      if (finished) return;
      finished = true;
      cleanup();
      const blob = new Blob(chunks, { type: mimeType });
      onProgress(1, 'Hoàn tất xuất video');
      resolve({ blob, extension, mimeType });
    };

    renderVideoFrame(ctx, scenes, mediaCache, 0, totalDuration, settings, renderOpts);
    recorder.start(250);

    const tick = () => {
      if (abortSignal.aborted || finished) return;
      const elapsed = Math.max(0, audioCtx.currentTime - startBase);
      renderVideoFrame(ctx, scenes, mediaCache, elapsed, totalDuration, settings, renderOpts);
      onProgress(
        Math.min(0.99, elapsed / Math.max(0.1, totalDuration)),
        `Đang đóng gói video (${elapsed.toFixed(1)}s / ${totalDuration.toFixed(1)}s)`
      );
      if (elapsed >= totalDuration) {
        if (recorder.state !== 'inactive') recorder.stop();
        return;
      }
      timerId = window.setTimeout(tick, 33);
    };
    timerId = window.setTimeout(tick, 33);
  });
}

/**
 * Renders the complete video offline in the browser:
 * - Pre-mixes Voice + Intro Hook SFX + Fixed-Volume BGM via OfflineAudioContext (48kHz stereo)
 * - Uses WebCodecs (VideoEncoder + AudioEncoder) with mp4-muxer (H.264+AAC .mp4, FastStart + 1s keyframes)
 *   or webm-muxer (VP9/VP8+Opus .webm with Duration & Cues seek table) so every video seeks cleanly
 *   and carries complete stereo audio. Falls back cleanly to WebM MediaRecorder if needed.
 */
export async function exportStudioVideo(options: ExportVideoOptions): Promise<ExportResult> {
  const {
    scenes,
    mediaCache,
    settings,
    voiceMode,
    audioBufferMap,
    singleAudioBuffer,
    bgmBuffer,
    introSfxBuffer,
    ambientBuffer,
    hookTextOverride,
    seriesBadge,
    ctaText,
    ctaDuration,
    onProgress,
    abortSignal,
  } = options;

  if (scenes.length === 0) {
    throw new Error('Không có cảnh nào để xuất video.');
  }

  const totalDuration = scenes[scenes.length - 1].endTime;
  const { width, height, videoBitrate } = resolveExportDimensions(
    settings.aspectRatio,
    settings.exportQuality || '1080p'
  );

  const offscreenCanvas = document.createElement('canvas');
  offscreenCanvas.width = width;
  offscreenCanvas.height = height;
  const ctx = offscreenCanvas.getContext('2d');
  if (!ctx) {
    throw new Error('Trình duyệt không hỗ trợ Canvas 2D.');
  }

  onProgress(0.01, 'Đang tải & chuẩn bị font chữ hiển thị...');
  await ensureStudioFontsLoaded(settings);

  onProgress(0.02, 'Đang trộn âm thanh giọng đọc & nhạc nền offline...');
  const mixedAudio = await renderMixedAudioBuffer({
    totalDuration,
    scenes,
    settings,
    voiceMode,
    audioBufferMap,
    singleAudioBuffer,
    bgmBuffer,
    introSfxBuffer,
    ambientBuffer,
  });

  const antiShadowbanSeed = settings.antiShadowbanEnabled
    ? Math.floor(Math.random() * 1000) + 1
    : 0;

  const renderOpts = {
    hookTextOverride,
    seriesBadge,
    ctaText,
    ctaDuration,
    antiShadowbanSeed,
    hasBgm: Boolean(bgmBuffer && settings.bgmVolume > 0),
  };

  const webCodecsProfile = await pickWebCodecsProfile(width, height, 30, videoBitrate);
  if (webCodecsProfile) {
    return exportWithWebCodecs({
      profile: webCodecsProfile,
      ctx,
      canvas: offscreenCanvas,
      width,
      height,
      videoBitrate,
      totalDuration,
      scenes,
      mediaCache,
      settings,
      mixedAudio,
      renderOpts,
      onProgress,
      abortSignal,
    });
  }

  return exportWithMediaRecorderFallback({
    ctx,
    canvas: offscreenCanvas,
    videoBitrate,
    totalDuration,
    scenes,
    mediaCache,
    settings,
    mixedAudio,
    renderOpts,
    onProgress,
    abortSignal,
  });
}
