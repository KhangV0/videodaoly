import test from 'node:test';
import assert from 'node:assert/strict';
import {
  alignSentencesToEnergyEnvelope,
  buildScenesTimeline,
  buildViralAiPrompt,
  clampBgmStartOffset,
  clampHookFontPx,
  clampHookY,
  clampSubtitleFontPx,
  clampSubtitleLineHeightPx,
  clampSubtitleY,
  clampWatermarkX,
  clampWatermarkY,
  cleanPlainSubtitle,
  cleanTextForTts,
  computeCenteredCropRect,
  computeEstimatedExportSummary,
  computeKenBurnsTransform,
  computeSubtitleWordRenderState,
  computeWatermarkPlacement,
  detectSpeechWindowFromEnvelope,
  distributeWordTimings,
  estimateVietnameseSpeechDuration,
  extractHookAndScript,
  generateViralCaption,
  groupWordsIntoSubtitlePages,
  naturalSortNames,
  parseBatchScripts,
  parseScriptLines,
  parseSentencePauseSeconds,
  parseTaggedSubtitleWords,
  applySceneOrderToTimelineInputs,
  isIdentitySceneOrder,
  moveSceneOrderItem,
  partitionSeriesScenes,
  reconcileSceneOrder,
  resolveExportDimensions,
  resolveHookFontPx,
  resolveSubtitleFontPx,
  resolveSubtitleLineHeightPx,
  splitBilingualLine,
} from './sceneEngine';
import {
  buildPiperCacheKey,
  estimateAudioBufferBytes,
  getPiperCacheStats,
  mapPiperPhonemesToIds,
  pairPiperModelFiles,
  parsePiperConfig,
  pcmToWavArrayBuffer,
  prunePiperCacheLRU,
  purgePiperCacheByModelId,
  resolvePiperInferenceConfig,
  splitTextByPauseTags,
  touchPiperCacheEntries,
  trimPcmSilence,
  upsertPiperCacheEntry,
} from './piperTtsEngine';
import {
  buildPlanarAudioChunk,
  computeExportFrameSchedule,
  pickMediaRecorderFallbackMimeType,
} from './videoExporter';
import type { SceneMediaAsset } from '../types/studio';

const SAMPLE_MEDIA: SceneMediaAsset[] = [
  { id: 'img-1', name: '01.jpg', url: '/img1.jpg', kind: 'image' },
  { id: 'img-2', name: '02.mp4', url: '/vid2.mp4', kind: 'video' },
];

test('naturalSortNames orders numbered filenames numerically', () => {
  const input = ['10.mp3', '2.mp3', '01.mp3', '3.mp3'];
  const sorted = [...input].sort(naturalSortNames);
  assert.deepEqual(sorted, ['01.mp3', '2.mp3', '3.mp3', '10.mp3']);
});

test('extractHookAndScript extracts HOOK: line and cleans script body', () => {
  const raw = [
    'HOOK: CÀNG TRƯỞNG THÀNH CÀNG ÍT NÓI',
    'Đừng bao giờ *giải thích* bản thân.',
    '',
    'Sự *im lặng* đúng lúc [ngừng 0.7s] là câu trả lời.',
  ].join('\n');

  const res = extractHookAndScript(raw);
  assert.equal(res.extractedHook, 'CÀNG TRƯỞNG THÀNH CÀNG ÍT NÓI');
  assert.equal(res.lines.length, 2);
  assert.equal(parseScriptLines(raw).length, 2);
});

test('parseTaggedSubtitleWords highlights *keyword* and strips [ngừng]/[thở dài]/[pause]/[sigh] tags', () => {
  const line = 'Sự *im lặng* đúng lúc [ngừng 0.8s] chính là [thở dài] câu trả lời.';
  const words = parseTaggedSubtitleWords(line);
  const keywords = words.filter((w) => w.isKeyword).map((w) => w.word);
  assert.deepEqual(keywords, ['im', 'lặng']);
  assert.equal(
    cleanPlainSubtitle(line),
    'Sự im lặng đúng lúc chính là câu trả lời.'
  );
  assert.equal(
    cleanTextForTts(line),
    'Sự im lặng đúng lúc chính là câu trả lời.'
  );
  assert.equal(parseSentencePauseSeconds(line), 1.2);
  assert.equal(cleanPlainSubtitle('Sự *im lặng* đúng lúc [ngừng 0.6s].'), 'Sự im lặng đúng lúc.');

  const enLine = 'Silence [pause 0.7s] speaks *louder* [sigh] than words.';
  assert.equal(cleanPlainSubtitle(enLine), 'Silence speaks louder than words.');
  assert.equal(cleanTextForTts(enLine), 'Silence speaks louder than words.');
  assert.equal(parseSentencePauseSeconds(enLine), 1.1);
});

test('splitBilingualLine splits Vietnamese | English only when enabled', () => {
  const raw = 'Đừng giải thích | Never explain';
  assert.deepEqual(splitBilingualLine(raw, true), {
    vi: 'Đừng giải thích',
    en: 'Never explain',
  });
  assert.deepEqual(splitBilingualLine(raw, false), {
    vi: 'Đừng giải thích | Never explain',
    en: '',
  });
});

test('estimateVietnameseSpeechDuration scales inversely with speed and includes inline pauses', () => {
  const normal = estimateVietnameseSpeechDuration('Đừng bao giờ bỏ cuộc khi bạn còn cố gắng được.', 1.0);
  const fast = estimateVietnameseSpeechDuration('Đừng bao giờ bỏ cuộc khi bạn còn cố gắng được.', 1.25);
  const withPause = estimateVietnameseSpeechDuration('Đừng bao giờ [ngừng 1.0s] bỏ cuộc khi bạn còn cố gắng được.', 1.0);
  assert.ok(normal > fast);
  assert.ok(withPause > normal + 0.8);
});

test('distributeWordTimings covers the full spoken interval monotonically with keyword flags', () => {
  const timings = distributeWordTimings('Sự *im lặng* là câu trả lời.', 1.0, 4.0);
  assert.equal(timings.length, 7);
  assert.equal(timings[1].isKeyword, true);
  assert.equal(timings[2].isKeyword, true);
  assert.equal(timings[0].isKeyword, false);
  assert.equal(timings[0].start, 1.0);
  assert.ok(Math.abs(timings[timings.length - 1].end - 4.0) < 0.01);
});

test('alignSentencesToEnergyEnvelope snaps boundary to silence valley near midpoint', () => {
  const env = new Float32Array(100).fill(0.8);
  env[45] = 0.02;
  env[46] = 0.01;
  env[47] = 0.02;

  const lines = [
    'Đây là câu nói thứ nhất khá dài.',
    'Đây là câu nói thứ hai tiếp theo.',
  ];
  const windows = alignSentencesToEnergyEnvelope(lines, env, 10, 10.0);
  assert.equal(windows.length, 2);
  assert.equal(windows[0].start, 0);
  assert.ok(windows[0].end >= 4.4 && windows[0].end <= 4.8);
  assert.equal(windows[1].start, windows[0].end);
  assert.equal(windows[1].end, 10.0);
});

test('buildScenesTimeline respects mediaOverrides, bilingual split, and multi-audio clips', () => {
  const overrideAsset: SceneMediaAsset = {
    id: 'override-99',
    name: 'custom_clip.mp4',
    url: '/custom.mp4',
    kind: 'video',
  };
  const scenes = buildScenesTimeline({
    lines: [
      'Câu *một* | Line one',
      'Câu hai | Line two',
      'Câu ba | Line three',
    ],
    images: SAMPLE_MEDIA,
    mediaOverrides: { 1: overrideAsset },
    bilingualEnabled: true,
    mode: 'multi-audio',
    pauseBetweenScenes: 0.5,
    multiAudioClips: [
      { id: 'a1', name: '01.mp3', duration: 2.0 },
      { id: 'a2', name: '02.mp3', duration: 3.0 },
      { id: 'a3', name: '03.mp3', duration: 2.5 },
    ],
  });

  assert.equal(scenes.length, 3);
  assert.equal(scenes[0].media.id, 'img-1');
  assert.equal(scenes[1].media.id, 'override-99');
  assert.equal(scenes[2].media.id, 'img-1');
  assert.equal(scenes[0].text, 'Câu một');
  assert.equal(scenes[0].englishText, 'Line one');
  assert.equal(scenes[0].words[1].isKeyword, true);
  assert.equal(scenes[2].endTime, 9.0);
});

test('buildScenesTimeline uses synthesized piperSceneClips durations when present', () => {
  const scenes = buildScenesTimeline({
    lines: ['Câu một', 'Câu hai'],
    images: SAMPLE_MEDIA,
    mode: 'piper-onnx',
    pauseBetweenScenes: 0.5,
    piperSceneClips: [
      { id: 'piper-0', name: 'Cảnh 1', duration: 3.2 },
      undefined,
    ],
  });
  assert.equal(scenes[0].audioId, 'piper-0');
  assert.equal(scenes[0].audioDuration, 3.2);
  assert.equal(scenes[0].duration, 3.7);
  assert.equal(scenes[1].audioId, undefined);
  assert.ok(scenes[1].audioDuration >= 1.4);
});

test('partitionSeriesScenes splits long timelines into numbered parts with rebased timestamps', () => {
  const scenes = buildScenesTimeline({
    lines: Array.from(
      { length: 12 },
      (_, i) => `Đây là câu số ${i + 1} đủ dài để vượt quá ngưỡng ba mươi giây khi chia phần video.`
    ),
    images: SAMPLE_MEDIA,
    mode: 'builtin-tts',
    pauseBetweenScenes: 0.5,
    ttsSpeed: 0.94,
  });

  const parts = partitionSeriesScenes(scenes, {
    seriesSplitEnabled: true,
    seriesMaxDurationSec: 30,
    ctaEnabled: true,
    ctaText: 'Follow kênh nhé',
    ctaDuration: 2.7,
    infiniteLoopEnabled: false,
    hookText: 'CHỦ ĐỀ TEST',
  });

  assert.ok(parts.length >= 2);
  assert.equal(parts[0].seriesBadge, `PHẦN 1/${parts.length}`);
  assert.equal(parts[0].scenes[0].startTime, 0);
  assert.match(parts[0].ctaText, /Xem tiếp PHẦN 2/);
  assert.equal(parts[parts.length - 1].ctaText, 'Follow kênh nhé');
});

test('parseBatchScripts splits === blocks with per-block HOOK:', () => {
  const raw = `
HOOK: BÀI 1
Câu 1 bài 1.
Câu 2 bài 1.
===
Câu 1 bài 2.
  `;
  const jobs = parseBatchScripts(raw, 'HOOK MẶC ĐỊNH');
  assert.equal(jobs.length, 2);
  assert.equal(jobs[0].hook, 'BÀI 1');
  assert.equal(jobs[0].lines.length, 2);
  assert.equal(jobs[1].hook, 'HOOK MẶC ĐỊNH');
  assert.equal(jobs[1].lines.length, 1);
});

test('generateViralCaption & buildViralAiPrompt produce expected Vietnamese outputs', () => {
  const cap = generateViralCaption(
    'ĐỪNG SỢ CÔ ĐƠN',
    ['Sự *im lặng* là vàng. | Silence is gold.'],
    'noir-bw',
    '@TramCamXuc',
    true
  );
  assert.match(cap, /ĐỪNG SỢ CÔ ĐƠN/);
  assert.match(cap, /"Sự im lặng là vàng\."/);
  assert.match(cap, /#tinhngo/);
  assert.match(cap, /@TramCamXuc/);

  const prompt = buildViralAiPrompt('bilingual', 'Áp lực tuổi 25', true);
  assert.match(prompt, /HOOK:/);
  assert.match(prompt, /VÒNG LẶP VÔ CỰC/);

  const enCap = generateViralCaption(
    'NOBODY TELLS YOU THIS ABOUT INNER PEACE',
    ['Protect your *peace* quietly.'],
    'moody-teal',
    '@QuietClarity',
    { scriptLanguage: 'en', topicKey: 'stoicism' }
  );
  assert.match(enCap, /Which line hit you the hardest/);
  assert.match(enCap, /#stoicism/);
  assert.match(enCap, /@QuietClarity/);
  assert.equal(enCap.includes('Bạn tâm đắc'), false);
});

test('computeKenBurnsTransform stays centered (panX=0, panY=0) within safe zoom bounds', () => {
  for (let mode = 0; mode < 4; mode++) {
    const start = computeKenBurnsTransform(0, mode);
    const end = computeKenBurnsTransform(1, mode);
    assert.ok(start.scale >= 1.0 && start.scale <= 1.15);
    assert.ok(end.scale >= 1.0 && end.scale <= 1.15);
    assert.equal(start.panX, 0);
    assert.equal(start.panY, 0);
    assert.equal(end.panX, 0);
    assert.equal(end.panY, 0);
  }
});

test('computeCenteredCropRect trims edges symmetrically around exact image center', () => {
  const rect = computeCenteredCropRect(1920, 1080, true, 0.14);
  assert.ok(Math.abs(rect.cropX + rect.cropW / 2 - 960) < 0.001);
  assert.ok(Math.abs(rect.cropY + rect.cropH / 2 - 540) < 0.001);
  assert.ok(rect.cropX > 0 && rect.cropY > 0);
});

test('groupWordsIntoSubtitlePages breaks long sentences into 2-line readable pages', () => {
  const words = distributeWordTimings(
    'Đừng bao giờ giải thích bản thân với những người không thực sự muốn lắng nghe bạn',
    0,
    5
  );
  const pages = groupWordsIntoSubtitlePages(words, 22, 2);
  assert.ok(pages.length >= 2);
  for (const page of pages) {
    assert.ok(page.lines.length <= 2);
    assert.ok(page.end > page.start);
  }
});

test('computeWatermarkPlacement computes safe bounds and alignment for all positions', () => {
  const w = 1080;
  const h = 1920;
  const tl = computeWatermarkPlacement(w, h, 'top-left', '9:16', false);
  assert.equal(tl.textAlign, 'left');
  assert.ok(tl.x > 0 && tl.x < w / 2 && tl.y < h * 0.1);

  const tr = computeWatermarkPlacement(w, h, 'top-right', '9:16', true);
  assert.equal(tr.textAlign, 'right');
  assert.ok(tr.x > w / 2 && tr.y >= h * 0.09);

  const mid = computeWatermarkPlacement(w, h, 'middle-center', '9:16', false);
  assert.equal(mid.textAlign, 'center');
  assert.ok(mid.alpha < 0.5);

  const aboveSub = computeWatermarkPlacement(1920, 1080, 'above-subtitles', '16:9', false);
  assert.equal(aboveSub.textAlign, 'center');
  assert.ok(aboveSub.y > 1080 * 0.5 && aboveSub.y < 1080 * 0.7);

  const customLeft = computeWatermarkPlacement(1080, 1920, 'custom', '9:16', false, 0.02, 0.3);
  assert.equal(customLeft.textAlign, 'left');
  assert.equal(customLeft.x, Math.round(1080 * 0.06));
  assert.equal(customLeft.y, Math.round(1920 * 0.3));

  const customRight = computeWatermarkPlacement(1080, 1920, 'custom', '9:16', false, 0.99, 0.88);
  assert.equal(customRight.textAlign, 'right');
  assert.equal(customRight.x, Math.round(1080 * 0.94));

  const customMid = computeWatermarkPlacement(1080, 1920, 'custom', '9:16', false, 0.5, 0.45);
  assert.equal(customMid.textAlign, 'center');
  assert.equal(clampWatermarkX(undefined, 0.5), 0.5);
  assert.equal(clampWatermarkY(2.5, 0.95), 0.95);
});

test('pairPiperModelFiles pairs .onnx with .onnx.json and reports leftovers cleanly', () => {
  const res = pairPiperModelFiles([
    { name: 'vi_VN-vais1000-medium.onnx' },
    { name: 'vi_VN-vais1000-medium.onnx.json' },
    { name: 'orphan.onnx' },
  ]);
  assert.equal(res.paired.length, 1);
  assert.equal(res.paired[0].baseName, 'vi_VN-vais1000-medium');
  assert.equal(res.unpairedOnnx.length, 1);
  assert.equal(res.unpairedOnnx[0].name, 'orphan.onnx');

  const mismatchedPair = pairPiperModelFiles([
    { name: 'my_voice_v2.onnx' },
    { name: 'config.onnx.json' },
  ]);
  assert.equal(mismatchedPair.paired.length, 1);
  assert.equal(mismatchedPair.paired[0].baseName, 'my_voice_v2');
});

test('parsePiperConfig and mapPiperPhonemesToIds handle custom phoneme maps and speakers', () => {
  const cfgJson = JSON.stringify({
    audio: { sample_rate: 22050 },
    espeak: { voice: 'vi' },
    phoneme_id_map: { _: [0], '^': [1], $: [2], a: [10], b: [11] },
    phoneme_map: { ab: ['a', 'b'] },
    speaker_id_map: { 'Nam Trầm': 1, 'Nữ Nhẹ': 0 },
  });
  const parsed = parsePiperConfig(cfgJson);
  assert.equal(parsed.language, 'vi');
  assert.equal(parsed.sampleRate, 22050);
  assert.deepEqual(
    parsed.speakers.map((s) => s.name),
    ['Nữ Nhẹ', 'Nam Trầm']
  );

  const ids = mapPiperPhonemesToIds(['ab', 'a'], parsed.config);
  assert.deepEqual(ids, [1, 10, 0, 11, 0, 10, 0, 2]);
});

test('splitTextByPauseTags splits spoken text cleanly around [ngừng Xs] and [thở dài]', () => {
  const segs = splitTextByPauseTags(
    'Sự *im lặng* đúng lúc [ngừng 0.8s] chính là [thở dài] câu trả lời. | Silence is the answer.'
  );
  assert.deepEqual(segs, [
    { kind: 'text', text: 'Sự im lặng đúng lúc' },
    { kind: 'pause', seconds: 0.8 },
    { kind: 'text', text: 'chính là' },
    { kind: 'pause', seconds: 0.65 },
    { kind: 'text', text: 'câu trả lời.' },
  ]);

  const wav = pcmToWavArrayBuffer(new Float32Array([0, 0.5, -0.5]), 22050);
  assert.equal(wav.byteLength, 44 + 6);

  const nonBilingualSegs = splitTextByPauseTags('Câu một | Question one', false);
  assert.deepEqual(nonBilingualSegs, [{ kind: 'text', text: 'Câu một, Question one' }]);
});

test('trimPcmSilence trims leading and trailing zeros while preserving brief attack/release pad', () => {
  const sr = 1000;
  const raw = new Float32Array(1000); // 1.0s
  for (let i = 400; i <= 700; i++) raw[i] = 0.5;
  const trimmed = trimPcmSilence(raw, sr, 0.01);
  // Expect ~ (700-400+1) + 25 + 35 = 361 samples
  assert.ok(trimmed.length >= 340 && trimmed.length <= 380);
  assert.ok(trimmed.some((v) => v > 0.4));
});

test('detectSpeechWindowFromEnvelope strips dead leading and trailing silence in window', () => {
  const env = new Float32Array(40); // 10 Hz -> 4.0s
  for (let i = 8; i <= 25; i++) env[i] = 0.6; // active from 0.8s to 2.6s
  const bounds = detectSpeechWindowFromEnvelope(env, 10, 0, 4.0);
  assert.ok(bounds.activeStart >= 0.7 && bounds.activeStart <= 0.82);
  assert.ok(bounds.activeEnd >= 2.55 && bounds.activeEnd <= 2.7);
});

test('distributeWordTimings pauses accurately at inline [ngừng X.Xs] tags', () => {
  const words = distributeWordTimings('Im lặng [ngừng 1.2s] là vàng', 0, 3.0);
  assert.equal(words.length, 4);
  // Gap between 'lặng' (idx 1) and 'là' (idx 2) should be ~1.2s
  const gap = words[2].start - words[1].end;
  assert.ok(gap >= 1.1 && gap <= 1.3);
});

test('distributeWordTimings maps words directly onto measured Piper segmentTimings', () => {
  const words = distributeWordTimings(
    'Sự *im lặng* [ngừng 0.8s] trả lời.',
    1.0,
    5.0,
    [
      { kind: 'text', startOffset: 0.05, endOffset: 1.25, text: 'Sự im lặng' },
      { kind: 'pause', startOffset: 1.25, endOffset: 2.05 },
      { kind: 'text', startOffset: 2.05, endOffset: 3.15, text: 'trả lời.' },
    ]
  );
  assert.equal(words.length, 5);
  assert.equal(words[0].start, 1.05);
  assert.equal(words[2].end, 2.25); // 1.0 + 1.25
  assert.equal(words[3].start, 3.05); // 1.0 + 2.05
  assert.equal(words[4].end, 4.15); // 1.0 + 3.15
});

test('clampSubtitleY clamps percentages safely within [0.15, 0.90] and falls back cleanly', () => {
  assert.equal(clampSubtitleY(0.72), 0.72);
  assert.equal(clampSubtitleY(0.02), 0.15);
  assert.equal(clampSubtitleY(0.98), 0.9);
  assert.equal(clampSubtitleY(undefined, 0.72), 0.72);
  assert.equal(clampSubtitleY(Number.NaN, 0.77), 0.77);
});

test('computeExportFrameSchedule places regular 1s keyframes for smooth seeking', () => {
  const sched = computeExportFrameSchedule(10.0, 30, 1);
  assert.equal(sched.totalFrames, 300);
  assert.equal(sched.fps, 30);
  assert.equal(sched.keyFrameEvery, 30);
  assert.ok(Math.abs(sched.frameDurationUs - 33333) <= 1);
});

test('buildPlanarAudioChunk packs stereo channels contiguously for WebCodecs AudioData', () => {
  const left = new Float32Array([0.1, 0.2, 0.3, 0.4]);
  const right = new Float32Array([-0.1, -0.2, -0.3, -0.4]);
  const packed = buildPlanarAudioChunk([left, right], 1, 2);
  assert.equal(packed.length, 4);
  assert.ok(Math.abs(packed[0] - 0.2) < 1e-6);
  assert.ok(Math.abs(packed[1] - 0.3) < 1e-6);
  assert.ok(Math.abs(packed[2] + 0.2) < 1e-6);
  assert.ok(Math.abs(packed[3] + 0.3) < 1e-6);
});

test('pickMediaRecorderFallbackMimeType avoids unseekable bare video/mp4 and picks WebM Opus', () => {
  const chosen = pickMediaRecorderFallbackMimeType(
    (mime) => mime === 'video/mp4' || mime === 'video/webm;codecs=vp9,opus'
  );
  assert.equal(chosen.extension, 'webm');
  assert.equal(chosen.mimeType, 'video/webm;codecs=vp9,opus');
});

test('clampHookY clamps vertical hook placement safely within [0.06, 0.85]', () => {
  assert.equal(clampHookY(0.11), 0.11);
  assert.equal(clampHookY(0.01), 0.06);
  assert.equal(clampHookY(0.95), 0.85);
  assert.equal(clampHookY(undefined, 0.22), 0.22);
});

test('clampBgmStartOffset clamps chorus start offset within track duration', () => {
  assert.equal(clampBgmStartOffset(18.5, 45), 18.5);
  assert.equal(clampBgmStartOffset(-3, 45), 0);
  assert.equal(clampBgmStartOffset(50, 45), 44.9);
  assert.equal(clampBgmStartOffset(2, 0.1), 0);
});

test('resolveExportDimensions computes even dimensions and bitrates for 720p and 1080p', () => {
  assert.deepEqual(resolveExportDimensions('9:16', '1080p'), {
    width: 1080,
    height: 1920,
    videoBitrate: 6_000_000,
  });
  assert.deepEqual(resolveExportDimensions('9:16', '720p'), {
    width: 720,
    height: 1280,
    videoBitrate: 3_500_000,
  });
  assert.deepEqual(resolveExportDimensions('16:9', '720p'), {
    width: 1280,
    height: 720,
    videoBitrate: 3_500_000,
  });
  assert.deepEqual(resolveExportDimensions('4:5', '720p'), {
    width: 720,
    height: 900,
    videoBitrate: 3_500_000,
  });
});

test('reconcileSceneOrder and moveSceneOrderItem preserve order across adds/removals', () => {
  assert.deepEqual(reconcileSceneOrder([], 3), [0, 1, 2]);
  const reordered = moveSceneOrderItem([0, 1, 2], 2, 0);
  assert.deepEqual(reordered, [2, 0, 1]);
  assert.equal(isIdentitySceneOrder([0, 1, 2]), true);
  assert.equal(isIdentitySceneOrder(reordered), false);
  // Adding a 4th line appends index 3 while keeping custom order of first 3
  assert.deepEqual(reconcileSceneOrder(reordered, 4), [2, 0, 1, 3]);
  // Removing down to 2 lines drops index 2 cleanly
  assert.deepEqual(reconcileSceneOrder(reordered, 2), [0, 1]);
});

test('applySceneOrderToTimelineInputs reorders scenes with media and voice clips without editing lines', () => {
  const originalLines = ['Câu một', 'Câu hai', 'Câu ba'];
  const imgs = [
    { id: 'img-0', name: '0.jpg', url: 'u0', kind: 'image' as const },
    { id: 'img-1', name: '1.jpg', url: 'u1', kind: 'image' as const },
    { id: 'img-2', name: '2.jpg', url: 'u2', kind: 'image' as const },
  ];
  const override1 = { id: 'ovr-1', name: 'ovr1.mp4', url: 'v1', kind: 'video' as const };
  const multiClips = [
    { id: 'a0', name: '01.mp3', duration: 2.0 },
    { id: 'a1', name: '02.mp3', duration: 3.0 },
    { id: 'a2', name: '03.mp3', duration: 2.5 },
  ];

  const ordered = applySceneOrderToTimelineInputs({
    sceneOrder: [2, 0, 1],
    lines: originalLines,
    images: imgs,
    mediaOverrides: { 1: override1 },
    multiAudioClips: multiClips,
  });

  // Source array remains untouched
  assert.deepEqual(originalLines, ['Câu một', 'Câu hai', 'Câu ba']);
  assert.deepEqual(ordered.orderedLines, ['Câu ba', 'Câu một', 'Câu hai']);
  assert.equal(ordered.orderedMediaOverrides[0]?.id, 'img-2');
  assert.equal(ordered.orderedMediaOverrides[1]?.id, 'img-0');
  assert.equal(ordered.orderedMediaOverrides[2]?.id, 'ovr-1');
  assert.equal(ordered.orderedMultiAudioClips[0]?.id, 'a2');
  assert.equal(ordered.orderedMultiAudioClips[2]?.id, 'a1');

  const timeline = buildScenesTimeline({
    lines: ordered.orderedLines,
    images: imgs,
    mediaOverrides: ordered.orderedMediaOverrides,
    sourceIndices: ordered.sourceIndices,
    mode: 'multi-audio',
    pauseBetweenScenes: 0.5,
    multiAudioClips: ordered.orderedMultiAudioClips,
  });
  assert.equal(timeline.length, 3);
  assert.equal(timeline[0].text, 'Câu ba');
  assert.equal(timeline[0].sourceIndex, 2);
  assert.equal(timeline[0].audioId, 'a2');
  assert.equal(timeline[2].media.id, 'ovr-1');
  assert.equal(timeline[2].sourceIndex, 1);
});

test('resolvePiperInferenceConfig maps emotion presets and custom overrides to noise_scale and noise_w', () => {
  const baseCfg = {
    inference: {
      noise_scale: 0.65,
      length_scale: 1.0,
      noise_w: 0.78,
    },
  };

  // Neutral preserves model defaults
  const neutral = resolvePiperInferenceConfig(baseCfg, { speed: 1.0, emotion: 'neutral' });
  assert.equal(neutral.noise_scale, 0.65);
  assert.equal(neutral.noise_w, 0.78);
  assert.equal(neutral.length_scale, 1.0);

  // Expressive increases vocal prosody and duration variation
  const expressive = resolvePiperInferenceConfig(baseCfg, { speed: 1.0, emotion: 'expressive' });
  assert.equal(expressive.noise_scale, 0.88);
  assert.equal(expressive.noise_w, 0.98);

  // Sad lowers pitch fluctuation while keeping softer rhythmic lingering
  const sad = resolvePiperInferenceConfig(baseCfg, { speed: 0.9, emotion: 'sad' });
  assert.equal(sad.noise_scale, 0.42);
  assert.equal(sad.noise_w, 0.92);
  assert.ok(sad.length_scale > 1.1 && sad.length_scale < 1.12);

  // Serious keeps low noise_scale and low noise_w for steady disciplined cadence
  const serious = resolvePiperInferenceConfig(baseCfg, { speed: 1.0, emotion: 'serious' });
  assert.equal(serious.noise_scale, 0.34);
  assert.equal(serious.noise_w, 0.48);

  // Custom clamps extreme values safely
  const custom = resolvePiperInferenceConfig(baseCfg, {
    speed: 1.25,
    emotion: 'custom',
    noiseScale: 2.5,
    noiseW: 0.01,
  });
  assert.equal(custom.noise_scale, 1.25);
  assert.equal(custom.noise_w, 0.1);
  assert.equal(custom.length_scale, 0.8);
});

test('prunePiperCacheLRU removes unused recordings immediately when scriptLines change while keeping unchanged clips', () => {
  const mkKey = (rawLine: string, modelId = 'model-a') =>
    buildPiperCacheKey({
      modelId,
      speakerId: 0,
      speed: 1.0,
      noiseScale: 0.667,
      noiseW: 0.8,
      bilingualEnabled: true,
      rawLine,
    });

  const k1 = mkKey('Câu một không đổi.');
  const k2 = mkKey('Câu hai sẽ bị sửa.');
  const k3 = mkKey('Câu ba sẽ bị xóa.');

  const initialCache = {
    [k1]: { id: k1, duration: 2.0, lastUsedAt: 100, byteSize: 200_000 },
    [k2]: { id: k2, duration: 2.5, lastUsedAt: 200, byteSize: 250_000 },
    [k3]: { id: k3, duration: 3.0, lastUsedAt: 300, byteSize: 300_000 },
  };

  // User edits script: k1 remains active, k2/k3 are no longer used
  const activeKeysAfterEdit = new Set([k1, mkKey('Câu hai đã chỉnh sửa.')]);
  const pruned = prunePiperCacheLRU(initialCache, activeKeysAfterEdit, {
    maxUnusedEntries: 0,
  });

  assert.equal(pruned.evictedCount, 2);
  assert.equal(pruned.freedBytes, 550_000);
  assert.deepEqual(Object.keys(pruned.cache), [k1]);
  assert.equal(pruned.entryCount, 1);
  assert.equal(pruned.totalBytes, 200_000);
});

test('upsertPiperCacheEntry and touchPiperCacheEntries evict least-recently-used clips under long-video byte and entry caps', () => {
  type Entry = { id: string; duration: number; lastUsedAt: number; byteSize: number };
  let cache: Record<string, Entry> = {
    k1: { id: 'k1', duration: 2, lastUsedAt: 10, byteSize: 400 },
    k2: { id: 'k2', duration: 2, lastUsedAt: 20, byteSize: 400 },
    k3: { id: 'k3', duration: 2, lastUsedAt: 30, byteSize: 400 },
  };

  // Touch k1 so it becomes newer than k2 and k3
  cache = touchPiperCacheEntries(cache, ['k1'], 50);
  const active = new Set(['k1', 'k2', 'k3', 'k4']);

  // Inserting k4 with maxBytes=1200 must evict k2 (oldest lastUsedAt=20), keeping k3(30), k4(40), k1(50)
  const res = upsertPiperCacheEntry(
    cache,
    'k4',
    { id: 'k4', duration: 2, lastUsedAt: 40, byteSize: 400 },
    active,
    { maxEntries: 10, maxBytes: 1200, maxUnusedEntries: 0 }
  );

  assert.equal(res.evictedCount, 1);
  assert.deepEqual(res.evictedKeys, ['k2']);
  assert.equal(res.totalBytes, 1200);
  assert.equal(Boolean(res.cache['k1']), true);
  assert.equal(Boolean(res.cache['k2']), false);
  assert.equal(Boolean(res.cache['k3']), true);
  assert.equal(Boolean(res.cache['k4']), true);

  // Also test entry count cap prioritizes evicting inactive keys before active keys
  const activeSubset = new Set(['k1', 'k4']);
  const countPruned = prunePiperCacheLRU(res.cache, activeSubset, { maxEntries: 2 });
  assert.deepEqual(countPruned.evictedKeys, ['k3']);
  assert.deepEqual(getPiperCacheStats(countPruned.cache), {
    entryCount: 2,
    totalBytes: 800,
  });
});

test('estimateAudioBufferBytes and purgePiperCacheByModelId handle buffer sizing and model deletion cleanup', () => {
  assert.equal(estimateAudioBufferBytes({ length: 22050, numberOfChannels: 1 }), 88200);
  assert.equal(estimateAudioBufferBytes({ length: 22050, numberOfChannels: 2 }), 176400);
  assert.equal(estimateAudioBufferBytes(null), 0);

  const keyA = buildPiperCacheKey({
    modelId: 'voice-vi-1',
    speakerId: 0,
    speed: 1,
    noiseScale: 0.667,
    noiseW: 0.8,
    bilingualEnabled: false,
    rawLine: 'Xin chào',
  });
  const keyB = buildPiperCacheKey({
    modelId: 'voice-vi-2',
    speakerId: 0,
    speed: 1,
    noiseScale: 0.667,
    noiseW: 0.8,
    bilingualEnabled: false,
    rawLine: 'Tạm biệt',
  });

  const purged = purgePiperCacheByModelId(
    {
      [keyA]: { id: keyA, duration: 1.5, lastUsedAt: 1, byteSize: 1000 },
      [keyB]: { id: keyB, duration: 1.8, lastUsedAt: 2, byteSize: 1200 },
    },
    'voice-vi-1'
  );
  assert.deepEqual(Object.keys(purged), [keyB]);
});

test('computeEstimatedExportSummary reflects selected voice reading speed and multi-part series totals', () => {
  const lines = [
    'Đừng bao giờ giải thích bản thân với người vốn không muốn hiểu bạn.',
    'Sự im lặng đúng lúc chính là câu trả lời mạnh mẽ nhất.',
  ];
  const slowScenes = buildScenesTimeline({
    lines,
    images: SAMPLE_MEDIA,
    mode: 'builtin-tts',
    pauseBetweenScenes: 0.5,
    ttsSpeed: 0.8,
  });
  const fastScenes = buildScenesTimeline({
    lines,
    images: SAMPLE_MEDIA,
    mode: 'builtin-tts',
    pauseBetweenScenes: 0.5,
    ttsSpeed: 1.4,
  });

  const slowParts = partitionSeriesScenes(slowScenes, {
    seriesSplitEnabled: false,
    seriesMaxDurationSec: 60,
    ctaEnabled: true,
    ctaText: 'Follow',
    ctaDuration: 2.7,
    infiniteLoopEnabled: false,
    hookText: 'TEST',
  });
  const fastParts = partitionSeriesScenes(fastScenes, {
    seriesSplitEnabled: false,
    seriesMaxDurationSec: 60,
    ctaEnabled: true,
    ctaText: 'Follow',
    ctaDuration: 2.7,
    infiniteLoopEnabled: false,
    hookText: 'TEST',
  });

  const slowSummary = computeEstimatedExportSummary({
    seriesParts: slowParts,
    voiceMode: 'builtin-tts',
    ttsRate: 0.8,
    piperSpeed: 1.0,
  });
  const fastSummary = computeEstimatedExportSummary({
    seriesParts: fastParts,
    voiceMode: 'piper-onnx',
    ttsRate: 0.8,
    piperSpeed: 1.4,
  });

  assert.ok(slowSummary.totalDurationSec > fastSummary.totalDurationSec);
  assert.equal(slowSummary.voiceSpeed, 0.8);
  assert.equal(slowSummary.usesSpeechSpeed, true);
  assert.equal(fastSummary.voiceSpeed, 1.4);
  assert.equal(fastSummary.partCount, 1);

  const audioSummary = computeEstimatedExportSummary({
    seriesParts: [...slowParts, ...fastParts],
    voiceMode: 'single-audio',
    ttsRate: 0.8,
    piperSpeed: 1.4,
  });
  assert.equal(audioSummary.partCount, 2);
  assert.equal(audioSummary.usesSpeechSpeed, false);
  assert.equal(
    audioSummary.totalDurationSec,
    Number((slowSummary.totalDurationSec + fastSummary.totalDurationSec).toFixed(1))
  );
});

test('computeSubtitleWordRenderState drives word-by-word karaoke fillProgress and Pop-in / Slide-up / Typewriter effects', () => {
  // Mid-word karaoke progress
  const midNone = computeSubtitleWordRenderState({
    wordStart: 1.0,
    wordEnd: 2.0,
    pageStart: 0.5,
    safeTime: 1.5,
    wordIndexInPage: 2,
    totalChars: 6,
    isKeyword: false,
    isStaticCaption: false,
    animation: 'none',
  });
  assert.equal(midNone.isSpoken, true);
  assert.equal(midNone.isCurrent, true);
  assert.equal(midNone.fillProgress, 0.5);
  assert.ok(midNone.scale > 1.0);
  assert.equal(midNone.visibleCharCount, null);

  // Pop-in overshoots shortly after wordStart then settles
  const popPeak = computeSubtitleWordRenderState({
    wordStart: 1.0,
    wordEnd: 1.8,
    pageStart: 0.5,
    safeTime: 1.12,
    wordIndexInPage: 1,
    totalChars: 5,
    isKeyword: true,
    isStaticCaption: false,
    animation: 'pop-in',
  });
  const popSettled = computeSubtitleWordRenderState({
    wordStart: 1.0,
    wordEnd: 1.8,
    pageStart: 0.5,
    safeTime: 1.5,
    wordIndexInPage: 1,
    totalChars: 5,
    isKeyword: true,
    isStaticCaption: false,
    animation: 'pop-in',
  });
  assert.ok(popPeak.scale > 1.1);
  assert.ok(popPeak.scale > popSettled.scale);
  assert.equal(popSettled.alpha, 1);

  // Slide-up transitions offsetYFrac down to 0
  const slideStart = computeSubtitleWordRenderState({
    wordStart: 1.0,
    wordEnd: 1.8,
    pageStart: 1.0,
    safeTime: 1.0,
    wordIndexInPage: 0,
    totalChars: 4,
    isKeyword: false,
    isStaticCaption: false,
    animation: 'slide-up',
  });
  const slideDone = computeSubtitleWordRenderState({
    wordStart: 1.0,
    wordEnd: 1.8,
    pageStart: 1.0,
    safeTime: 1.35,
    wordIndexInPage: 0,
    totalChars: 4,
    isKeyword: false,
    isStaticCaption: false,
    animation: 'slide-up',
  });
  assert.ok(slideStart.offsetYFrac > slideDone.offsetYFrac);
  assert.equal(slideDone.offsetYFrac, 0);
  assert.equal(slideDone.alpha, 1);

  // Typewriter reveals characters progressively synced to wordStart..wordEnd
  const twBefore = computeSubtitleWordRenderState({
    wordStart: 1.0,
    wordEnd: 2.0,
    pageStart: 0.0,
    safeTime: 0.8,
    wordIndexInPage: 2,
    totalChars: 8,
    isKeyword: false,
    isStaticCaption: false,
    animation: 'typewriter',
  });
  const twHalf = computeSubtitleWordRenderState({
    wordStart: 1.0,
    wordEnd: 2.0,
    pageStart: 0.0,
    safeTime: 1.5,
    wordIndexInPage: 2,
    totalChars: 8,
    isKeyword: false,
    isStaticCaption: false,
    animation: 'typewriter',
  });
  const twEnd = computeSubtitleWordRenderState({
    wordStart: 1.0,
    wordEnd: 2.0,
    pageStart: 0.0,
    safeTime: 2.1,
    wordIndexInPage: 2,
    totalChars: 8,
    isKeyword: false,
    isStaticCaption: false,
    animation: 'typewriter',
  });
  assert.equal(twBefore.visibleCharCount, 0);
  assert.equal(twBefore.alpha, 0);
  assert.equal(twHalf.visibleCharCount, 4);
  assert.equal(twEnd.visibleCharCount, 8);
});

test('clamp and resolve px font sizes for subtitle and hook across explicit px and legacy scale', () => {
  assert.equal(clampSubtitleFontPx(5), 20);
  assert.equal(clampSubtitleFontPx(250), 110);
  assert.equal(clampSubtitleFontPx(64.4), 64);
  assert.equal(clampHookFontPx(10), 18);
  assert.equal(clampHookFontPx(180), 100);
  assert.equal(clampHookFontPx(58.2), 58);

  assert.equal(
    resolveSubtitleFontPx({ subtitlePreset: 'gold-serif', subtitleScale: 1.0, subtitleFontSizePx: 72 }),
    72
  );
  assert.equal(
    resolveSubtitleFontPx({ subtitlePreset: 'gold-serif', subtitleScale: 1.5, subtitleFontSizePx: undefined }),
    81
  );
  assert.equal(
    resolveHookFontPx({ hookScale: 1.0, hookFontSizePx: 66 }),
    66
  );
  assert.equal(
    resolveHookFontPx({ hookScale: 1.25, hookFontSizePx: undefined }),
    55
  );

  assert.equal(clampSubtitleLineHeightPx(10), 22);
  assert.equal(clampSubtitleLineHeightPx(250), 160);
  assert.equal(clampSubtitleLineHeightPx(68.4), 68);
  assert.equal(
    resolveSubtitleLineHeightPx({
      subtitlePreset: 'gold-serif',
      subtitleScale: 1.0,
      subtitleFontSizePx: 40,
      subtitleLineHeightPx: undefined,
    }),
    54
  );
  assert.equal(
    resolveSubtitleLineHeightPx({
      subtitlePreset: 'gold-serif',
      subtitleScale: 1.0,
      subtitleFontSizePx: 40,
      subtitleLineHeightPx: 76,
    }),
    76
  );
});
