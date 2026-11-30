import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeScenesReadingPace,
  computeVisualizerFrameValues,
  CURATED_STYLE_COMBOS,
  OFFLINE_ENGLISH_HOOK_BANK,
  OFFLINE_QUOTE_TEMPLATES,
  parseChannelPresetJson,
  pickRandomCuratedStyleCombo,
  serializeChannelPresetJson,
  splitOverlongLine,
} from './offlineStudioExtras';
import type { SceneItem, ViralSettings } from '../types/studio';

const BASE_SETTINGS: ViralSettings = {
  aspectRatio: '9:16',
  secondAspectRatio: 'none',
  layoutMode: 'fullscreen',
  colorMood: 'natural',
  atmosphereEffect: 'none',
  transitionStyle: 'fade',
  transitionDurationSec: 0.45,
  introSfx: 'none',
  hideFlowWatermark: false,
  hideFlowWatermarkPct: 0.1,
  bilingualEnabled: false,
  infiniteLoopEnabled: false,
  antiShadowbanEnabled: true,
  seriesSplitEnabled: false,
  seriesMaxDurationSec: 45,
  hookEnabled: true,
  hookText: 'TEST HOOK',
  hookDuration: 4,
  hookAlwaysVisible: false,
  hookStyle: 'capcut-dark-gold',
  hookScale: 1,
  hookPosition: 'top',
  hookY: 0.11,
  ctaEnabled: false,
  ctaText: 'Follow',
  ctaDuration: 2.7,
  captionMode: 'karaoke',
  subtitleAnimation: 'none',
  subtitlePreset: 'gold-serif',
  subtitleBoxStyle: 'none',
  subtitleScale: 1,
  subtitleY: 0.72,
  subtitleFont: 'auto',
  englishFont: 'auto',
  hookFont: 'auto',
  authorFont: 'auto',
  chromeFont: 'auto',
  progressBarStyle: 'gold-bottom',
  watermarkText: '@test',
  watermarkPosition: 'bottom-center',
  watermarkX: 0.5,
  watermarkY: 0.95,
  darkOverlay: 0.35,
  pauseBetweenScenes: 0.5,
  exportThumbnail: true,
  exportQuality: '1080p',
  filmGrainEnabled: true,
  filmOverlayFilter: 'film-grain',
  letterboxEnabled: false,
  kenBurnsEnabled: true,
  denoiseVoiceEnabled: false,
  normalizeVoiceEnabled: true,
  normalizeVoiceTargetDb: -16,
  bgmVolume: 0.18,
  bgmStartOffset: 0,
  ambientSoundEnabled: false,
  ambientSoundType: 'rain',
  ambientSoundVolume: 0.16,
  authorAttributionEnabled: false,
  authorText: '— Cổ nhân',
  visualizerEnabled: false,
  visualizerStyle: 'bars',
  readingPaceCheckEnabled: false,
};

test('OFFLINE_QUOTE_TEMPLATES has valid multi-scene templates across categories including Tâm sự 2 người: Anh & Em and English US/UK', () => {
  assert.ok(OFFLINE_QUOTE_TEMPLATES.length >= 8);
  for (const tpl of OFFLINE_QUOTE_TEMPLATES) {
    assert.ok(tpl.hook.length > 4);
    assert.ok(tpl.lines.length >= 3);
    assert.ok(tpl.author.length > 0);
  }

  const twoPersonTemplates = OFFLINE_QUOTE_TEMPLATES.filter(
    (tpl) => tpl.topic === 'two-person'
  );
  assert.ok(twoPersonTemplates.length >= 1);
  const bondTpl = twoPersonTemplates[0];
  assert.ok(bondTpl.title.includes('Tâm sự 2 người: Anh & Em'));
  assert.ok(
    bondTpl.lines.some((line) => /^Em à,/i.test(line) && /\banh\b/i.test(line))
  );
  assert.ok(
    bondTpl.lines.some((line) => /^Anh à,/i.test(line) && /\bem\b/i.test(line))
  );
  assert.ok(
    bondTpl.lines.every(
      (line) => /\banh\b/i.test(line) && /\bem\b/i.test(line)
    )
  );

  const enTemplates = OFFLINE_QUOTE_TEMPLATES.filter(
    (tpl) => tpl.topic === 'english-global'
  );
  assert.ok(enTemplates.length >= 5);
  assert.ok(OFFLINE_ENGLISH_HOOK_BANK.length >= 10);
  assert.ok(CURATED_STYLE_COMBOS.some((c) => c.id === 'us-minimal-noir'));
});

test('analyzeScenesReadingPace flags fast or overlong scenes accurately for both Vietnamese and English WPM', () => {
  const mkScene = (index: number, wordCount: number, duration: number, prefix = 'từ'): SceneItem => ({
    index,
    rawText: Array.from({ length: wordCount }, (_, i) => `${prefix}${i}`).join(' '),
    text: Array.from({ length: wordCount }, (_, i) => `${prefix}${i}`).join(' '),
    englishText: '',
    media: { id: 'm1', name: 'm1', url: 'x', kind: 'image' },
    audioStartOffset: 0,
    audioDuration: duration,
    startTime: 0,
    endTime: duration,
    duration,
    kenBurnsMode: 0,
    words: Array.from({ length: wordCount }, (_, i) => ({
      word: `${prefix}${i}`,
      isKeyword: false,
      start: (i / wordCount) * duration,
      end: ((i + 1) / wordCount) * duration,
    })),
  });

  const summary = analyzeScenesReadingPace([
    mkScene(0, 10, 4.0), // 2.5 wps -> comfortable
    mkScene(1, 22, 6.0), // > 19 words -> too-fast
    mkScene(2, 16, 4.0), // 4.0 wps -> brisk
  ]);

  assert.equal(summary.isEnglish, false);
  assert.equal(summary.items[0].level, 'comfortable');
  assert.equal(summary.items[1].level, 'too-fast');
  assert.equal(summary.items[2].level, 'brisk');
  assert.equal(summary.tooFastCount, 1);
  assert.equal(summary.briskCount, 1);

  const enSummary = analyzeScenesReadingPace([
    mkScene(0, 10, 4.0, 'calm'), // 2.5 wps = 150 WPM -> comfortable
    mkScene(1, 18, 6.0, 'calm'), // > 17 words -> too-fast
    mkScene(2, 14, 4.0, 'calm'), // 3.5 wps = 210 WPM -> brisk
  ], { isEnglish: true });

  assert.equal(enSummary.isEnglish, true);
  assert.equal(enSummary.items[0].level, 'comfortable');
  assert.equal(enSummary.items[0].wordsPerMin, 150);
  assert.equal(enSummary.items[1].level, 'too-fast');
  assert.equal(enSummary.items[2].level, 'brisk');
  assert.ok(enSummary.averageWpm >= 150);
});

test('splitOverlongLine breaks Vietnamese and bilingual lines cleanly', () => {
  const splitVi = splitOverlongLine(
    'Đừng bao giờ giải thích bản thân với người không muốn hiểu bạn, hãy giữ bình yên.'
  );
  assert.ok(splitVi);
  assert.ok(splitVi[0].length > 5 && splitVi[1].length > 5);

  const splitBi = splitOverlongLine(
    'Sự im lặng đúng lúc, chính là câu trả lời mạnh mẽ nhất. | Silence at the right time, is the loudest answer.'
  );
  assert.ok(splitBi);
  assert.ok(splitBi[0].includes('|'));
  assert.ok(splitBi[1].includes('|'));
});

test('pickRandomCuratedStyleCombo picks a different harmonious style combo', () => {
  const combo = pickRandomCuratedStyleCombo(
    {
      colorMood: 'vintage-amber',
      layoutMode: 'fullscreen',
      subtitlePreset: 'gold-serif',
      hookStyle: 'capcut-dark-gold',
    },
    0.0
  );
  assert.notEqual(combo.id, 'warm-philosopher');
  assert.ok(combo.patch.colorMood);
});

test('serializeChannelPresetJson and parseChannelPresetJson round-trip safely', () => {
  const json = serializeChannelPresetJson({
    name: 'Kênh Đạo Lý',
    ttsRate: 0.92,
    ttsPitch: 0.96,
    selectedBgmId: 'builtin-zen',
    settings: {
      ...BASE_SETTINGS,
      layoutMode: 'quote-card',
      ambientSoundEnabled: true,
      ambientSoundType: 'vinyl',
      visualizerEnabled: true,
    },
    updatedAt: 123456,
  });

  const parsed = parseChannelPresetJson(json, BASE_SETTINGS);
  assert.ok(parsed);
  assert.equal(parsed.name, 'Kênh Đạo Lý');
  assert.equal(parsed.settings.layoutMode, 'quote-card');
  assert.equal(parsed.settings.ambientSoundEnabled, true);
  assert.equal(parsed.settings.ambientSoundType, 'vinyl');
  assert.equal(parsed.settings.visualizerEnabled, true);
  assert.equal(parseChannelPresetJson('{bad json', BASE_SETTINGS), null);
});

test('computeVisualizerFrameValues outputs bounded deterministic values', () => {
  const sc: SceneItem = {
    index: 0,
    rawText: 'Xin chào',
    text: 'Xin chào',
    englishText: '',
    media: { id: 'm1', name: 'm1', url: 'x', kind: 'image' },
    audioStartOffset: 0,
    audioDuration: 2,
    startTime: 0,
    endTime: 2.5,
    duration: 2.5,
    kenBurnsMode: 0,
    words: [{ word: 'Xin', isKeyword: false, start: 0.2, end: 0.8 }],
  };

  const valsA = computeVisualizerFrameValues({
    timeSec: 0.5,
    activeScene: sc,
    hasBgm: true,
    barCount: 16,
  });
  const valsB = computeVisualizerFrameValues({
    timeSec: 0.5,
    activeScene: sc,
    hasBgm: true,
    barCount: 16,
  });

  assert.equal(valsA.length, 16);
  assert.deepEqual(valsA, valsB);
  for (const v of valsA) {
    assert.ok(v >= 0.08 && v <= 1);
  }
});
