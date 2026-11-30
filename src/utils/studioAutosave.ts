import {
  ASPECT_RATIOS,
  ATMOSPHERE_EFFECTS,
  COLOR_FILTERS,
  FILM_OVERLAY_FILTERS,
  SUBTITLE_ANIMATIONS,
  TRANSITION_STYLES,
  WATERMARK_POSITIONS,
  type ViralSettings,
} from '../types/studio';
import {
  clampHookFontPx,
  clampSubtitleFontPx,
  clampSubtitleLineHeightPx,
  clampWatermarkX,
  clampWatermarkY,
  resolveHookFontPx,
  resolveSubtitleFontPx,
} from './sceneEngine';
import { isValidVideoFontKey } from './studioFonts';

export const STUDIO_AUTOSAVE_STORAGE_KEY = 'daoly_studio_autosave_v1';
export const STUDIO_AUTOSAVE_VERSION = 1;
export const FULL_PROJECT_JSON_FORMAT = 'daoly-full-project-v1';

const VALID_ASPECT_RATIOS = new Set<string>(Object.keys(ASPECT_RATIOS));
const VALID_SUBTITLE_ANIMATIONS = new Set<string>(SUBTITLE_ANIMATIONS.map((a) => a.key));
const VALID_TRANSITION_STYLES = new Set<string>(TRANSITION_STYLES.map((t) => t.key));
const VALID_COLOR_FILTERS = new Set<string>(COLOR_FILTERS.map((c) => c.key));
const VALID_ATMOSPHERE_EFFECTS = new Set<string>(ATMOSPHERE_EFFECTS.map((a) => a.key));
const VALID_FILM_OVERLAYS = new Set<string>(FILM_OVERLAY_FILTERS.map((f) => f.key));
const VALID_WATERMARK_POSITIONS = new Set<string>(WATERMARK_POSITIONS.map((w) => w.key));
const FONT_SETTING_KEYS = new Set<string>([
  'subtitleFont',
  'englishFont',
  'hookFont',
  'authorFont',
  'chromeFont',
]);

export interface StudioAutosaveInput {
  scriptText: string;
  settings: ViralSettings;
  ttsRate: number;
  ttsPitch: number;
  selectedTtsUri: string;
  piperSpeed: number;
  piperCustomNoiseScale: number;
  piperCustomNoiseW: number;
  selectedPiperModelId: string;
  selectedPiperSpeakerId: number;
  selectedBgmId: string;
  selectedSingleVoiceId: string;
  selectedVoiceFolder: string;
  useGeminiScriptMode: boolean;
  sceneOrder: number[];
  activePresetName: string;
}

export interface StudioAutosaveState extends StudioAutosaveInput {
  version: number;
  updatedAt: number;
}

function clampFinite(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, value));
}

function sanitizeSceneOrder(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<number>();
  const out: number[] = [];
  for (const item of value) {
    if (typeof item === 'number' && Number.isInteger(item) && item >= 0 && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

/**
 * Merges persisted partial settings onto `defaultSettings` while ensuring each field
 * matches the primitive type of the default schema so corrupted storage never crashes renders.
 */
export function sanitizePersistedSettings(
  raw: unknown,
  defaultSettings: ViralSettings
): ViralSettings {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...defaultSettings };
  }

  const candidate = raw as Record<string, unknown>;
  const merged: Record<string, unknown> = { ...defaultSettings };

  for (const [key, defaultVal] of Object.entries(defaultSettings)) {
    const nextVal = candidate[key];
    if (nextVal === undefined || nextVal === null) continue;
    if (typeof defaultVal === 'boolean' && typeof nextVal === 'boolean') {
      merged[key] = nextVal;
    } else if (
      typeof defaultVal === 'number' &&
      typeof nextVal === 'number' &&
      Number.isFinite(nextVal)
    ) {
      if (key === 'transitionDurationSec') {
        merged[key] = Math.max(0.25, Math.min(1.2, nextVal));
      } else if (key === 'watermarkX') {
        merged[key] = clampWatermarkX(nextVal, defaultSettings.watermarkX);
      } else if (key === 'watermarkY') {
        merged[key] = clampWatermarkY(nextVal, defaultSettings.watermarkY);
      } else if (key === 'subtitleFontSizePx') {
        merged[key] = clampSubtitleFontPx(nextVal, defaultSettings.subtitleFontSizePx ?? 54);
      } else if (key === 'hookFontSizePx') {
        merged[key] = clampHookFontPx(nextVal, defaultSettings.hookFontSizePx ?? 44);
      } else {
        merged[key] = nextVal;
      }
    } else if (typeof defaultVal === 'string' && typeof nextVal === 'string') {
      if (key === 'aspectRatio' && !VALID_ASPECT_RATIOS.has(nextVal)) {
        continue;
      }
      if (key === 'subtitleAnimation' && !VALID_SUBTITLE_ANIMATIONS.has(nextVal)) {
        continue;
      }
      if (key === 'transitionStyle' && !VALID_TRANSITION_STYLES.has(nextVal)) {
        continue;
      }
      if (key === 'colorMood' && !VALID_COLOR_FILTERS.has(nextVal)) {
        continue;
      }
      if (key === 'atmosphereEffect' && !VALID_ATMOSPHERE_EFFECTS.has(nextVal)) {
        continue;
      }
      if (key === 'filmOverlayFilter' && !VALID_FILM_OVERLAYS.has(nextVal)) {
        continue;
      }
      if (key === 'watermarkPosition' && !VALID_WATERMARK_POSITIONS.has(nextVal)) {
        continue;
      }
      if (key === 'photoComposeMode' && nextVal !== 'per-line' && nextVal !== 'combined') {
        continue;
      }
      if (key === 'photoExportFormat' && nextVal !== 'png' && nextVal !== 'jpeg') {
        continue;
      }
      if (FONT_SETTING_KEYS.has(key) && !isValidVideoFontKey(nextVal)) {
        continue;
      }
      merged[key] = nextVal;
    }
  }

  const typedMerged = merged as unknown as ViralSettings;

  if (typeof candidate.subtitleFontSizePx === 'number' && Number.isFinite(candidate.subtitleFontSizePx)) {
    typedMerged.subtitleFontSizePx = clampSubtitleFontPx(
      candidate.subtitleFontSizePx,
      defaultSettings.subtitleFontSizePx ?? 54
    );
  } else if (typeof candidate.subtitleScale === 'number' && Number.isFinite(candidate.subtitleScale)) {
    typedMerged.subtitleFontSizePx = resolveSubtitleFontPx({
      subtitlePreset: typedMerged.subtitlePreset,
      subtitleScale: typedMerged.subtitleScale,
    });
  }

  if (typeof candidate.subtitleLineHeightPx === 'number' && Number.isFinite(candidate.subtitleLineHeightPx)) {
    typedMerged.subtitleLineHeightPx = clampSubtitleLineHeightPx(
      candidate.subtitleLineHeightPx,
      defaultSettings.subtitleLineHeightPx ?? 72
    );
  }

  if (typeof candidate.hookFontSizePx === 'number' && Number.isFinite(candidate.hookFontSizePx)) {
    typedMerged.hookFontSizePx = clampHookFontPx(
      candidate.hookFontSizePx,
      defaultSettings.hookFontSizePx ?? 44
    );
  } else if (typeof candidate.hookScale === 'number' && Number.isFinite(candidate.hookScale)) {
    typedMerged.hookFontSizePx = resolveHookFontPx({
      hookScale: typedMerged.hookScale,
    });
  }

  if (candidate.photoComposeMode === 'per-line' || candidate.photoComposeMode === 'combined') {
    typedMerged.photoComposeMode = candidate.photoComposeMode;
  }
  if (candidate.photoExportFormat === 'png' || candidate.photoExportFormat === 'jpeg') {
    typedMerged.photoExportFormat = candidate.photoExportFormat;
  }

  return typedMerged;
}

export function serializeStudioAutosave(
  input: StudioAutosaveInput,
  now = Date.now()
): string {
  const payload: StudioAutosaveState = {
    version: STUDIO_AUTOSAVE_VERSION,
    updatedAt: now,
    scriptText: input.scriptText,
    settings: input.settings,
    ttsRate: input.ttsRate,
    ttsPitch: input.ttsPitch,
    selectedTtsUri: input.selectedTtsUri,
    piperSpeed: input.piperSpeed,
    piperCustomNoiseScale: input.piperCustomNoiseScale,
    piperCustomNoiseW: input.piperCustomNoiseW,
    selectedPiperModelId: input.selectedPiperModelId,
    selectedPiperSpeakerId: input.selectedPiperSpeakerId,
    selectedBgmId: input.selectedBgmId,
    selectedSingleVoiceId: input.selectedSingleVoiceId,
    selectedVoiceFolder: input.selectedVoiceFolder,
    useGeminiScriptMode: input.useGeminiScriptMode,
    sceneOrder: sanitizeSceneOrder(input.sceneOrder),
    activePresetName: input.activePresetName,
  };
  return JSON.stringify(payload);
}

export function parseStudioAutosave(
  rawJson: string | null,
  defaults: StudioAutosaveInput
): StudioAutosaveState | null {
  if (!rawJson || typeof rawJson !== 'string') return null;

  try {
    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }

    const scriptText =
      typeof parsed.scriptText === 'string' ? parsed.scriptText : defaults.scriptText;

    const settings = sanitizePersistedSettings(parsed.settings, defaults.settings);

    return {
      version:
        typeof parsed.version === 'number' && Number.isFinite(parsed.version)
          ? parsed.version
          : STUDIO_AUTOSAVE_VERSION,
      updatedAt:
        typeof parsed.updatedAt === 'number' && Number.isFinite(parsed.updatedAt)
          ? parsed.updatedAt
          : 0,
      scriptText,
      settings,
      ttsRate: clampFinite(parsed.ttsRate, 0.5, 2.0, defaults.ttsRate),
      ttsPitch: clampFinite(parsed.ttsPitch, 0.5, 2.0, defaults.ttsPitch),
      selectedTtsUri:
        typeof parsed.selectedTtsUri === 'string'
          ? parsed.selectedTtsUri
          : defaults.selectedTtsUri,
      piperSpeed: clampFinite(parsed.piperSpeed, 0.5, 2.0, defaults.piperSpeed),
      piperCustomNoiseScale: clampFinite(
        parsed.piperCustomNoiseScale,
        0.1,
        1.5,
        defaults.piperCustomNoiseScale
      ),
      piperCustomNoiseW: clampFinite(
        parsed.piperCustomNoiseW,
        0.1,
        1.5,
        defaults.piperCustomNoiseW
      ),
      selectedPiperModelId:
        typeof parsed.selectedPiperModelId === 'string'
          ? parsed.selectedPiperModelId
          : defaults.selectedPiperModelId,
      selectedPiperSpeakerId:
        typeof parsed.selectedPiperSpeakerId === 'number' &&
        Number.isInteger(parsed.selectedPiperSpeakerId) &&
        parsed.selectedPiperSpeakerId >= 0
          ? parsed.selectedPiperSpeakerId
          : defaults.selectedPiperSpeakerId,
      selectedBgmId:
        typeof parsed.selectedBgmId === 'string' && parsed.selectedBgmId.length > 0
          ? parsed.selectedBgmId
          : defaults.selectedBgmId,
      selectedSingleVoiceId:
        typeof parsed.selectedSingleVoiceId === 'string'
          ? parsed.selectedSingleVoiceId
          : defaults.selectedSingleVoiceId,
      selectedVoiceFolder:
        typeof parsed.selectedVoiceFolder === 'string'
          ? parsed.selectedVoiceFolder
          : defaults.selectedVoiceFolder,
      useGeminiScriptMode:
        typeof parsed.useGeminiScriptMode === 'boolean'
          ? parsed.useGeminiScriptMode
          : defaults.useGeminiScriptMode,
      sceneOrder: sanitizeSceneOrder(parsed.sceneOrder),
      activePresetName:
        typeof parsed.activePresetName === 'string'
          ? parsed.activePresetName
          : defaults.activePresetName,
    };
  } catch {
    return null;
  }
}

export function loadStudioAutosaveFromStorage(
  storage: Pick<Storage, 'getItem'> | undefined | null,
  defaults: StudioAutosaveInput
): StudioAutosaveState | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(STUDIO_AUTOSAVE_STORAGE_KEY);
    return parseStudioAutosave(raw, defaults);
  } catch {
    return null;
  }
}

export function saveStudioAutosaveToStorage(
  storage: Pick<Storage, 'setItem'> | undefined | null,
  input: StudioAutosaveInput
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(STUDIO_AUTOSAVE_STORAGE_KEY, serializeStudioAutosave(input));
    return true;
  } catch {
    return false;
  }
}

export function serializeFullProjectJson(
  input: StudioAutosaveInput,
  now = Date.now()
): string {
  const payload = {
    format: FULL_PROJECT_JSON_FORMAT,
    version: STUDIO_AUTOSAVE_VERSION,
    exportedAt: now,
    ...input,
    sceneOrder: sanitizeSceneOrder(input.sceneOrder),
  };
  return JSON.stringify(payload, null, 2);
}

export function parseFullProjectJson(
  rawJson: string | null,
  defaults: StudioAutosaveInput
): StudioAutosaveState | null {
  if (!rawJson || typeof rawJson !== 'string') return null;
  try {
    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }
    // Require either our project format marker or a scriptText field so random JSON files aren't silently loaded
    const hasFormat = parsed.format === FULL_PROJECT_JSON_FORMAT;
    const hasProjectShape = typeof parsed.scriptText === 'string' && typeof parsed.settings === 'object';
    if (!hasFormat && !hasProjectShape) {
      return null;
    }
    return parseStudioAutosave(rawJson, defaults);
  } catch {
    return null;
  }
}
