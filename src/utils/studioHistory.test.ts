import test from 'node:test';
import assert from 'node:assert/strict';
import type { ViralSettings } from '../types/studio';
import {
  areStudioSnapshotsEqual,
  commitStudioHistory,
  createStudioHistoryState,
  redoStudioHistory,
  STUDIO_HISTORY_MAX_ENTRIES,
  undoStudioHistory,
  type StudioUndoSnapshot,
} from './studioHistory';

function makeSettings(overrides: Partial<ViralSettings> = {}): ViralSettings {
  return {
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
    hookDuration: 4,
    hookAlwaysVisible: false,
    hookStyle: 'capcut-dark-gold',
    hookScale: 1,
    hookPosition: 'top',
    hookY: 0.11,
    ctaEnabled: true,
    ctaText: 'CTA',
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
    watermarkText: '@Kenh',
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
    authorText: '— Tác giả',
    visualizerEnabled: false,
    visualizerStyle: 'bars',
    readingPaceCheckEnabled: false,
    ...overrides,
  };
}

function makeSnapshot(
  scriptText: string,
  settingsOverrides: Partial<ViralSettings> = {},
  sceneOrder: number[] = []
): StudioUndoSnapshot {
  return {
    scriptText,
    settings: makeSettings(settingsOverrides),
    sceneOrder,
  };
}

test('commitStudioHistory, undoStudioHistory, and redoStudioHistory restore script and design settings accurately', () => {
  const initial = makeSnapshot('Câu 1', { colorMood: 'vintage-amber' }, [0, 1]);
  let history = createStudioHistoryState(initial);

  // Discrete change (e.g. Phối nhanh)
  history = commitStudioHistory(
    history,
    makeSnapshot('Câu 1', { colorMood: 'noir-bw', subtitleFont: 'montserrat' }, [0, 1]),
    { source: 'discrete', now: 1000 }
  );
  // Script clear
  history = commitStudioHistory(
    history,
    makeSnapshot('', { colorMood: 'noir-bw', subtitleFont: 'montserrat' }, []),
    { source: 'discrete', now: 2000 }
  );

  assert.equal(history.past.length, 2);
  assert.equal(history.present.scriptText, '');

  const u1 = undoStudioHistory(history);
  assert.ok(u1.restored);
  assert.equal(u1.restored.scriptText, 'Câu 1');
  assert.equal(u1.restored.settings.colorMood, 'noir-bw');

  const u2 = undoStudioHistory(u1.state);
  assert.ok(u2.restored);
  assert.equal(u2.restored.settings.colorMood, 'vintage-amber');
  assert.equal(u2.state.past.length, 0);
  assert.equal(u2.state.future.length, 2);

  // Redo back forward
  const r1 = redoStudioHistory(u2.state);
  assert.ok(r1.restored);
  assert.equal(r1.restored.settings.colorMood, 'noir-bw');

  // New branch edit clears future stack
  const branched = commitStudioHistory(
    r1.state,
    makeSnapshot('Câu mới', { colorMood: 'moody-teal' }, [0]),
    { source: 'discrete', now: 3000 }
  );
  assert.equal(branched.future.length, 0);
  assert.equal(branched.present.scriptText, 'Câu mới');
});

test('commitStudioHistory coalesces rapid typing bursts and deduplicates no-op snapshots', () => {
  const s0 = makeSnapshot('A');
  let history = createStudioHistoryState(s0);

  // First keystroke starts a new past entry
  history = commitStudioHistory(history, makeSnapshot('AB'), {
    source: 'typing',
    now: 1000,
    coalesceMs: 450,
  });
  // Rapid subsequent keystrokes within 450ms coalesce into the same undo step
  history = commitStudioHistory(history, makeSnapshot('ABC'), {
    source: 'typing',
    now: 1150,
    coalesceMs: 450,
  });
  history = commitStudioHistory(history, makeSnapshot('ABCD'), {
    source: 'typing',
    now: 1300,
    coalesceMs: 450,
  });
  assert.equal(history.past.length, 1);
  assert.equal(history.present.scriptText, 'ABCD');

  // Duplicate snapshot does not push
  const same = commitStudioHistory(history, makeSnapshot('ABCD'), {
    source: 'discrete',
    now: 2000,
  });
  assert.equal(same, history);
  assert.equal(areStudioSnapshotsEqual(s0, makeSnapshot('A')), true);

  // Typing after pause creates a new undo step
  history = commitStudioHistory(history, makeSnapshot('ABCDE'), {
    source: 'typing',
    now: 2200,
    coalesceMs: 450,
  });
  assert.equal(history.past.length, 2);
});

test('commitStudioHistory respects STUDIO_HISTORY_MAX_ENTRIES cap', () => {
  let history = createStudioHistoryState(makeSnapshot('line-0'));
  for (let i = 1; i <= STUDIO_HISTORY_MAX_ENTRIES + 15; i++) {
    history = commitStudioHistory(history, makeSnapshot(`line-${i}`), {
      source: 'discrete',
      now: i * 1000,
    });
  }
  assert.equal(history.past.length, STUDIO_HISTORY_MAX_ENTRIES);
});
