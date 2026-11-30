import test from 'node:test';
import assert from 'node:assert/strict';
import type { ViralSettings } from '../types/studio';
import {
  STUDIO_AUTOSAVE_STORAGE_KEY,
  loadStudioAutosaveFromStorage,
  parseStudioAutosave,
  saveStudioAutosaveToStorage,
  serializeStudioAutosave,
  type StudioAutosaveInput,
} from './studioAutosave';

const BASE_SETTINGS: ViralSettings = {
  aspectRatio: '9:16',
  secondAspectRatio: 'none',
  layoutMode: 'fullscreen',
  colorMood: 'vintage-amber',
  atmosphereEffect: 'golden-dust',
  transitionStyle: 'fade',
  transitionDurationSec: 0.45,
  introSfx: 'none',
  hideFlowWatermark: true,
  hideFlowWatermarkPct: 0.14,
  bilingualEnabled: false,
  infiniteLoopEnabled: false,
  antiShadowbanEnabled: true,
  seriesSplitEnabled: false,
  seriesMaxDurationSec: 45,
  hookEnabled: true,
  hookText: 'TIÊU ĐỀ MẪU',
  hookDuration: 4.0,
  hookAlwaysVisible: false,
  hookStyle: 'capcut-dark-gold',
  hookScale: 1.0,
  hookPosition: 'top',
  hookY: 0.11,
  ctaEnabled: true,
  ctaText: 'Thả tim & Follow',
  ctaDuration: 2.7,
  captionMode: 'karaoke',
  subtitleAnimation: 'none',
  subtitlePreset: 'gold-serif',
  subtitleBoxStyle: 'none',
  subtitleScale: 1.0,
  subtitleY: 0.72,
  subtitleFont: 'auto',
  englishFont: 'auto',
  hookFont: 'auto',
  authorFont: 'auto',
  chromeFont: 'auto',
  progressBarStyle: 'gold-bottom',
  watermarkText: '@TramCamXuc',
  watermarkPosition: 'bottom-center',
  watermarkX: 0.5,
  watermarkY: 0.95,
  darkOverlay: 0.42,
  pauseBetweenScenes: 0.45,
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

const BASE_DEFAULTS: StudioAutosaveInput = {
  scriptText: 'Câu mặc định 1\nCâu mặc định 2',
  settings: BASE_SETTINGS,
  ttsRate: 0.94,
  ttsPitch: 0.95,
  selectedTtsUri: '',
  piperSpeed: 1.0,
  piperCustomNoiseScale: 0.667,
  piperCustomNoiseW: 0.8,
  selectedPiperModelId: '',
  selectedPiperSpeakerId: 0,
  selectedBgmId: 'builtin-piano',
  selectedSingleVoiceId: '',
  selectedVoiceFolder: '',
  useGeminiScriptMode: false,
  sceneOrder: [],
  activePresetName: '',
};

test('serializeStudioAutosave and parseStudioAutosave round-trip script, title, settings, and voice parameters', () => {
  const modified: StudioAutosaveInput = {
    ...BASE_DEFAULTS,
    scriptText: 'Sống chậm lại một chút.\nNghe lòng mình bình yên.',
    settings: {
      ...BASE_SETTINGS,
      aspectRatio: '16:9',
      subtitleAnimation: 'typewriter',
      hookText: 'ĐỪNG VỘI BỎ CUỘC',
      bilingualEnabled: true,
      subtitleFont: 'be-vietnam-pro',
      englishFont: 'playfair-display',
      hookFont: 'oswald',
      authorFont: 'dancing-script',
      chromeFont: 'jetbrains-mono',
      exportQuality: '720p',
      bgmVolume: 0.35,
    },
    ttsRate: 1.15,
    piperSpeed: 0.9,
    selectedBgmId: 'builtin-rain',
    useGeminiScriptMode: true,
    sceneOrder: [1, 0],
    activePresetName: 'Kênh Triết Lý',
  };

  const raw = serializeStudioAutosave(modified, 123456);
  const restored = parseStudioAutosave(raw, BASE_DEFAULTS);

  assert.ok(restored);
  assert.equal(restored.updatedAt, 123456);
  assert.equal(restored.scriptText, modified.scriptText);
  assert.equal(restored.settings.aspectRatio, '16:9');
  assert.equal(restored.settings.subtitleAnimation, 'typewriter');
  assert.equal(restored.settings.hookText, 'ĐỪNG VỘI BỎ CUỘC');
  assert.equal(restored.settings.bilingualEnabled, true);
  assert.equal(restored.settings.subtitleFont, 'be-vietnam-pro');
  assert.equal(restored.settings.englishFont, 'playfair-display');
  assert.equal(restored.settings.hookFont, 'oswald');
  assert.equal(restored.settings.authorFont, 'dancing-script');
  assert.equal(restored.settings.chromeFont, 'jetbrains-mono');
  assert.equal(restored.settings.exportQuality, '720p');
  assert.equal(restored.settings.bgmVolume, 0.35);
  assert.equal(restored.ttsRate, 1.15);
  assert.equal(restored.piperSpeed, 0.9);
  assert.equal(restored.selectedBgmId, 'builtin-rain');
  assert.equal(restored.useGeminiScriptMode, true);
  assert.deepEqual(restored.sceneOrder, [1, 0]);
  assert.equal(restored.activePresetName, 'Kênh Triết Lý');
});

test('parseStudioAutosave handles corrupted JSON, preserves intentional empty scriptText, and clamps out-of-range numbers', () => {
  assert.equal(parseStudioAutosave('{bad json', BASE_DEFAULTS), null);
  assert.equal(parseStudioAutosave(null, BASE_DEFAULTS), null);

  const partialRaw = JSON.stringify({
    scriptText: '',
    settings: {
      aspectRatio: '4:5',
      subtitleAnimation: 'bogus-fx',
      subtitleFont: 'unknown-font-name',
      englishFont: 'cormorant-garamond',
      bilingualEnabled: 'invalid-type',
      hookText: 999,
    },
    ttsRate: 9.5,
    piperSpeed: 0.1,
    sceneOrder: [2, -1, 2, 'bad', 0],
  });

  const restored = parseStudioAutosave(partialRaw, BASE_DEFAULTS);
  assert.ok(restored);
  assert.equal(restored.scriptText, '');
  assert.equal(restored.settings.aspectRatio, '4:5');
  assert.equal(restored.settings.subtitleAnimation, 'none');
  assert.equal(restored.settings.subtitleFont, 'auto');
  assert.equal(restored.settings.englishFont, 'cormorant-garamond');
  assert.equal(restored.settings.bilingualEnabled, BASE_SETTINGS.bilingualEnabled);
  assert.equal(restored.settings.hookText, BASE_SETTINGS.hookText);
  assert.equal(restored.ttsRate, 2.0);
  assert.equal(restored.piperSpeed, 0.5);
  assert.deepEqual(restored.sceneOrder, [2, 0]);
});

test('saveStudioAutosaveToStorage and loadStudioAutosaveFromStorage persist and recover safely without throwing on quota errors', () => {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, val: string) => {
      store.set(key, val);
    },
  };

  const saved = saveStudioAutosaveToStorage(mockStorage, {
    ...BASE_DEFAULTS,
    scriptText: 'Kịch bản tự động lưu.',
  });
  assert.equal(saved, true);
  assert.ok(store.has(STUDIO_AUTOSAVE_STORAGE_KEY));

  const loaded = loadStudioAutosaveFromStorage(mockStorage, BASE_DEFAULTS);
  assert.ok(loaded);
  assert.equal(loaded.scriptText, 'Kịch bản tự động lưu.');

  const throwingStorage = {
    setItem: () => {
      throw new Error('QuotaExceededError');
    },
  };
  assert.equal(saveStudioAutosaveToStorage(throwingStorage, BASE_DEFAULTS), false);
});

test('serializeFullProjectJson and parseFullProjectJson export/restore entire project safely', async () => {
  const { serializeFullProjectJson, parseFullProjectJson, FULL_PROJECT_JSON_FORMAT } = await import('./studioAutosave.ts');
  const projectJson = serializeFullProjectJson(
    {
      ...BASE_DEFAULTS,
      scriptText: 'Bài học 1\nBài học 2',
      settings: {
        ...BASE_SETTINGS,
        transitionStyle: 'zoom-dissolve',
        transitionDurationSec: 0.7,
      },
      sceneOrder: [1, 0],
    },
    999888
  );
  assert.ok(projectJson.includes(FULL_PROJECT_JSON_FORMAT));

  const restored = parseFullProjectJson(projectJson, BASE_DEFAULTS);
  assert.ok(restored);
  assert.equal(restored.scriptText, 'Bài học 1\nBài học 2');
  assert.equal(restored.settings.transitionStyle, 'zoom-dissolve');
  assert.equal(restored.settings.transitionDurationSec, 0.7);
  assert.deepEqual(restored.sceneOrder, [1, 0]);

  assert.equal(parseFullProjectJson('{"hello":"world"}', BASE_DEFAULTS), null);
});

test('parseStudioAutosave persists, clamps, and migrates subtitleFontSizePx and hookFontSizePx', () => {
  const explicitRaw = serializeStudioAutosave({
    ...BASE_DEFAULTS,
    settings: {
      ...BASE_SETTINGS,
      subtitleFontSizePx: 74,
      subtitleLineHeightPx: 88,
      hookFontSizePx: 58,
    },
  });
  const explicitRestored = parseStudioAutosave(explicitRaw, BASE_DEFAULTS);
  assert.ok(explicitRestored);
  assert.equal(explicitRestored.settings.subtitleFontSizePx, 74);
  assert.equal(explicitRestored.settings.subtitleLineHeightPx, 88);
  assert.equal(explicitRestored.settings.hookFontSizePx, 58);

  const legacyRaw = JSON.stringify({
    scriptText: 'Kịch bản cũ',
    settings: {
      subtitlePreset: 'gold-serif',
      subtitleScale: 1.5,
      hookScale: 1.25,
    },
  });
  const legacyRestored = parseStudioAutosave(legacyRaw, BASE_DEFAULTS);
  assert.ok(legacyRestored);
  assert.equal(legacyRestored.settings.subtitleFontSizePx, 81);
  assert.equal(legacyRestored.settings.subtitleLineHeightPx, undefined);
  assert.equal(legacyRestored.settings.hookFontSizePx, 55);

  const outOfRangeRaw = JSON.stringify({
    scriptText: 'Test',
    settings: {
      subtitleFontSizePx: 300,
      subtitleLineHeightPx: 500,
      hookFontSizePx: 4,
    },
  });
  const clampedRestored = parseStudioAutosave(outOfRangeRaw, BASE_DEFAULTS);
  assert.ok(clampedRestored);
  assert.equal(clampedRestored.settings.subtitleFontSizePx, 110);
  assert.equal(clampedRestored.settings.subtitleLineHeightPx, 160);
  assert.equal(clampedRestored.settings.hookFontSizePx, 18);
});

