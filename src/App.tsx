import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import JSZip from 'jszip';
import { BookmarkCheck, Cpu, FileText, Layers } from 'lucide-react';
import {
  ASPECT_RATIOS,
  TRENDING_MOODS,
  type AspectRatioKey,
  type ChannelPreset,
  type PiperEmotionKey,
  type SceneMediaAsset,
  type SpeechSegmentTiming,
  type StoredBgmItem,
  type StoredCustomFont,
  type StoredPiperModel,
  type StoredVoiceItem,
  type StudioMode,
  type TrendingMoodKey,
  type TrendingMusicItem,
  type ViralSettings,
  type VoiceLoudnessStats,
  type VoiceMode,
  type VoiceNormTargetDb,
} from './types/studio';
import {
  applySceneOrderToTimelineInputs,
  buildScenesTimeline,
  clampBgmStartOffset,
  cleanTextForTts,
  computeEstimatedExportSummary,
  extractHookAndScript,
  generateViralCaption,
  isIdentitySceneOrder,
  moveSceneOrderItem,
  naturalSortNames,
  parseBatchScripts,
  partitionSeriesScenes,
  reconcileSceneOrder,
  resolveHookFontPx,
  resolveSubtitleFontPx,
} from './utils/sceneEngine';
import type { GroundingSourceLink } from './utils/aiScriptParser';
import {
  decodeAudioAndEnvelope,
  fetchTrendingMusicOnline,
  generateVideoThumbnailUrl,
  getAudioContext,
  getAvailableTtsVoices,
  normalizeAudioBuffer,
  speakTextWithTts,
  stopTtsSpeech,
  synthesizeAmbientBgm,
  synthesizeAmbientSoundBuffer,
  synthesizeIntroSfxBuffer,
  type DecodedAudioInfo,
  type TtsVoiceOption,
} from './utils/audioEngine';
import {
  FREE_SCRIPT_DEFAULT_LINES,
  clampFreeScriptLineCount,
  composeFreeTrendingScript,
  computeScriptSignature,
  isValidFreeScriptTopicSelection,
  pickDistinctFreeTitle,
  type FreeScriptTopicSelection,
  type ScriptFormatKey,
} from './utils/freeScriptGenerator';
import {
  applyEnglishEndingToLines,
  applyEnglishToneToLine,
  formatEnglishHookByStyle,
  isValidEnglishEndingStyleKey,
  isValidEnglishHookStyleKey,
  isValidEnglishToneKey,
  isValidFirstPersonPronounKey,
  isValidScriptLanguageKey,
  transformEnglishHookToFirstPerson,
  transformEnglishLineToFirstPerson,
  transformVietnameseHookToFirstPerson,
  transformVietnameseLineToFirstPerson,
  type EnglishEndingStyleKey,
  type EnglishHookStyleKey,
  type EnglishToneKey,
  type FirstPersonPronounKey,
  type ScriptLanguageKey,
} from './utils/scriptPerspective';
import {
  parseChannelPresetJson,
  pickRandomCuratedStyleCombo,
  serializeChannelPresetJson,
  splitOverlongLine,
  type OfflineQuoteTemplate,
} from './utils/offlineStudioExtras';
import {
  deleteBgmItem,
  deleteChannelPresetFromVault,
  deleteCustomFont,
  deletePiperModel,
  deleteVoiceFolder,
  deleteVoiceItem,
  getAllBgms,
  getAllCustomFonts,
  getAllPiperModels,
  getAllVoices,
  getChannelPresets,
  saveBgmItem,
  saveChannelPresetToVault,
  saveCustomFont,
  savePiperModel,
  saveVoiceItems,
} from './utils/localVault';
import {
  PIPER_CACHE_DEFAULT_MAX_ENTRIES,
  PIPER_CACHE_DEFAULT_MAX_TOTAL_BYTES,
  buildPiperCacheKey,
  estimateAudioBufferBytes,
  evictPiperSession,
  nextPiperCacheAccessTime,
  pairPiperModelFiles,
  parsePiperConfig,
  prunePiperCacheLRU,
  purgePiperCacheByModelId,
  resolvePiperInferenceConfig,
  synthesizePiperSpeech,
  touchPiperCacheEntries,
  upsertPiperCacheEntry,
} from './utils/piperTtsEngine';
import {
  renderPhotoPostBlob,
  renderThumbnailBlob,
  renderVideoFrame,
  type MediaElement,
} from './utils/canvasRenderer';
import {
  buildPhotoExportFilename,
  buildPhotoPostSlides,
  buildPhotoZipFilename,
} from './utils/imagePostEngine';
import { exportStudioVideo } from './utils/videoExporter';
import {
  MEDIA_CACHE_CLEANUP_INTERVAL_MS,
  ObjectUrlRegistry,
  WeakMediaLifecycleManager,
  clearExpiredMediaCache as runClearExpiredMediaCache,
  collectActiveMediaUrls,
  disposeMediaElement,
  inspectMediaMemoryDebugSnapshot,
  pruneMapByAllowedKeys,
  pruneOrphanMediaOverrides,
  type ClearExpiredMediaCacheResult,
  type MediaMemoryDebugSnapshot,
} from './utils/mediaMemoryManager';
import {
  loadStudioAutosaveFromStorage,
  parseFullProjectJson,
  saveStudioAutosaveToStorage,
  serializeFullProjectJson,
  type StudioAutosaveInput,
  type StudioAutosaveState,
} from './utils/studioAutosave';
import {
  applyPolicySuggestionToScript,
  scanScriptForPlatformPolicy,
  type ScriptPolicyIssue,
} from './utils/scriptPolicyCheck';
import {
  autoPolishScriptForEngagement,
  evaluateScriptEngagementScore,
  generateThreeHookAngles,
  rewriteSingleScriptLine,
  type HookAngleOption,
} from './utils/scriptEnhancer';
import {
  detectCustomFontFormat,
  ensureStudioFontsLoaded,
  registerCustomFontFace,
  sanitizeCustomFontFamilyName,
  setActiveCustomFontsRegistry,
  toCustomFontKey,
} from './utils/studioFonts';
import { buildSrtFromScenes } from './utils/srtExporter';
import {
  resolveGlobalUndoRedoAction,
  resolvePreviewShortcutAction,
} from './utils/studioShortcuts';
import {
  commitStudioHistory,
  createStudioHistoryState,
  redoStudioHistory,
  undoStudioHistory,
  type StudioHistoryCommitSource,
  type StudioHistoryState,
} from './utils/studioHistory';
import { StudioHeader, type ActiveMobileTab } from './components/StudioHeader';
import {
  InputAndVoicePanel,
  type LeftPanelTab,
} from './components/InputAndVoicePanel';
import {
  PreviewStage,
  type ExportedArtifact,
  type StageViewMode,
} from './components/PreviewStage';
import {
  ViralControlsPanel,
  type RightPanelTab,
} from './components/ViralControlsPanel';
import { CaptionModal } from './components/CaptionModal';
import { BatchRenderModal, type BatchExportedArtifact } from './components/BatchRenderModal';
import { ContentTrackerModal } from './components/ContentTrackerModal';
import { SystemRequirementsModal } from './components/SystemRequirementsModal';
import {
  collectTrackerExclusions,
  deleteTrackerEntry,
  findDuplicateContentMatch,
  loadContentTrackerFromStorage,
  parseTrackerJson,
  saveContentTrackerToStorage,
  serializeTrackerJson,
  updateTrackerEntryNote,
  updateTrackerEntryStatus,
  upsertContentTrackerEntry,
  type ContentTrackerEntry,
  type ContentTrackerStatus,
} from './utils/contentTracker';
import {
  STUDIO_THEME_STORAGE_KEY,
  applyStudioThemeToDocument,
  resolveInitialTheme,
  toggleStudioTheme,
  type StudioThemeMode,
} from './utils/studioTheme';

const DEFAULT_SCRIPT = [
  'Đừng bao giờ *giải thích* bản thân với người không muốn hiểu bạn.',
  'Sự *im lặng* đúng lúc [ngừng 0.6s] chính là câu trả lời mạnh mẽ nhất.',
  'Hãy tập trung vào *giá trị* của chính mình mỗi ngày.',
].join('\n');

const DEFAULT_IMAGES: SceneMediaAsset[] = [
  {
    id: 'default-1',
    name: '01_dinh_nui_suong_mu.jpg',
    url: '/src/assets/images/scene_solitude_mountain_1795412405845.jpg',
    kind: 'image',
    isDefault: true,
  },
  {
    id: 'default-2',
    name: '02_cua_so_mua_dem.jpg',
    url: '/src/assets/images/scene_rainy_window_1795412406520.jpg',
    kind: 'image',
    isDefault: true,
  },
  {
    id: 'default-3',
    name: '03_nang_som_rung_thong.jpg',
    url: '/src/assets/images/scene_forest_sunrise_1795412406410.jpg',
    kind: 'image',
    isDefault: true,
  },
  {
    id: 'default-4',
    name: '04_bien_dem_tinh_lang.jpg',
    url: '/src/assets/images/scene_calm_ocean_1795412406305.jpg',
    kind: 'image',
    isDefault: true,
  },
];

const INITIAL_SETTINGS: ViralSettings = {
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
  hookText: 'ĐỪNG BỎ QUA NẾU BẠN ĐANG MỆT MỎI...',
  hookDuration: 4.0,
  hookAlwaysVisible: false,
  hookStyle: 'capcut-dark-gold',
  hookScale: 1.0,
  hookFontSizePx: 44,
  hookPosition: 'top',
  hookY: 0.11,
  ctaEnabled: true,
  ctaText: 'Thấy đúng hãy Thả Tim ❤️ & Lưu lại\nFollow kênh để nghe mỗi ngày!',
  ctaDuration: 2.7,
  captionMode: 'karaoke',
  subtitleAnimation: 'none',
  subtitlePreset: 'gold-serif',
  subtitleBoxStyle: 'none',
  subtitleScale: 1.0,
  subtitleFontSizePx: 54,
  subtitleY: 0.72,
  subtitleFont: 'auto',
  englishFont: 'auto',
  hookFont: 'auto',
  authorFont: 'auto',
  chromeFont: 'auto',
  progressBarStyle: 'gold-bottom',
  watermarkText: '@TramCamXuc.Official',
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
  photoComposeMode: 'combined',
  photoExportFormat: 'png',
};

function isVideoFile(file: File): boolean {
  return (
    file.type.startsWith('video/') ||
    /\.(mp4|mov|webm|mkv|avi)$/i.test(file.name)
  );
}

function isImageFile(file: File): boolean {
  return (
    file.type.startsWith('image/') ||
    /\.(jpg|jpeg|png|webp|bmp|gif)$/i.test(file.name)
  );
}

const INITIAL_AUTOSAVE_DEFAULTS: StudioAutosaveInput = {
  scriptText: DEFAULT_SCRIPT,
  settings: INITIAL_SETTINGS,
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

export default function App() {
  const initialAutosaveRef = useRef<StudioAutosaveState | null | undefined>(undefined);
  if (initialAutosaveRef.current === undefined) {
    initialAutosaveRef.current =
      typeof localStorage !== 'undefined'
        ? loadStudioAutosaveFromStorage(localStorage, INITIAL_AUTOSAVE_DEFAULTS)
        : null;
  }
  const restoredAutosave = initialAutosaveRef.current;

  const [theme, setTheme] = useState<StudioThemeMode>(() => {
    try {
      const stored =
        typeof localStorage !== 'undefined'
          ? localStorage.getItem(STUDIO_THEME_STORAGE_KEY)
          : null;
      return resolveInitialTheme(stored);
    } catch {
      return resolveInitialTheme(null);
    }
  });
  useEffect(() => {
    if (typeof document !== 'undefined') {
      applyStudioThemeToDocument(theme, document);
    }
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STUDIO_THEME_STORAGE_KEY, theme);
      }
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => toggleStudioTheme(prev));
  }, []);

  const [studioMode, setStudioMode] = useState<StudioMode>(() => {
    try {
      const saved =
        typeof localStorage !== 'undefined'
          ? localStorage.getItem('daoly_studio_mode_v1')
          : null;
      return saved === 'photo' ? 'photo' : 'video';
    } catch {
      return 'video';
    }
  });
  const isPhotoMode = studioMode === 'photo';
  const [activePhotoIndex, setActivePhotoIndex] = useState<number>(0);

  const [mobileTab, setMobileTab] = useState<ActiveMobileTab>('preview');
  const [leftTab, setLeftTab] = useState<LeftPanelTab>('script');
  const [rightTab, setRightTab] = useState<RightPanelTab>('filters');
  const [scriptText, setScriptText] = useState<string>(
    () => restoredAutosave?.scriptText ?? DEFAULT_SCRIPT
  );
  const [images, setImages] = useState<SceneMediaAsset[]>(DEFAULT_IMAGES);
  const [mediaOverrides, setMediaOverrides] = useState<Record<number, SceneMediaAsset>>({});
  const [settings, setSettings] = useState<ViralSettings>(
    () => restoredAutosave?.settings ?? INITIAL_SETTINGS
  );
  const [fontLoadedVersion, setFontLoadedVersion] = useState<number>(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [isPreviewingBgmOffset, setIsPreviewingBgmOffset] = useState<boolean>(false);

  // Channel Presets (localStorage) & Custom Offline Fonts (IndexedDB)
  const [presets, setPresets] = useState<ChannelPreset[]>(() => getChannelPresets());
  const [activePresetName, setActivePresetName] = useState<string>(
    () => restoredAutosave?.activePresetName ?? ''
  );
  const [customFonts, setCustomFonts] = useState<StoredCustomFont[]>([]);

  // Trending Music
  const [trendingMood, setTrendingMood] = useState<TrendingMoodKey>('philosophy');
  const [trendingKeyword, setTrendingKeyword] = useState<string>('');
  const [trendingOnline, setTrendingOnline] = useState<boolean | null>(null);
  const [trendingLoading, setTrendingLoading] = useState<boolean>(false);
  const [trendingItems, setTrendingItems] = useState<TrendingMusicItem[]>([]);

  // Modals
  const [captionModalOpen, setCaptionModalOpen] = useState<boolean>(false);
  const [batchModalOpen, setBatchModalOpen] = useState<boolean>(false);
  const [trackerModalOpen, setTrackerModalOpen] = useState<boolean>(false);
  const [systemReqModalOpen, setSystemReqModalOpen] = useState<boolean>(false);

  // Content Tracker (Exported / Posted Log & Duplicate Idea Blocker)
  const [trackerEntries, setTrackerEntries] = useState<ContentTrackerEntry[]>(() =>
    typeof localStorage !== 'undefined' ? loadContentTrackerFromStorage(localStorage) : []
  );

  useEffect(() => {
    if (typeof localStorage === 'undefined') return;
    saveContentTrackerToStorage(localStorage, trackerEntries);
  }, [trackerEntries]);

  // Voice Mode & Built-in TTS
  const [voiceMode, setVoiceMode] = useState<VoiceMode>(() => {
    try {
      const saved = localStorage.getItem('daoly_voice_mode_v1');
      if (
        saved === 'piper-onnx' ||
        saved === 'builtin-tts' ||
        saved === 'single-audio' ||
        saved === 'multi-audio'
      ) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'builtin-tts';
  });
  const [ttsVoiceExportWarning, setTtsVoiceExportWarning] = useState<boolean>(false);
  const [showPolicyPanel, setShowPolicyPanel] = useState<boolean>(false);
  const [policyExportWarning, setPolicyExportWarning] = useState<boolean>(false);
  const [ttsVoices, setTtsVoices] = useState<TtsVoiceOption[]>([]);
  const [selectedTtsUri, setSelectedTtsUri] = useState<string>(
    () => restoredAutosave?.selectedTtsUri ?? ''
  );
  const [ttsRate, setTtsRate] = useState<number>(
    () => restoredAutosave?.ttsRate ?? 0.94
  );
  const [ttsPitch, setTtsPitch] = useState<number>(
    () => restoredAutosave?.ttsPitch ?? 0.95
  );
  const [isTestingVoice, setIsTestingVoice] = useState<boolean>(false);

  // Persistent IndexedDB Voice Bank, Piper ONNX Models & BGM Bank
  const [piperModels, setPiperModels] = useState<StoredPiperModel[]>([]);
  const [selectedPiperModelId, setSelectedPiperModelId] = useState<string>(
    () => restoredAutosave?.selectedPiperModelId ?? ''
  );
  const [selectedPiperSpeakerId, setSelectedPiperSpeakerId] = useState<number>(
    () => restoredAutosave?.selectedPiperSpeakerId ?? 0
  );
  const [piperSpeed, setPiperSpeed] = useState<number>(
    () => restoredAutosave?.piperSpeed ?? 1.0
  );
  const [piperEmotion, setPiperEmotion] = useState<PiperEmotionKey>(() => {
    try {
      const saved = localStorage.getItem('daoly_piper_emotion_v1');
      if (
        saved === 'neutral' ||
        saved === 'expressive' ||
        saved === 'sad' ||
        saved === 'serious' ||
        saved === 'gentle' ||
        saved === 'custom'
      ) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'neutral';
  });
  const [piperCustomNoiseScale, setPiperCustomNoiseScale] = useState<number>(
    () => restoredAutosave?.piperCustomNoiseScale ?? 0.667
  );
  const [piperCustomNoiseW, setPiperCustomNoiseW] = useState<number>(
    () => restoredAutosave?.piperCustomNoiseW ?? 0.8
  );
  const [pendingOnnxFile, setPendingOnnxFile] = useState<File | null>(null);
  const [pendingJsonFile, setPendingJsonFile] = useState<File | null>(null);
  const [isSynthesizingPiper, setIsSynthesizingPiper] = useState<boolean>(false);
  const [piperProgressText, setPiperProgressText] = useState<string>('');
  const [piperSceneCache, setPiperSceneCache] = useState<
    Record<
      string,
      {
        id: string;
        duration: number;
        buffer: AudioBuffer;
        segmentTimings: SpeechSegmentTiming[];
        lastUsedAt: number;
        byteSize: number;
      }
    >
  >({});
  const piperSceneCacheRef = useRef(piperSceneCache);
  piperSceneCacheRef.current = piperSceneCache;

  const [storedVoices, setStoredVoices] = useState<StoredVoiceItem[]>([]);
  const [selectedSingleVoiceId, setSelectedSingleVoiceId] = useState<string>(
    () => restoredAutosave?.selectedSingleVoiceId ?? ''
  );
  const [selectedVoiceFolder, setSelectedVoiceFolder] = useState<string>(
    () => restoredAutosave?.selectedVoiceFolder ?? ''
  );
  const [decodedAudioMap, setDecodedAudioMap] = useState<Map<string, DecodedAudioInfo>>(
    () => new Map()
  );

  const [bgmItems, setBgmItems] = useState<StoredBgmItem[]>([]);
  const [selectedBgmId, setSelectedBgmId] = useState<string>(
    () => restoredAutosave?.selectedBgmId ?? 'builtin-piano'
  );
  const [decodedBgmMap, setDecodedBgmMap] = useState<Map<string, AudioBuffer>>(
    () => new Map()
  );
  const [introSfxBuffer, setIntroSfxBuffer] = useState<AudioBuffer | null>(null);
  const [ambientBuffer, setAmbientBuffer] = useState<AudioBuffer | null>(null);

  // Mic Recording
  const [isRecordingVoice, setIsRecordingVoice] = useState<boolean>(false);
  const micRecorderRef = useRef<MediaRecorder | null>(null);

  // Free Trending Script Search Suggestion (+ optional Gemini mode toggle + topic selection)
  const [suggestTopicKey, setSuggestTopicKey] = useState<FreeScriptTopicSelection>(() => {
    try {
      const saved = localStorage.getItem('daoly_suggest_topic_v1');
      if (isValidFreeScriptTopicSelection(saved)) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'all';
  });
  const [suggestLineCount, setSuggestLineCount] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('daoly_suggest_line_count_v1');
      if (saved !== null) {
        return clampFreeScriptLineCount(saved);
      }
    } catch {
      // ignore storage errors
    }
    return FREE_SCRIPT_DEFAULT_LINES;
  });
  const [suggestScriptFormat, setSuggestScriptFormat] = useState<ScriptFormatKey>(() => {
    try {
      const saved = localStorage.getItem('daoly_suggest_script_format_v1');
      if (saved === 'top-list' || saved === 'quote') {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'quote';
  });
  const [suggestLanguage, setSuggestLanguage] = useState<ScriptLanguageKey>(() => {
    try {
      const saved = localStorage.getItem('daoly_suggest_language_v1');
      if (isValidScriptLanguageKey(saved)) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return restoredAutosave?.settings?.bilingualEnabled ? 'bilingual' : 'vi';
  });
  const [firstPersonEnabled, setFirstPersonEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem('daoly_first_person_enabled_v1') === 'true';
    } catch {
      return false;
    }
  });
  const [firstPersonPronoun, setFirstPersonPronoun] = useState<FirstPersonPronounKey>(() => {
    try {
      const saved = localStorage.getItem('daoly_first_person_pronoun_v1');
      if (isValidFirstPersonPronounKey(saved)) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'toi';
  });
  const [englishTone, setEnglishTone] = useState<EnglishToneKey>(() => {
    try {
      const saved = localStorage.getItem('daoly_english_tone_v1');
      if (isValidEnglishToneKey(saved)) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'auto';
  });
  const [englishHookStyle, setEnglishHookStyle] = useState<EnglishHookStyleKey>(() => {
    try {
      const saved = localStorage.getItem('daoly_english_hook_style_v1');
      if (isValidEnglishHookStyleKey(saved)) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'auto';
  });
  const [englishEndingStyle, setEnglishEndingStyle] = useState<EnglishEndingStyleKey>(() => {
    try {
      const saved = localStorage.getItem('daoly_english_ending_style_v1');
      if (isValidEnglishEndingStyleKey(saved)) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'none';
  });
  const [useGeminiScriptMode, setUseGeminiScriptMode] = useState<boolean>(
    () => restoredAutosave?.useGeminiScriptMode ?? false
  );
  const [isSuggestingAiScript, setIsSuggestingAiScript] = useState<boolean>(false);
  const [aiScriptSources, setAiScriptSources] = useState<GroundingSourceLink[]>([]);
  const [aiScriptError, setAiScriptError] = useState<string | null>(null);
  const usedFreeScriptHistoryRef = useRef<{ ids: string[]; signatures: string[] } | null>(null);
  const [customTopicKeyword, setCustomTopicKeyword] = useState<string>(() => {
    try {
      return localStorage.getItem('daoly_custom_keyword_v1') ?? '';
    } catch {
      return '';
    }
  });
  const [hookAngles, setHookAngles] = useState<HookAngleOption[] | null>(null);
  const hookAnglesSeedRef = useRef<number>(0);
  const lineRewriteSeedRef = useRef<Record<number, number>>({});
  const [sceneOrder, setSceneOrder] = useState<number[]>(
    () => restoredAutosave?.sceneOrder ?? []
  );

  // Unified Undo / Redo history for script text, settings & scene order
  const historyStateRef = useRef<StudioHistoryState | null>(null);
  if (!historyStateRef.current) {
    historyStateRef.current = createStudioHistoryState({
      scriptText,
      settings,
      sceneOrder,
    });
  }
  const pendingHistorySourceRef = useRef<StudioHistoryCommitSource>('discrete');
  const isApplyingHistoryRef = useRef<boolean>(false);
  const [historyAvailability, setHistoryAvailability] = useState<{
    canUndo: boolean;
    canRedo: boolean;
  }>({ canUndo: false, canRedo: false });

  useEffect(() => {
    if (isApplyingHistoryRef.current) {
      isApplyingHistoryRef.current = false;
      return;
    }
    const current = historyStateRef.current;
    if (!current) return;
    const nextHistory = commitStudioHistory(
      current,
      { scriptText, settings, sceneOrder },
      { source: pendingHistorySourceRef.current }
    );
    pendingHistorySourceRef.current = 'discrete';
    if (nextHistory !== current) {
      historyStateRef.current = nextHistory;
      setHistoryAvailability({
        canUndo: nextHistory.past.length > 0,
        canRedo: nextHistory.future.length > 0,
      });
    }
  }, [scriptText, settings, sceneOrder]);

  const handleUndoStudio = useCallback(() => {
    const current = historyStateRef.current;
    if (!current) return;
    const { state: nextHistory, restored } = undoStudioHistory(current);
    if (!restored) return;
    historyStateRef.current = nextHistory;
    isApplyingHistoryRef.current = true;
    setIsPlaying(false);
    setScriptText(restored.scriptText);
    setSettings(restored.settings);
    setSceneOrder(restored.sceneOrder);
    setHistoryAvailability({
      canUndo: nextHistory.past.length > 0,
      canRedo: nextHistory.future.length > 0,
    });
    setNotice('Đã hoàn tác thay đổi trước đó (Ctrl+Z).');
  }, []);

  const handleRedoStudio = useCallback(() => {
    const current = historyStateRef.current;
    if (!current) return;
    const { state: nextHistory, restored } = redoStudioHistory(current);
    if (!restored) return;
    historyStateRef.current = nextHistory;
    isApplyingHistoryRef.current = true;
    setIsPlaying(false);
    setScriptText(restored.scriptText);
    setSettings(restored.settings);
    setSceneOrder(restored.sceneOrder);
    setHistoryAvailability({
      canUndo: nextHistory.past.length > 0,
      canRedo: nextHistory.future.length > 0,
    });
    setNotice('Đã làm lại thay đổi vừa hoàn tác (Ctrl+Y).');
  }, []);

  // Shuffle undo snapshot
  const shuffleSnapshotRef = useRef<ViralSettings | null>(null);
  const [lastShuffleLabel, setLastShuffleLabel] = useState<string | null>(null);

  // Playback & Canvas Refs
  const [stageViewMode, setStageViewMode] = useState<StageViewMode>('canvas');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mediaCacheRef = useRef<Map<string, MediaElement>>(new Map());
  const objectUrlRegistryRef = useRef<ObjectUrlRegistry | null>(null);
  if (!objectUrlRegistryRef.current) {
    objectUrlRegistryRef.current = new ObjectUrlRegistry();
  }
  const mediaLifecycleRef = useRef<WeakMediaLifecycleManager<MediaElement> | null>(null);
  if (!mediaLifecycleRef.current) {
    mediaLifecycleRef.current = new WeakMediaLifecycleManager<MediaElement>({
      objectUrlRegistry: objectUrlRegistryRef.current,
    });
  }
  const [mediaLoadedVersion, setMediaLoadedVersion] = useState<number>(0);
  const [activePartIndex, setActivePartIndex] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const playStartPerfRef = useRef<number>(0);
  const playStartTimelineRef = useRef<number>(0);
  const lastSpokenSceneRef = useRef<number>(-1);
  const ttsSyncRef = useRef<{
    sceneIdx: number;
    started: boolean;
    ended: boolean;
    startPerf: number;
  }>({ sceneIdx: -1, started: false, ended: true, startPerf: 0 });
  const activePreviewAudioRef = useRef<AudioBufferSourceNode[]>([]);
  const previewBgmGainRef = useRef<GainNode | null>(null);
  const previewAmbientGainRef = useRef<GainNode | null>(null);

  // Export state
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [exportStatus, setExportStatus] = useState<string>('');
  const [exportedArtifacts, setExportedArtifacts] = useState<ExportedArtifact[]>([]);
  const exportAbortRef = useRef<AbortController | null>(null);

  // Batch Render state
  const [isBatchRunning, setIsBatchRunning] = useState<boolean>(false);
  const [batchProgress, setBatchProgress] = useState<number>(0);
  const [batchStatus, setBatchStatus] = useState<string>('');
  const [batchExportedItems, setBatchExportedItems] = useState<BatchExportedArtifact[]>([]);
  const batchAbortRef = useRef<AbortController | null>(null);

  // Load Web Speech API voices
  useEffect(() => {
    const syncVoices = () => {
      const list = getAvailableTtsVoices();
      setTtsVoices(list);
      if (list.length > 0) {
        setSelectedTtsUri((cur) =>
          cur && list.some((v) => v.voiceURI === cur) ? cur : list[0].voiceURI
        );
      }
    };
    syncVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener('voiceschanged', syncVoices);
      return () => window.speechSynthesis.removeEventListener('voiceschanged', syncVoices);
    }
  }, []);

  // Auto-save current script, title, settings, and voice state to localStorage on every change
  const latestAutosavePayload: StudioAutosaveInput = useMemo(
    () => ({
      scriptText,
      settings,
      ttsRate,
      ttsPitch,
      selectedTtsUri,
      piperSpeed,
      piperCustomNoiseScale,
      piperCustomNoiseW,
      selectedPiperModelId,
      selectedPiperSpeakerId,
      selectedBgmId,
      selectedSingleVoiceId,
      selectedVoiceFolder,
      useGeminiScriptMode,
      sceneOrder,
      activePresetName,
    }),
    [
      scriptText,
      settings,
      ttsRate,
      ttsPitch,
      selectedTtsUri,
      piperSpeed,
      piperCustomNoiseScale,
      piperCustomNoiseW,
      selectedPiperModelId,
      selectedPiperSpeakerId,
      selectedBgmId,
      selectedSingleVoiceId,
      selectedVoiceFolder,
      useGeminiScriptMode,
      sceneOrder,
      activePresetName,
    ]
  );

  const latestAutosavePayloadRef = useRef<StudioAutosaveInput>(latestAutosavePayload);
  latestAutosavePayloadRef.current = latestAutosavePayload;

  useEffect(() => {
    if (typeof localStorage === 'undefined') return;
    saveStudioAutosaveToStorage(localStorage, latestAutosavePayload);
  }, [latestAutosavePayload]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
    const flushAutosave = () => {
      saveStudioAutosaveToStorage(localStorage, latestAutosavePayloadRef.current);
    };
    window.addEventListener('beforeunload', flushAutosave);
    window.addEventListener('pagehide', flushAutosave);
    return () => {
      window.removeEventListener('beforeunload', flushAutosave);
      window.removeEventListener('pagehide', flushAutosave);
    };
  }, []);

  // Synthesize offline Intro Hook SFX whenever selected option changes
  useEffect(() => {
    let cancelled = false;
    synthesizeIntroSfxBuffer(settings.introSfx)
      .then((buf) => {
        if (!cancelled) setIntroSfxBuffer(buf);
      })
      .catch(() => {
        if (!cancelled) setIntroSfxBuffer(null);
      });
    return () => {
      cancelled = true;
    };
  }, [settings.introSfx]);

  // Synthesize offline ambient sound texture whenever toggled or type changes
  useEffect(() => {
    if (!settings.ambientSoundEnabled || settings.ambientSoundType === 'none') {
      setAmbientBuffer(null);
      return;
    }
    let cancelled = false;
    synthesizeAmbientSoundBuffer(settings.ambientSoundType)
      .then((buf) => {
        if (!cancelled) setAmbientBuffer(buf);
      })
      .catch(() => {
        if (!cancelled) setAmbientBuffer(null);
      });
    return () => {
      cancelled = true;
    };
  }, [settings.ambientSoundEnabled, settings.ambientSoundType]);

  // Keep active custom fonts synced for synchronous Canvas font lookups
  useEffect(() => {
    setActiveCustomFontsRegistry(customFonts);
  }, [customFonts]);

  // Load IndexedDB Voice Bank + Piper Models + BGM + Custom Offline Fonts
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [voicesFromDb, bgmsFromDb, piperFromDb, fontsFromDb] = await Promise.all([
        getAllVoices(),
        getAllBgms(),
        getAllPiperModels(),
        getAllCustomFonts(),
      ]);

      if (cancelled) return;

      if (fontsFromDb.length > 0) {
        await Promise.allSettled(fontsFromDb.map((f) => registerCustomFontFace(f)));
        if (!cancelled) {
          setCustomFonts(fontsFromDb);
        }
      }

      if (piperFromDb.length > 0) {
        setPiperModels(piperFromDb);
        setSelectedPiperModelId((cur) => {
          const valid = piperFromDb.find((m) => m.id === cur);
          return valid ? valid.id : piperFromDb[0].id;
        });
        setSelectedPiperSpeakerId((curSpeaker) => {
          const activeModel =
            piperFromDb.find((m) => m.id === selectedPiperModelId) ?? piperFromDb[0];
          const hasSpeaker = activeModel.speakers.some((s) => s.id === curSpeaker);
          return hasSpeaker ? curSpeaker : activeModel.speakers[0]?.id ?? 0;
        });
        setVoiceMode((cur) => (cur === 'builtin-tts' ? 'piper-onnx' : cur));
      }

      if (voicesFromDb.length > 0) {
        setStoredVoices(voicesFromDb);
        setSelectedSingleVoiceId((cur) =>
          cur && voicesFromDb.some((v) => v.id === cur) ? cur : voicesFromDb[0].id
        );
        setSelectedVoiceFolder((cur) =>
          cur && voicesFromDb.some((v) => v.folderName === cur)
            ? cur
            : voicesFromDb[0].folderName
        );
        if (piperFromDb.length === 0) {
          setVoiceMode((cur) => (cur === 'builtin-tts' ? 'single-audio' : cur));
        }
        const decodedEntries = new Map<string, DecodedAudioInfo>();
        for (const v of voicesFromDb) {
          try {
            const info = await decodeAudioAndEnvelope(v.blob);
            decodedEntries.set(v.id, info);
          } catch {
            // ignore corrupted audio blob
          }
        }
        if (!cancelled) setDecodedAudioMap(decodedEntries);
      }

      const builtins: StoredBgmItem[] = [];
      const bgmBufs = new Map<string, AudioBuffer>();
      try {
        const piano = await synthesizeAmbientBgm('piano-pad');
        const rain = await synthesizeAmbientBgm('warm-rain');
        const pItem: StoredBgmItem = {
          id: 'builtin-piano',
          name: 'Đêm Tĩnh Lặng (Piano Pad Offline)',
          mimeType: 'audio/wav',
          duration: piano.duration,
          blob: piano.blob,
          isBuiltin: true,
          createdAt: 1,
        };
        const rItem: StoredBgmItem = {
          id: 'builtin-rain',
          name: 'Mưa Nhẹ Sâu Lắng (Lo-fi Offline)',
          mimeType: 'audio/wav',
          duration: rain.duration,
          blob: rain.blob,
          isBuiltin: true,
          createdAt: 2,
        };
        builtins.push(pItem, rItem);
        const pDec = await decodeAudioAndEnvelope(piano.blob);
        const rDec = await decodeAudioAndEnvelope(rain.blob);
        bgmBufs.set(pItem.id, pDec.buffer);
        bgmBufs.set(rItem.id, rDec.buffer);
      } catch {
        // ignore fallback
      }

      for (const b of bgmsFromDb) {
        try {
          const dec = await decodeAudioAndEnvelope(b.blob);
          bgmBufs.set(b.id, dec.buffer);
        } catch {
          // ignore
        }
      }

      if (!cancelled) {
        setBgmItems([...bgmsFromDb, ...builtins]);
        setDecodedBgmMap(bgmBufs);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Preload all images and videos from `images` + `mediaOverrides`
  // Reconcile WeakRef cache & revoke any displaced/deleted Object URLs immediately
  useEffect(() => {
    let active = true;
    const manager = mediaLifecycleRef.current!;
    const activeUrls = collectActiveMediaUrls(images, mediaOverrides);

    manager.reconcileActiveUrls(activeUrls);
    manager.syncIntoMap(mediaCacheRef.current);

    const assets: SceneMediaAsset[] = [...images, ...Object.values(mediaOverrides)];
    const seenUrls = new Set<string>();

    assets.forEach((asset) => {
      if (seenUrls.has(asset.url)) return;
      seenUrls.add(asset.url);
      manager.trackBlobUrl(asset.url);

      const existing = manager.get(asset.url, true);
      if (existing) {
        mediaCacheRef.current.set(asset.url, existing);
        return;
      }

      if (asset.kind === 'video') {
        const video = document.createElement('video');
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = 'auto';
        video.crossOrigin = 'anonymous';
        video.onloadeddata = () => {
          if (!active) {
            disposeMediaElement(video);
            return;
          }
          manager.set(asset.url, video, true);
          mediaCacheRef.current.set(asset.url, video);
          setMediaLoadedVersion((v) => v + 1);
        };
        video.onerror = () => {
          disposeMediaElement(video);
        };
        video.src = asset.url;
      } else {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          if (!active) {
            disposeMediaElement(img);
            return;
          }
          manager.set(asset.url, img, true);
          mediaCacheRef.current.set(asset.url, img);
          setMediaLoadedVersion((v) => v + 1);
        };
        img.onerror = () => {
          disposeMediaElement(img);
        };
        img.src = asset.url;
      }
    });

    return () => {
      active = false;
    };
  }, [images, mediaOverrides]);

  const latestImagesRef = useRef(images);
  latestImagesRef.current = images;
  const latestMediaOverridesRef = useRef(mediaOverrides);
  latestMediaOverridesRef.current = mediaOverrides;
  const latestExportedArtifactsRef = useRef(exportedArtifacts);
  latestExportedArtifactsRef.current = exportedArtifacts;
  const latestBatchExportedItemsRef = useRef(batchExportedItems);
  latestBatchExportedItemsRef.current = batchExportedItems;

  const clearExpiredMediaCache = useCallback((): ClearExpiredMediaCacheResult => {
    const manager = mediaLifecycleRef.current!;
    const registry = objectUrlRegistryRef.current!;
    const activeMediaUrls = collectActiveMediaUrls(
      latestImagesRef.current,
      latestMediaOverridesRef.current
    );
    const activeExportUrls = new Set<string>([
      ...latestExportedArtifactsRef.current.map((a) => a.url),
      ...latestBatchExportedItemsRef.current.map((b) => b.url),
    ]);
    return runClearExpiredMediaCache({
      mediaLifecycle: manager,
      mediaCache: mediaCacheRef.current,
      activeMediaUrls,
      objectUrlRegistry: registry,
      activeExportUrls,
    });
  }, []);

  const handleInspectMediaMemoryDebug = useCallback((): MediaMemoryDebugSnapshot => {
    return inspectMediaMemoryDebugSnapshot({
      objectUrlRegistry: objectUrlRegistryRef.current!,
      mediaCache: mediaCacheRef.current,
      mediaLifecycle: mediaLifecycleRef.current!,
    });
  }, []);

  // Periodic cleanup every 30 minutes to revoke unreferenced Object URLs and expired cache entries
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      clearExpiredMediaCache();
    }, MEDIA_CACHE_CLEANUP_INTERVAL_MS);
    return () => window.clearInterval(intervalId);
  }, [clearExpiredMediaCache]);

  // Global unmount cleanup: revoke all remaining upload & export Object URLs and unload cached media elements
  useEffect(() => {
    return () => {
      mediaLifecycleRef.current?.disposeAll();
      mediaCacheRef.current.clear();
      objectUrlRegistryRef.current?.revokeAll();
    };
  }, []);

  // Smart script editing with auto HOOK: extraction
  const handleScriptChange = (val: string) => {
    setAiScriptError(null);
    const parsed = extractHookAndScript(val);
    if (parsed.extractedHook) {
      pendingHistorySourceRef.current = 'discrete';
      setSettings((prev) => ({
        ...prev,
        hookEnabled: true,
        hookText: parsed.extractedHook!,
      }));
      setScriptText(parsed.cleanScript);
      setNotice(`Đã tự động nhận diện dòng HOOK: "${parsed.extractedHook}"`);
    } else {
      pendingHistorySourceRef.current = val === '' ? 'discrete' : 'typing';
      setScriptText(val);
    }
  };

  const handleSuggestAiScript = async (overrides?: {
    count?: number;
    format?: ScriptFormatKey;
  }) => {
    if (isSuggestingAiScript) return;
    const effectiveLineCount =
      overrides?.count !== undefined
        ? clampFreeScriptLineCount(overrides.count)
        : suggestLineCount;
    const effectiveScriptFormat =
      overrides?.format !== undefined ? overrides.format : suggestScriptFormat;

    setIsSuggestingAiScript(true);
    setAiScriptError(null);
    setHookAngles(null);
    const trimmedKeyword = customTopicKeyword.trim();
    setNotice(
      useGeminiScriptMode
        ? 'Đang tìm kiếm qua Gemini AI (tự động chuyển Free nếu hết hạn mức)...'
        : trimmedKeyword
        ? `Đang tạo kịch bản theo từ khóa "${trimmedKeyword}" miễn phí (0đ)...`
        : effectiveScriptFormat === 'top-list'
        ? `Đang tạo kịch bản TOP ${effectiveLineCount} miễn phí (0đ)...`
        : 'Đang lấy châm ngôn & xu hướng miễn phí từ Google Search...'
    );

    const STORAGE_KEY = 'daoly_seen_script_history_v1';
    if (!usedFreeScriptHistoryRef.current) {
      let loaded: { ids: string[]; signatures: string[] } = { ids: [], signatures: [] };
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as { ids?: unknown; signatures?: unknown };
          loaded = {
            ids: Array.isArray(parsed.ids)
              ? parsed.ids.filter((x): x is string => typeof x === 'string')
              : [],
            signatures: Array.isArray(parsed.signatures)
              ? parsed.signatures.filter((x): x is string => typeof x === 'string')
              : [],
          };
        }
      } catch {
        // ignore storage errors
      }
      usedFreeScriptHistoryRef.current = loaded;
    }

    const currentSig = computeScriptSignature(scriptText);
    const trackerExclusions = collectTrackerExclusions(trackerEntries);
    const excludeIds = Array.from(new Set(usedFreeScriptHistoryRef.current.ids));
    const excludeSignatures = Array.from(
      new Set([
        ...usedFreeScriptHistoryRef.current.signatures,
        ...trackerExclusions.excludeSignatures,
        currentSig,
      ])
    );

    const recordSeenScript = (id?: string, sig?: string) => {
      const hist = usedFreeScriptHistoryRef.current ?? { ids: [], signatures: [] };
      const nextIds = id
        ? [...hist.ids.filter((x) => x !== id), id].slice(-2000)
        : hist.ids;
      const nextSigs = sig
        ? [...hist.signatures.filter((x) => x !== sig), sig].slice(-2000)
        : hist.signatures;
      usedFreeScriptHistoryRef.current = { ids: nextIds, signatures: nextSigs };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(usedFreeScriptHistoryRef.current));
      } catch {
        // ignore quota errors
      }
    };

    const handleAutoSwitchEnglishTts = (forceNotice = false) => {
      if (ttsVoices.length === 0) return;
      const bestEn =
        ttsVoices.find((v) => /^en[-_]US$/i.test(v.lang)) ??
        ttsVoices.find((v) => /^en[-_]GB$/i.test(v.lang)) ??
        ttsVoices.find((v) => /^en\b/i.test(v.lang));
      if (!bestEn) return;
      const curVoice = ttsVoices.find((v) => v.voiceURI === selectedTtsUri);
      if (!curVoice || !/^en\b/i.test(curVoice.lang) || forceNotice) {
        setSelectedTtsUri(bestEn.voiceURI);
        if (forceNotice) {
          setNotice(`Đã chuyển giọng đọc hệ thống sang ${bestEn.name} (${bestEn.lang}).`);
        }
      }
    };

    try {
      const res = await fetch('/api/ai/suggest-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: useGeminiScriptMode ? 'gemini' : 'free',
          topicKey: suggestTopicKey,
          topic: trimmedKeyword,
          sentenceCount: effectiveLineCount,
          scriptFormat: effectiveScriptFormat,
          bilingualEnabled:
            suggestLanguage === 'bilingual' || settings.bilingualEnabled,
          scriptLanguage: suggestLanguage,
          firstPersonEnabled,
          firstPersonPronoun,
          englishTone,
          englishHookStyle,
          englishEndingStyle,
          excludeIds,
          excludeSignatures,
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        scriptId?: string;
        scriptSignature?: string;
        scriptText?: string;
        hookText?: string;
        lineCount?: number;
        authorText?: string;
        sources?: GroundingSourceLink[];
        mode?: 'free-web' | 'free-offline' | 'gemini';
        fallbackFromGemini?: boolean;
        error?: string;
      };
      if (!res.ok || !payload.scriptText) {
        throw new Error(payload.error || `HTTP ${res.status}`);
      }
      const returnedSig =
        payload.scriptSignature || computeScriptSignature(payload.scriptText);
      const countLabel = payload.lineCount ?? effectiveLineCount;
      recordSeenScript(payload.scriptId, returnedSig);
      setAiScriptSources(Array.isArray(payload.sources) ? payload.sources : []);
      pendingHistorySourceRef.current = 'discrete';
      setSceneOrder([]);
      handleScriptChange(payload.scriptText);
      setSettings((prev) => ({
        ...prev,
        ...(payload.authorText ? { authorText: payload.authorText } : {}),
        ...(payload.hookText
          ? { hookText: payload.hookText, hookEnabled: true }
          : {}),
      }));
      if (suggestLanguage === 'en') {
        handleAutoSwitchEnglishTts(false);
      }
      if (payload.fallbackFromGemini) {
        setNotice(
          `Gemini đã hết hạn mức (429) — đã tự động tạo tiêu đề & kịch bản ${countLabel} câu miễn phí (0đ)!`
        );
      } else if (payload.mode === 'free-web') {
        setNotice(
          `Đã tạo tiêu đề & kịch bản ${countLabel} câu miễn phí (0đ) theo chủ đề & xu hướng Google!`
        );
      } else if (payload.mode === 'free-offline') {
        setNotice(`Đã tạo tiêu đề & kịch bản đạo lý ${countLabel} câu miễn phí mới (0đ)!`);
      } else {
        setNotice(`Đã cập nhật tiêu đề & kịch bản ${countLabel} câu mới nhất!`);
      }
    } catch {
      // Offline client-side fallback so the button ALWAYS works for free without blocking
      const local = composeFreeTrendingScript({
        bilingualEnabled:
          suggestLanguage === 'bilingual' || settings.bilingualEnabled,
        scriptLanguage: suggestLanguage,
        firstPersonEnabled,
        firstPersonPronoun,
        englishTone,
        englishHookStyle,
        englishEndingStyle,
        topicKey: suggestTopicKey,
        topicHint: trimmedKeyword,
        sentenceCount: effectiveLineCount,
        scriptFormat: effectiveScriptFormat,
        excludeIds,
        excludeSignatures,
      });
      recordSeenScript(local.scriptId, local.scriptSignature);
      setAiScriptSources([]);
      pendingHistorySourceRef.current = 'discrete';
      setSceneOrder([]);
      handleScriptChange(local.scriptText);
      setSettings((prev) => ({
        ...prev,
        authorText: local.authorText,
        hookText: local.hookText,
        hookEnabled: true,
      }));
      if (suggestLanguage === 'en') {
        handleAutoSwitchEnglishTts(false);
      }
      setNotice(
        `Đã tạo tiêu đề & kịch bản ${local.lineCount} câu miễn phí mới ngay trên trình duyệt (0đ)!`
      );
    } finally {
      setIsSuggestingAiScript(false);
    }
  };

  const handleQuickTopScript = (topCount: number) => {
    const clamped = clampFreeScriptLineCount(topCount);
    setSuggestLineCount(clamped);
    setSuggestScriptFormat('top-list');
    try {
      localStorage.setItem('daoly_suggest_line_count_v1', String(clamped));
      localStorage.setItem('daoly_suggest_script_format_v1', 'top-list');
    } catch {
      // ignore storage errors
    }
    void handleSuggestAiScript({ count: clamped, format: 'top-list' });
  };

  const handleSuggestTitleOnly = () => {
    const trackerExclusions = collectTrackerExclusions(trackerEntries);
    const nextTitle = pickDistinctFreeTitle({
      topicKey: suggestTopicKey,
      topicHint: customTopicKeyword.trim(),
      currentTitle: settings.hookText,
      excludeTitles: trackerExclusions.excludeHooks,
      sentenceCount: suggestLineCount,
      scriptFormat: suggestScriptFormat,
      scriptLanguage: suggestLanguage,
      bilingualEnabled: settings.bilingualEnabled,
      firstPersonEnabled,
      firstPersonPronoun,
      englishHookStyle,
    });
    setSettings((prev) => ({
      ...prev,
      hookText: nextTitle,
      hookEnabled: true,
    }));
    setNotice(`Đã gợi ý tiêu đề mới: "${nextTitle}"`);
  };

  const scriptLines = useMemo(
    () => extractHookAndScript(scriptText).lines,
    [scriptText]
  );

  const policyReport = useMemo(
    () => scanScriptForPlatformPolicy(scriptText, settings.hookText),
    [scriptText, settings.hookText]
  );

  const engagementReport = useMemo(
    () =>
      evaluateScriptEngagementScore({
        hookText: settings.hookText,
        scriptText,
        scriptLanguage: suggestLanguage,
        bilingualEnabled: settings.bilingualEnabled,
      }),
    [settings.hookText, scriptText, suggestLanguage, settings.bilingualEnabled]
  );

  const handleGenerateHookAngles = () => {
    const trackerExclusions = collectTrackerExclusions(trackerEntries);
    const nextSeed = hookAnglesSeedRef.current;
    hookAnglesSeedRef.current += 1;
    const angles = generateThreeHookAngles({
      scriptText,
      currentHook: settings.hookText,
      topicKey: suggestTopicKey,
      customKeyword: customTopicKeyword.trim(),
      scriptLanguage: suggestLanguage,
      bilingualEnabled: settings.bilingualEnabled,
      firstPersonEnabled,
      firstPersonPronoun,
      englishHookStyle,
      isTopList: suggestScriptFormat === 'top-list',
      excludeTitles: trackerExclusions.excludeHooks,
      seed: nextSeed,
    });
    setHookAngles(angles);
  };

  const handleSelectHookAngle = (hookText: string) => {
    pendingHistorySourceRef.current = 'discrete';
    setSettings((prev) => ({
      ...prev,
      hookText,
      hookEnabled: true,
    }));
    setHookAngles(null);
    setNotice(`Đã chọn tiêu đề Hook mới: "${hookText}"`);
  };

  const handleRewriteSceneLine = (sourceLineIndex: number) => {
    const curSeed = lineRewriteSeedRef.current[sourceLineIndex] ?? 0;
    lineRewriteSeedRef.current[sourceLineIndex] = curSeed + 1;
    const rewritten = rewriteSingleScriptLine({
      scriptText,
      lineIndex: sourceLineIndex,
      topicKey: suggestTopicKey,
      customKeyword: customTopicKeyword.trim(),
      scriptLanguage: suggestLanguage,
      bilingualEnabled: settings.bilingualEnabled,
      firstPersonEnabled,
      firstPersonPronoun,
      englishTone,
      variantSeed: curSeed,
    });
    if (!rewritten.nextLine || rewritten.updatedScriptText === scriptText) return;
    pendingHistorySourceRef.current = 'discrete';
    setIsPlaying(false);
    setScriptText(rewritten.updatedScriptText);
    setNotice(`Đã viết lại câu thoại Cảnh ${sourceLineIndex + 1}!`);
  };

  const handleAutoPolishScript = () => {
    const res = autoPolishScriptForEngagement({
      scriptText,
      scriptLanguage: suggestLanguage,
      bilingualEnabled: settings.bilingualEnabled,
    });
    if (res.nextScriptText === scriptText) {
      setNotice('Kịch bản hiện tại đã đủ *từ khóa* và nhịp ngừng.');
      return;
    }
    pendingHistorySourceRef.current = 'discrete';
    setScriptText(res.nextScriptText);
    const parts: string[] = [];
    if (res.highlightsAdded > 0) {
      parts.push(`tô nổi *từ khóa* cho ${res.highlightsAdded} dòng`);
    }
    if (res.pauseAdded) {
      parts.push('chèn khoảng thở tạo cảm xúc');
    }
    setNotice(`Đã tối ưu kịch bản (${parts.join(' & ')})!`);
  };

  const handleApplyPolicyIssue = (issue: ScriptPolicyIssue) => {
    const updated = applyPolicySuggestionToScript({
      scriptText,
      hookText: settings.hookText,
      issue,
    });
    setScriptText(updated.scriptText);
    if (updated.hookText !== settings.hookText) {
      setSettings((prev) => ({ ...prev, hookText: updated.hookText }));
    }
    setPolicyExportWarning(false);
    setNotice(`Đã thay "${issue.matchedText}" → "${issue.suggestion}" an toàn hơn cho TikTok & Reels.`);
  };

  const handleApplyAllPolicyIssues = () => {
    let nextScript = scriptText;
    let nextHook = settings.hookText;
    for (const issue of policyReport.issues) {
      const updated = applyPolicySuggestionToScript({
        scriptText: nextScript,
        hookText: nextHook,
        issue,
      });
      nextScript = updated.scriptText;
      nextHook = updated.hookText;
    }
    setScriptText(nextScript);
    if (nextHook !== settings.hookText) {
      setSettings((prev) => ({ ...prev, hookText: nextHook }));
    }
    setPolicyExportWarning(false);
    setNotice('Đã thay toàn bộ cụm từ nhạy cảm bằng diễn đạt an toàn hơn cho TikTok & Reels!');
  };

  // Prune per-scene media overrides beyond current scene count when scenes are removed
  useEffect(() => {
    if (scriptLines.length <= 0) return;
    setMediaOverrides((prev) => {
      const pruned = pruneOrphanMediaOverrides(prev, scriptLines.length);
      return pruned.next;
    });
  }, [scriptLines.length]);

  const multiFolderClips = useMemo(() => {
    if (!selectedVoiceFolder) return [];
    return storedVoices
      .filter((v) => v.folderName === selectedVoiceFolder)
      .sort((a, b) => naturalSortNames(a.name, b.name))
      .map((v) => {
        const dec = decodedAudioMap.get(v.id);
        return {
          id: v.id,
          name: v.name,
          duration: dec?.duration ?? v.duration,
          rmsEnvelope: dec?.rmsEnvelope,
          envelopeHz: dec?.envelopeHz ?? 20,
        };
      });
  }, [storedVoices, selectedVoiceFolder, decodedAudioMap]);

  const singleVoiceData = useMemo(() => {
    const item = storedVoices.find((v) => v.id === selectedSingleVoiceId);
    if (!item) return null;
    const dec = decodedAudioMap.get(item.id);
    return {
      id: item.id,
      name: item.name,
      duration: dec?.duration ?? item.duration,
      rmsEnvelope: dec?.rmsEnvelope,
      envelopeHz: dec?.envelopeHz ?? 20,
    };
  }, [storedVoices, selectedSingleVoiceId, decodedAudioMap]);

  const normalizedVoiceCache = useMemo(() => {
    const bufferMap = new Map<string, AudioBuffer>();
    const statsMap = new Map<string, VoiceLoudnessStats>();
    decodedAudioMap.forEach((info, id) => {
      const res = normalizeAudioBuffer(info.buffer, settings.normalizeVoiceTargetDb);
      bufferMap.set(id, res.buffer);
      statsMap.set(id, res.stats);
    });
    return { bufferMap, statsMap };
  }, [decodedAudioMap, settings.normalizeVoiceTargetDb]);

  const getEffectiveVoiceBuffer = useCallback(
    (id: string): AudioBuffer | null => {
      if (settings.normalizeVoiceEnabled) {
        const norm = normalizedVoiceCache.bufferMap.get(id);
        if (norm) return norm;
      }
      return decodedAudioMap.get(id)?.buffer ?? null;
    },
    [settings.normalizeVoiceEnabled, normalizedVoiceCache, decodedAudioMap]
  );

  const buildPiperLineKey = useCallback(
    (
      modelId: string,
      speakerId: number,
      speed: number,
      noiseScale: number,
      noiseW: number,
      bilingualEnabled: boolean,
      rawLine: string
    ) =>
      buildPiperCacheKey({
        modelId,
        speakerId,
        speed,
        noiseScale,
        noiseW,
        bilingualEnabled,
        rawLine,
      }),
    []
  );

  const activePiperModel = useMemo(
    () => piperModels.find((m) => m.id === selectedPiperModelId) ?? null,
    [piperModels, selectedPiperModelId]
  );

  const resolvedPiperInference = useMemo(
    () =>
      resolvePiperInferenceConfig(activePiperModel?.config, {
        speed: piperSpeed,
        emotion: piperEmotion,
        noiseScale: piperCustomNoiseScale,
        noiseW: piperCustomNoiseW,
      }),
    [
      activePiperModel,
      piperSpeed,
      piperEmotion,
      piperCustomNoiseScale,
      piperCustomNoiseW,
    ]
  );

  useEffect(() => {
    try {
      localStorage.setItem('daoly_piper_emotion_v1', piperEmotion);
    } catch {
      // ignore storage errors
    }
  }, [piperEmotion]);

  const handlePiperEmotionChange = useCallback(
    (nextEmotion: PiperEmotionKey) => {
      if (nextEmotion === 'custom') {
        setPiperCustomNoiseScale(resolvedPiperInference.noise_scale);
        setPiperCustomNoiseW(resolvedPiperInference.noise_w);
      } else {
        const nextResolved = resolvePiperInferenceConfig(activePiperModel?.config, {
          speed: piperSpeed,
          emotion: nextEmotion,
        });
        setPiperCustomNoiseScale(nextResolved.noise_scale);
        setPiperCustomNoiseW(nextResolved.noise_w);
      }
      setPiperEmotion(nextEmotion);
    },
    [activePiperModel, piperSpeed, resolvedPiperInference]
  );

  const activePiperKeys = useMemo(() => {
    const keys = new Set<string>();
    if (!activePiperModel) return keys;
    for (const line of scriptLines) {
      keys.add(
        buildPiperLineKey(
          activePiperModel.id,
          selectedPiperSpeakerId,
          piperSpeed,
          resolvedPiperInference.noise_scale,
          resolvedPiperInference.noise_w,
          settings.bilingualEnabled,
          line
        )
      );
    }
    return keys;
  }, [
    activePiperModel,
    scriptLines,
    selectedPiperSpeakerId,
    piperSpeed,
    resolvedPiperInference.noise_scale,
    resolvedPiperInference.noise_w,
    settings.bilingualEnabled,
    buildPiperLineKey,
  ]);

  const piperSceneClips = useMemo(() => {
    if (!activePiperModel) return [];
    return scriptLines.map((line, idx) => {
      const key = buildPiperLineKey(
        activePiperModel.id,
        selectedPiperSpeakerId,
        piperSpeed,
        resolvedPiperInference.noise_scale,
        resolvedPiperInference.noise_w,
        settings.bilingualEnabled,
        line
      );
      const hit = piperSceneCache[key];
      return hit
        ? {
            id: hit.id,
            name: `AI Scene ${idx + 1}`,
            duration: hit.duration,
            segmentTimings: hit.segmentTimings,
          }
        : undefined;
    });
  }, [
    activePiperModel,
    scriptLines,
    selectedPiperSpeakerId,
    piperSpeed,
    resolvedPiperInference.noise_scale,
    resolvedPiperInference.noise_w,
    settings.bilingualEnabled,
    piperSceneCache,
    buildPiperLineKey,
  ]);

  const piperSyncedCount = useMemo(
    () => piperSceneClips.filter(Boolean).length,
    [piperSceneClips]
  );

  const fallbackSceneCount = useMemo(() => {
    if (scriptLines.length > 0) return scriptLines.length;
    if (voiceMode === 'multi-audio' && multiFolderClips.length > 0) {
      return multiFolderClips.length;
    }
    return images.length;
  }, [scriptLines.length, voiceMode, multiFolderClips.length, images.length]);

  const effectiveSceneOrder = useMemo(
    () => reconcileSceneOrder(sceneOrder, fallbackSceneCount),
    [sceneOrder, fallbackSceneCount]
  );

  const isCustomSceneOrder = useMemo(
    () => !isIdentitySceneOrder(effectiveSceneOrder),
    [effectiveSceneOrder]
  );

  const orderedTimelineInputs = useMemo(
    () =>
      applySceneOrderToTimelineInputs({
        sceneOrder: effectiveSceneOrder,
        lines: scriptLines,
        images,
        mediaOverrides,
        multiAudioClips: multiFolderClips,
        piperSceneClips,
        fallbackCount: fallbackSceneCount,
      }),
    [
      effectiveSceneOrder,
      scriptLines,
      images,
      mediaOverrides,
      multiFolderClips,
      piperSceneClips,
      fallbackSceneCount,
    ]
  );

  const handleReorderScenes = useCallback(
    (fromIndex: number, toIndex: number) => {
      if (fromIndex === toIndex) return;
      setIsPlaying(false);
      setSceneOrder((prev) => {
        const base = reconcileSceneOrder(prev, fallbackSceneCount);
        return moveSceneOrderItem(base, fromIndex, toIndex);
      });
      setNotice(
        `Đã chuyển Cảnh ${fromIndex + 1} sang vị trí Cảnh ${toIndex + 1} (kịch bản gốc giữ nguyên).`
      );
    },
    [fallbackSceneCount]
  );

  const handleResetSceneOrder = useCallback(() => {
    setIsPlaying(false);
    setSceneOrder([]);
    setNotice('Đã khôi phục thứ tự cảnh theo kịch bản gốc.');
  }, []);

  const fullScenes = useMemo(() => {
    return buildScenesTimeline({
      lines: orderedTimelineInputs.orderedLines,
      images,
      mediaOverrides: orderedTimelineInputs.orderedMediaOverrides,
      sourceIndices: orderedTimelineInputs.sourceIndices,
      bilingualEnabled: settings.bilingualEnabled,
      mode: voiceMode,
      pauseBetweenScenes: settings.pauseBetweenScenes,
      ttsSpeed: voiceMode === 'piper-onnx' ? piperSpeed : ttsRate,
      singleAudio: singleVoiceData,
      multiAudioClips: orderedTimelineInputs.orderedMultiAudioClips,
      piperSceneClips: orderedTimelineInputs.orderedPiperSceneClips,
    });
  }, [
    orderedTimelineInputs,
    images,
    settings.bilingualEnabled,
    voiceMode,
    settings.pauseBetweenScenes,
    ttsRate,
    piperSpeed,
    singleVoiceData,
  ]);

  const seriesParts = useMemo(() => {
    return partitionSeriesScenes(fullScenes, {
      seriesSplitEnabled: settings.seriesSplitEnabled,
      seriesMaxDurationSec: settings.seriesMaxDurationSec,
      ctaEnabled: settings.ctaEnabled,
      ctaText: settings.ctaText,
      ctaDuration: settings.ctaDuration,
      infiniteLoopEnabled: settings.infiniteLoopEnabled,
      hookText: settings.hookText,
    });
  }, [
    fullScenes,
    settings.seriesSplitEnabled,
    settings.seriesMaxDurationSec,
    settings.ctaEnabled,
    settings.ctaText,
    settings.ctaDuration,
    settings.infiniteLoopEnabled,
    settings.hookText,
  ]);

  const safePartIndex = Math.min(
    activePartIndex,
    Math.max(0, seriesParts.length - 1)
  );
  const activePart = seriesParts[safePartIndex] ?? null;
  const activeScenes = activePart ? activePart.scenes : fullScenes;
  const totalDuration = activePart ? activePart.totalDuration : 0;

  const photoSlides = useMemo(
    () =>
      buildPhotoPostSlides({
        lines: orderedTimelineInputs.orderedLines,
        images,
        mediaOverrides: orderedTimelineInputs.orderedMediaOverrides,
        bilingualEnabled: settings.bilingualEnabled,
        composeMode: 'combined',
      }),
    [
      orderedTimelineInputs.orderedLines,
      orderedTimelineInputs.orderedMediaOverrides,
      images,
      settings.bilingualEnabled,
    ]
  );

  const safePhotoIndex =
    photoSlides.length > 0
      ? Math.min(activePhotoIndex, photoSlides.length - 1)
      : 0;

  useEffect(() => {
    if (photoSlides.length === 0 && activePhotoIndex !== 0) {
      setActivePhotoIndex(0);
    } else if (photoSlides.length > 0 && activePhotoIndex >= photoSlides.length) {
      setActivePhotoIndex(photoSlides.length - 1);
    }
  }, [photoSlides.length, activePhotoIndex]);

  const duplicateTrackerMatch = useMemo(
    () => findDuplicateContentMatch(trackerEntries, settings.hookText, scriptText),
    [trackerEntries, settings.hookText, scriptText]
  );

  const resolveCurrentChannelName = useCallback(
    () =>
      activePresetName.trim() ||
      settings.watermarkText.trim() ||
      'Kênh mặc định',
    [activePresetName, settings.watermarkText]
  );

  const handleSaveCurrentToTracker = useCallback(
    (status: ContentTrackerStatus = 'draft') => {
      if (!settings.hookText.trim() && !scriptText.trim()) return;
      let wasUpdated = false;
      setTrackerEntries((prev) => {
        const res = upsertContentTrackerEntry(prev, {
          hookText: settings.hookText,
          scriptText,
          topicKey: suggestTopicKey,
          scriptLanguage: suggestLanguage,
          channelName: resolveCurrentChannelName(),
          aspectRatio: settings.aspectRatio,
          lineCount: scriptLines.length,
          durationSec: totalDuration,
          status,
        });
        wasUpdated = res.updatedExisting;
        return res.entries;
      });
      setNotice(
        wasUpdated
          ? `Đã cập nhật trạng thái nội dung trong Sổ theo dõi (${resolveCurrentChannelName()}).`
          : `Đã lưu bài hiện tại vào Sổ theo dõi (${resolveCurrentChannelName()}).`
      );
    },
    [
      settings.hookText,
      settings.aspectRatio,
      scriptText,
      suggestTopicKey,
      suggestLanguage,
      resolveCurrentChannelName,
      scriptLines.length,
      totalDuration,
    ]
  );

  const handleLoadTrackerEntry = useCallback((entry: ContentTrackerEntry) => {
    setIsPlaying(false);
    setSceneOrder([]);
    setScriptText(entry.scriptText);
    setSettings((prev) => ({
      ...prev,
      hookEnabled: true,
      hookText: entry.hookText,
      bilingualEnabled: entry.scriptLanguage === 'bilingual',
    }));
    setSuggestLanguage(entry.scriptLanguage);
    try {
      localStorage.setItem('daoly_suggest_language_v1', entry.scriptLanguage);
    } catch {
      // ignore storage errors
    }
    if (isValidFreeScriptTopicSelection(entry.topicKey)) {
      setSuggestTopicKey(entry.topicKey);
      try {
        localStorage.setItem('daoly_suggest_topic_v1', entry.topicKey);
      } catch {
        // ignore storage errors
      }
    }
    setNotice(`Đã nạp lại kịch bản "${entry.hookText || 'Không tiêu đề'}" từ Sổ theo dõi.`);
  }, []);

  const handleExportTrackerJson = useCallback(() => {
    const jsonStr = serializeTrackerJson(trackerEntries);
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DaoLy_SoNoiDung_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    setNotice(`Đã xuất sao lưu ${trackerEntries.length} mục trong Sổ nội dung (.JSON).`);
  }, [trackerEntries]);

  const handleImportTrackerJson = useCallback(async (file: File) => {
    try {
      const raw = await file.text();
      const parsed = parseTrackerJson(raw);
      if (!parsed) {
        setNotice('Tệp JSON không đúng định dạng Sổ theo dõi nội dung.');
        return;
      }
      setTrackerEntries((prev) => {
        let next = [...prev];
        for (let i = parsed.length - 1; i >= 0; i--) {
          const item = parsed[i];
          next = upsertContentTrackerEntry(next, {
            hookText: item.hookText,
            scriptText: item.scriptText,
            topicKey: item.topicKey,
            scriptLanguage: item.scriptLanguage,
            channelName: item.channelName,
            aspectRatio: item.aspectRatio,
            lineCount: item.lineCount,
            durationSec: item.durationSec,
            status: item.status,
            note: item.note,
            now: item.updatedAt,
          }).entries;
        }
        return next;
      });
      setNotice(`Đã nhập & gộp ${parsed.length} mục vào Sổ theo dõi nội dung.`);
    } catch {
      setNotice('Không thể đọc tệp JSON Sổ theo dõi nội dung này.');
    }
  }, []);

  const estimatedExport = useMemo(
    () =>
      computeEstimatedExportSummary({
        seriesParts,
        voiceMode,
        ttsRate,
        piperSpeed,
      }),
    [seriesParts, voiceMode, ttsRate, piperSpeed]
  );

  useEffect(() => {
    if (activePartIndex >= seriesParts.length && seriesParts.length > 0) {
      setActivePartIndex(0);
      setCurrentTime(0);
    }
  }, [seriesParts.length, activePartIndex]);

  const activePartLocalSceneIndex = useMemo(() => {
    if (activeScenes.length === 0) return 0;
    const idx = activeScenes.findIndex(
      (s) => currentTime >= s.startTime && currentTime < s.endTime
    );
    return idx === -1 ? activeScenes.length - 1 : idx;
  }, [activeScenes, currentTime]);

  // Global scene index matching fullScenes (for highlighting in left Panel 05)
  const globalSceneOffset = useMemo(() => {
    let offset = 0;
    for (let i = 0; i < safePartIndex; i++) {
      offset += seriesParts[i]?.scenes.length ?? 0;
    }
    return offset;
  }, [seriesParts, safePartIndex]);

  const globalActiveSceneIndex = globalSceneOffset + activePartLocalSceneIndex;

  // Keep HTMLVideoElement synchronized during playback and scrubbing
  useEffect(() => {
    const activeSc = isPhotoMode
      ? photoSlides[safePhotoIndex]
      : activeScenes[activePartLocalSceneIndex];
    const activeUrl = activeSc?.media.kind === 'video' ? activeSc.media.url : null;

    mediaCacheRef.current.forEach((el, url) => {
      if (!(el instanceof HTMLVideoElement)) return;
      if (!isPhotoMode && isPlaying && url === activeUrl) {
        if (el.paused) {
          el.play().catch(() => {});
        }
      } else {
        if (!el.paused) {
          el.pause();
        }
        if (
          (!isPlaying || isPhotoMode) &&
          url === activeUrl &&
          activeSc &&
          Number.isFinite(el.duration) &&
          el.duration > 0
        ) {
          const target = isPhotoMode
            ? Math.min(0.5, el.duration * 0.2)
            : Math.max(0, (currentTime - activeSc.startTime) % el.duration);
          if (Math.abs(el.currentTime - target) > 0.12) {
            el.currentTime = target;
          }
        }
      }
    });
  }, [isPhotoMode, isPlaying, activeScenes, activePartLocalSceneIndex, currentTime, photoSlides, safePhotoIndex]);

  // Draw canvas frame whenever visual state or playhead updates
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (isPhotoMode) {
      const currentSlide = photoSlides[safePhotoIndex];
      renderVideoFrame(
        ctx,
        currentSlide ? [currentSlide] : [],
        mediaCacheRef.current,
        0,
        currentSlide ? Math.max(1, currentSlide.duration) : 1,
        settings,
        {
          stillImageMode: true,
        }
      );
      return;
    }

    const hasBgmAudio =
      (selectedBgmId !== 'none' && settings.bgmVolume > 0) ||
      (settings.ambientSoundEnabled &&
        settings.ambientSoundType !== 'none' &&
        settings.ambientSoundVolume > 0);

    renderVideoFrame(
      ctx,
      activeScenes,
      mediaCacheRef.current,
      currentTime,
      totalDuration,
      settings,
      {
        seriesBadge: activePart?.seriesBadge,
        hookTextOverride: activePart?.hookText,
        ctaText: activePart?.ctaText,
        ctaDuration: activePart?.ctaDuration,
        hasBgm: hasBgmAudio,
      }
    );
  }, [
    isPhotoMode,
    photoSlides,
    safePhotoIndex,
    activeScenes,
    activePart,
    currentTime,
    totalDuration,
    settings,
    selectedBgmId,
    mediaLoadedVersion,
    fontLoadedVersion,
    stageViewMode,
  ]);

  useEffect(() => {
    let active = true;
    ensureStudioFontsLoaded(settings).then((loaded) => {
      if (active && loaded) {
        setFontLoadedVersion((v) => v + 1);
      }
    });
    return () => {
      active = false;
    };
  }, [
    settings.subtitlePreset,
    settings.hookStyle,
    settings.subtitleFont,
    settings.englishFont,
    settings.hookFont,
    settings.authorFont,
    settings.chromeFont,
  ]);

  // Stop all active WebAudio preview nodes & TTS speech
  const stopPreviewAudio = useCallback(() => {
    activePreviewAudioRef.current.forEach((node) => {
      try {
        node.stop();
      } catch {
        // ignore
      }
    });
    activePreviewAudioRef.current = [];
    previewBgmGainRef.current = null;
    previewAmbientGainRef.current = null;
    setIsPreviewingBgmOffset(false);
    stopTtsSpeech();
    lastSpokenSceneRef.current = -1;
    ttsSyncRef.current = { sceneIdx: -1, started: false, ended: true, startPerf: 0 };
  }, []);

  // Update live preview BGM & Ambient gain immediately when sliders drag
  useEffect(() => {
    if (previewBgmGainRef.current) {
      previewBgmGainRef.current.gain.value = settings.bgmVolume;
    }
  }, [settings.bgmVolume]);

  useEffect(() => {
    if (previewAmbientGainRef.current) {
      previewAmbientGainRef.current.gain.value = settings.ambientSoundEnabled
        ? settings.ambientSoundVolume
        : 0;
    }
  }, [settings.ambientSoundEnabled, settings.ambientSoundVolume]);

  // Schedule preview audio starting from `fromTime`
  const startPreviewAudioFrom = useCallback(
    (
      fromTime: number,
      overridePiperCache?: Record<
        string,
        {
          id: string;
          duration: number;
          buffer: AudioBuffer;
          segmentTimings: SpeechSegmentTiming[];
        }
      >,
      overrideScenes?: typeof activeScenes,
      overrideTotalDur?: number
    ) => {
      stopPreviewAudio();
      const targetScenes = overrideScenes ?? activeScenes;
      const targetTotal = overrideTotalDur ?? totalDuration;
      const remaining = Math.max(0, targetTotal - fromTime);
      if (remaining <= 0) return;

      try {
        const ctx = getAudioContext();
        const now = ctx.currentTime;

        // 1. Voice track
        if (voiceMode === 'single-audio' && singleVoiceData) {
          const effBuf = getEffectiveVoiceBuffer(singleVoiceData.id);
          const baseOffset = targetScenes[0]?.audioStartOffset ?? 0;
          const absStart = baseOffset + fromTime;
          if (effBuf && absStart < effBuf.duration) {
            const playDur = Math.min(effBuf.duration - absStart, remaining);
            if (playDur > 0.01) {
              const src = ctx.createBufferSource();
              src.buffer = effBuf;
              src.connect(ctx.destination);
              src.start(now, Math.max(0, absStart), playDur);
              activePreviewAudioRef.current.push(src);
            }
          }
        } else if (voiceMode === 'multi-audio' || voiceMode === 'piper-onnx') {
          const pCache = overridePiperCache ?? piperSceneCache;
          for (const sc of targetScenes) {
            if (!sc.audioId || sc.endTime <= fromTime) continue;
            const buf =
              voiceMode === 'piper-onnx'
                ? pCache[sc.audioId]?.buffer
                : getEffectiveVoiceBuffer(sc.audioId);
            if (!buf || buf.duration <= 0) continue;
            const offsetInScene = Math.max(0, fromTime - sc.startTime);
            const playDur = Math.min(buf.duration - offsetInScene, sc.audioDuration - offsetInScene);
            if (offsetInScene >= sc.audioDuration || offsetInScene >= buf.duration || playDur <= 0.01) {
              continue;
            }
            const delay = Math.max(0, sc.startTime - fromTime);
            const src = ctx.createBufferSource();
            src.buffer = buf;
            src.connect(ctx.destination);
            src.start(now + delay, offsetInScene, playDur);
            activePreviewAudioRef.current.push(src);
          }
        }

        // 2. Intro Hook SFX at 0.0s
        if (introSfxBuffer && introSfxBuffer.duration > 0 && fromTime < introSfxBuffer.duration) {
          const sfxDur = Math.min(introSfxBuffer.duration - fromTime, remaining);
          if (sfxDur > 0.01) {
            const sfxSrc = ctx.createBufferSource();
            sfxSrc.buffer = introSfxBuffer;
            sfxSrc.connect(ctx.destination);
            sfxSrc.start(now, Math.max(0, fromTime), sfxDur);
            activePreviewAudioRef.current.push(sfxSrc);
          }
        }

        // 3. BGM at fixed volume from user-selected chorus/start offset
        if (selectedBgmId !== 'none') {
          const bgmBuf = decodedBgmMap.get(selectedBgmId);
          if (bgmBuf && bgmBuf.duration > 0 && settings.bgmVolume > 0) {
            const bgmOffset = clampBgmStartOffset(settings.bgmStartOffset, bgmBuf.duration);
            const src = ctx.createBufferSource();
            src.buffer = bgmBuf;
            src.loop = true;
            const gain = ctx.createGain();
            gain.gain.value = settings.bgmVolume;
            src.connect(gain);
            gain.connect(ctx.destination);
            src.start(now, (bgmOffset + fromTime) % bgmBuf.duration, remaining);
            previewBgmGainRef.current = gain;
            activePreviewAudioRef.current.push(src);
          }
        }

        // 4. Offline Ambient Texture (rain, vinyl crackle, ocean surf)
        if (
          settings.ambientSoundEnabled &&
          ambientBuffer &&
          ambientBuffer.duration > 0 &&
          settings.ambientSoundVolume > 0
        ) {
          const ambSrc = ctx.createBufferSource();
          ambSrc.buffer = ambientBuffer;
          ambSrc.loop = true;
          const ambGain = ctx.createGain();
          ambGain.gain.value = settings.ambientSoundVolume;
          ambSrc.connect(ambGain);
          ambGain.connect(ctx.destination);
          ambSrc.start(now, fromTime % ambientBuffer.duration, remaining);
          previewAmbientGainRef.current = ambGain;
          activePreviewAudioRef.current.push(ambSrc);
        }
      } catch {
        // Keep visual preview playback running even if WebAudio is blocked or unsupported
      }
    },
    [
      stopPreviewAudio,
      totalDuration,
      voiceMode,
      singleVoiceData,
      getEffectiveVoiceBuffer,
      piperSceneCache,
      activeScenes,
      introSfxBuffer,
      ambientBuffer,
      selectedBgmId,
      decodedBgmMap,
      settings.bgmVolume,
      settings.bgmStartOffset,
      settings.ambientSoundEnabled,
      settings.ambientSoundVolume,
    ]
  );

  // Playback RAF Loop with real-time Web Speech TTS boundary synchronization
  useEffect(() => {
    if (!isPlaying) {
      stopPreviewAudio();
      return;
    }

    let rafId = 0;
    const loop = () => {
      const nowPerf = performance.now();
      const elapsed = (nowPerf - playStartPerfRef.current) / 1000;
      let nextTime = playStartTimelineRef.current + elapsed;

      if (voiceMode === 'builtin-tts') {
        const idx = activeScenes.findIndex(
          (s) => nextTime >= s.startTime && nextTime < s.endTime
        );
        if (idx !== -1 && idx !== lastSpokenSceneRef.current) {
          lastSpokenSceneRef.current = idx;
          const sc = activeScenes[idx];
          const speakStr = cleanTextForTts(sc.text);
          if (speakStr) {
            ttsSyncRef.current = {
              sceneIdx: idx,
              started: false,
              ended: false,
              startPerf: nowPerf,
            };
            speakTextWithTts(
              speakStr,
              {
                voiceURI: selectedTtsUri,
                rate: ttsRate,
                pitch: ttsPitch,
              },
              {
                onStart: () => {
                  if (ttsSyncRef.current.sceneIdx === idx) {
                    ttsSyncRef.current.started = true;
                  }
                },
                onBoundary: (charIndex) => {
                  if (ttsSyncRef.current.sceneIdx !== idx || sc.words.length === 0) return;
                  let runningChar = 0;
                  let matchedWordIdx = 0;
                  for (let wi = 0; wi < sc.words.length; wi++) {
                    const wLen = sc.words[wi].word.length;
                    if (charIndex <= runningChar + wLen) {
                      matchedWordIdx = wi;
                      break;
                    }
                    runningChar += wLen + 1;
                    matchedWordIdx = wi;
                  }
                  const targetWord = sc.words[matchedWordIdx];
                  if (targetWord) {
                    const currentEst =
                      playStartTimelineRef.current +
                      (performance.now() - playStartPerfRef.current) / 1000;
                    if (Math.abs(currentEst - targetWord.start) > 0.16) {
                      playStartTimelineRef.current = targetWord.start;
                      playStartPerfRef.current = performance.now();
                    }
                  }
                },
                onEnd: () => {
                  if (ttsSyncRef.current.sceneIdx === idx) {
                    const spokeMs = performance.now() - ttsSyncRef.current.startPerf;
                    const actuallySpoke =
                      ttsSyncRef.current.started && ttsVoices.length > 0 && spokeMs > 350;
                    ttsSyncRef.current.ended = true;
                    if (actuallySpoke) {
                      const spokenEnd = sc.startTime + sc.audioDuration;
                      const curPos =
                        playStartTimelineRef.current +
                        (performance.now() - playStartPerfRef.current) / 1000;
                      if (curPos < spokenEnd - 0.08) {
                        playStartTimelineRef.current = spokenEnd;
                        playStartPerfRef.current = performance.now();
                      }
                    }
                  }
                },
                onError: () => {
                  if (ttsSyncRef.current.sceneIdx === idx) {
                    ttsSyncRef.current.ended = true;
                  }
                },
              }
            );
          } else {
            ttsSyncRef.current.ended = true;
          }
        }

        const curIdx = lastSpokenSceneRef.current;
        if (
          curIdx !== -1 &&
          ttsVoices.length > 0 &&
          ttsSyncRef.current.sceneIdx === curIdx &&
          ttsSyncRef.current.started &&
          !ttsSyncRef.current.ended
        ) {
          const curScene = activeScenes[curIdx];
          if (curScene) {
            const holdAt = Math.max(
              curScene.startTime + 0.2,
              curScene.startTime + curScene.audioDuration - 0.04
            );
            const waitSec = (nowPerf - ttsSyncRef.current.startPerf) / 1000;
            if (nextTime > holdAt && waitSec < curScene.audioDuration + 3.5) {
              nextTime = holdAt;
              playStartTimelineRef.current = holdAt;
              playStartPerfRef.current = nowPerf;
            }
          }
        }
      }

      if (nextTime >= totalDuration) {
        setCurrentTime(totalDuration);
        setIsPlaying(false);
        return;
      }

      setCurrentTime(nextTime);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [
    isPlaying,
    totalDuration,
    voiceMode,
    activeScenes,
    ttsVoices.length,
    selectedTtsUri,
    ttsRate,
    ttsPitch,
    stopPreviewAudio,
  ]);

  // Automatic LRU cleanup: evict stale Piper AudioBuffers when scriptLines or active voice config changes
  useEffect(() => {
    if (isSynthesizingPiper || isExporting || isBatchRunning) return;
    if (Object.keys(piperSceneCacheRef.current).length === 0) return;

    const timer = window.setTimeout(() => {
      setPiperSceneCache((prev) => {
        const pruned = prunePiperCacheLRU(prev, activePiperKeys, {
          maxUnusedEntries: 0,
          maxEntries: Math.max(PIPER_CACHE_DEFAULT_MAX_ENTRIES, activePiperKeys.size),
          maxBytes: PIPER_CACHE_DEFAULT_MAX_TOTAL_BYTES,
        });
        if (pruned.evictedCount === 0) return prev;
        piperSceneCacheRef.current = pruned.cache;
        return pruned.cache;
      });
    }, 450);

    return () => window.clearTimeout(timer);
  }, [activePiperKeys, isSynthesizingPiper, isExporting, isBatchRunning]);

  const ensurePiperAudioForLines = useCallback(
    async (
      linesToSynth: string[],
      model: StoredPiperModel,
      speakerId: number,
      speed: number,
      bilingualEnabled: boolean,
      emotion: PiperEmotionKey,
      noiseScale: number,
      noiseW: number
    ) => {
      const targetKeys = new Set<string>();
      const orderedKeys: string[] = [];
      for (const ln of linesToSynth) {
        const key = buildPiperLineKey(
          model.id,
          speakerId,
          speed,
          noiseScale,
          noiseW,
          bilingualEnabled,
          ln
        );
        targetKeys.add(key);
        orderedKeys.push(key);
      }

      const lruBudget = {
        maxUnusedEntries: 0,
        maxEntries: Math.max(PIPER_CACHE_DEFAULT_MAX_ENTRIES, targetKeys.size),
        maxBytes: PIPER_CACHE_DEFAULT_MAX_TOTAL_BYTES,
      };

      const initialSnapshot = touchPiperCacheEntries(piperSceneCacheRef.current, targetKeys);
      const initialPruned = prunePiperCacheLRU(initialSnapshot, targetKeys, lruBudget);
      let workingCache = initialPruned.cache;

      if (initialPruned.evictedCount > 0 || initialSnapshot !== piperSceneCacheRef.current) {
        piperSceneCacheRef.current = workingCache;
        setPiperSceneCache(workingCache);
      }

      const hasMissing = orderedKeys.some((key) => !workingCache[key]);
      if (!hasMissing) {
        return workingCache;
      }

      setIsSynthesizingPiper(true);
      try {
        for (let i = 0; i < linesToSynth.length; i++) {
          const ln = linesToSynth[i];
          const key = orderedKeys[i];
          if (workingCache[key]) continue;
          setPiperProgressText(`Đang tạo cảnh ${i + 1}/${linesToSynth.length}...`);
          const { wavBlob, segmentTimings } = await synthesizePiperSpeech({
            model,
            text: ln,
            speed,
            speakerId,
            bilingualEnabled,
            emotion,
            noiseScale,
            noiseW,
          });
          const dec = await decodeAudioAndEnvelope(wavBlob);
          const upserted = upsertPiperCacheEntry(
            piperSceneCacheRef.current,
            key,
            {
              id: key,
              duration: dec.duration,
              buffer: dec.buffer,
              segmentTimings,
              lastUsedAt: nextPiperCacheAccessTime(),
              byteSize: estimateAudioBufferBytes(dec.buffer),
            },
            targetKeys,
            lruBudget
          );
          workingCache = upserted.cache;
          piperSceneCacheRef.current = workingCache;
          setPiperSceneCache(workingCache);
        }
      } finally {
        setIsSynthesizingPiper(false);
        setPiperProgressText('');
      }
      return workingCache;
    },
    [buildPiperLineKey]
  );

  const handleTogglePlay = async () => {
    if (activeScenes.length === 0 || totalDuration <= 0.05) return;
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }

    if (voiceMode === 'piper-onnx') {
      if (!activePiperModel) {
        setNotice(
          'Chưa chọn model .ONNX — đang phát xem trước hình ảnh & nhạc nền. Hãy nạp cặp file .onnx & .onnx.json ở tab 2. Giọng & Nhạc để nghe giọng AI.'
        );
      } else {
        try {
          const freshCache = await ensurePiperAudioForLines(
            scriptLines,
            activePiperModel,
            selectedPiperSpeakerId,
            piperSpeed,
            settings.bilingualEnabled,
            piperEmotion,
            resolvedPiperInference.noise_scale,
            resolvedPiperInference.noise_w
          );
          const freshClips = scriptLines.map((line, idx) => {
            const key = buildPiperLineKey(
              activePiperModel.id,
              selectedPiperSpeakerId,
              piperSpeed,
              resolvedPiperInference.noise_scale,
              resolvedPiperInference.noise_w,
              settings.bilingualEnabled,
              line
            );
            const hit = freshCache[key];
            return hit
              ? {
                  id: hit.id,
                  name: `AI ${idx + 1}`,
                  duration: hit.duration,
                  segmentTimings: hit.segmentTimings,
                }
              : undefined;
          });
          const orderedForPlay = applySceneOrderToTimelineInputs({
            sceneOrder: effectiveSceneOrder,
            lines: scriptLines,
            images,
            mediaOverrides,
            multiAudioClips: multiFolderClips,
            piperSceneClips: freshClips,
            fallbackCount: fallbackSceneCount,
          });
          const freshFull = buildScenesTimeline({
            lines: orderedForPlay.orderedLines,
            images,
            mediaOverrides: orderedForPlay.orderedMediaOverrides,
            sourceIndices: orderedForPlay.sourceIndices,
            bilingualEnabled: settings.bilingualEnabled,
            mode: 'piper-onnx',
            pauseBetweenScenes: settings.pauseBetweenScenes,
            ttsSpeed: piperSpeed,
            piperSceneClips: orderedForPlay.orderedPiperSceneClips,
          });
          const freshParts = partitionSeriesScenes(freshFull, {
            seriesSplitEnabled: settings.seriesSplitEnabled,
            seriesMaxDurationSec: settings.seriesMaxDurationSec,
            ctaEnabled: settings.ctaEnabled,
            ctaText: settings.ctaText,
            ctaDuration: settings.ctaDuration,
            infiniteLoopEnabled: settings.infiniteLoopEnabled,
            hookText: settings.hookText,
          });
          const part = freshParts[Math.min(safePartIndex, Math.max(0, freshParts.length - 1))];
          const partScenes = part ? part.scenes : freshFull;
          const partDur = part ? part.totalDuration : 0;
          const startAt = currentTime >= Math.max(0.1, partDur) - 0.05 ? 0 : currentTime;
          setCurrentTime(startAt);
          playStartTimelineRef.current = startAt;
          playStartPerfRef.current = performance.now();
          startPreviewAudioFrom(startAt, freshCache, partScenes, partDur);
          setIsPlaying(true);
          return;
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Lỗi chạy model .ONNX';
          setNotice(`Không thể tổng hợp giọng .ONNX (${msg}) — đang phát xem trước hình ảnh & nhạc nền.`);
        }
      }
    }

    const startAt = currentTime >= totalDuration - 0.05 ? 0 : currentTime;
    setCurrentTime(startAt);
    playStartTimelineRef.current = startAt;
    playStartPerfRef.current = performance.now();
    startPreviewAudioFrom(startAt);
    setIsPlaying(true);
  };

  const handleRestart = () => {
    setCurrentTime(0);
    if (isPlaying) {
      playStartTimelineRef.current = 0;
      playStartPerfRef.current = performance.now();
      startPreviewAudioFrom(0);
    }
  };

  const handleSeek = (time: number) => {
    const clamped = Math.max(0, Math.min(totalDuration, time));
    setCurrentTime(clamped);
    if (isPlaying) {
      playStartTimelineRef.current = clamped;
      playStartPerfRef.current = performance.now();
      startPreviewAudioFrom(clamped);
    }
  };

  const handleJumpFromFullScene = (globalStartTimeOrPhotoIndex: number) => {
    if (isPhotoMode) {
      const clampedIdx = Math.max(
        0,
        Math.min(Math.max(0, photoSlides.length - 1), Math.round(globalStartTimeOrPhotoIndex))
      );
      setActivePhotoIndex(clampedIdx);
      return;
    }

    const targetGlobalIdx = fullScenes.findIndex(
      (s) => Math.abs(s.startTime - globalStartTimeOrPhotoIndex) < 0.01
    );
    if (targetGlobalIdx === -1) {
      handleSeek(globalStartTimeOrPhotoIndex);
      return;
    }
    let acc = 0;
    for (let pIdx = 0; pIdx < seriesParts.length; pIdx++) {
      const part = seriesParts[pIdx];
      if (targetGlobalIdx < acc + part.scenes.length) {
        const localSc = part.scenes[targetGlobalIdx - acc];
        setActivePartIndex(pIdx);
        setCurrentTime(localSc.startTime);
        if (isPlaying) {
          playStartTimelineRef.current = localSc.startTime;
          playStartPerfRef.current = performance.now();
          startPreviewAudioFrom(localSc.startTime);
        }
        return;
      }
      acc += part.scenes.length;
    }
  };

  // Media Upload (Images + Videos)
  const handleUploadImages = (files: FileList) => {
    const valid = Array.from(files)
      .filter((f) => isImageFile(f) || isVideoFile(f))
      .sort((a, b) => naturalSortNames(a.name, b.name));

    if (valid.length === 0) {
      setNotice('Không tìm thấy tệp ảnh hoặc video hợp lệ trong lựa chọn vừa rồi.');
      return;
    }
    setNotice(null);

    const created: SceneMediaAsset[] = valid.map((f, i) => {
      const url = URL.createObjectURL(f);
      mediaLifecycleRef.current?.trackBlobUrl(url);
      return {
        id: `media-${Date.now()}-${i}`,
        name: f.name,
        url,
        kind: isVideoFile(f) ? 'video' : 'image',
      };
    });

    setImages((prev) => {
      const customOnly = prev.filter((p) => !p.isDefault);
      return [...customOnly, ...created];
    });

    created.forEach((asset) => {
      if (asset.kind === 'video') {
        generateVideoThumbnailUrl(asset.url).then((thumbUrl) => {
          if (!thumbUrl) return;
          setImages((prev) =>
            prev.some((it) => it.id === asset.id)
              ? prev.map((it) => (it.id === asset.id ? { ...it, thumbUrl } : it))
              : prev
          );
        });
      }
    });
  };

  const handleRemoveImage = (id: string) => {
    setImages((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleOverrideSceneMedia = (sceneIndex: number, file: File) => {
    if (!isImageFile(file) && !isVideoFile(file)) {
      setNotice('Chỉ hỗ trợ ảnh (JPG/PNG/WEBP) hoặc video (MP4/MOV/WEBM).');
      return;
    }
    const url = URL.createObjectURL(file);
    mediaLifecycleRef.current?.trackBlobUrl(url);
    const kind = isVideoFile(file) ? 'video' : 'image';
    const asset: SceneMediaAsset = {
      id: `override-${sceneIndex}-${Date.now()}`,
      name: file.name,
      url,
      kind,
    };
    setMediaOverrides((prev) => ({ ...prev, [sceneIndex]: asset }));
    setNotice(`Đã đổi nền riêng cho Cảnh ${sceneIndex + 1}: ${file.name}`);

    if (kind === 'video') {
      generateVideoThumbnailUrl(url).then((thumbUrl) => {
        if (!thumbUrl) return;
        setMediaOverrides((prev) => {
          const cur = prev[sceneIndex];
          if (!cur || cur.id !== asset.id) return prev;
          return { ...prev, [sceneIndex]: { ...cur, thumbUrl } };
        });
      });
    }
  };

  const handleSelectPhotoBackgroundAsset = (asset: SceneMediaAsset) => {
    setMediaOverrides((prev) => ({ ...prev, 0: asset }));
    setNotice(`Đã chọn "${asset.name}" làm ảnh nền cho bài đăng.`);
  };

  // Voice Upload & Recording
  const handleUploadVoiceFiles = async (files: FileList) => {
    const valid = Array.from(files)
      .filter((f) => f.type.startsWith('audio/') || /\.(mp3|wav|m4a|ogg|flac|aac)$/i.test(f.name))
      .sort((a, b) => naturalSortNames(a.name, b.name));

    if (valid.length === 0) {
      setNotice('Không tìm thấy tệp âm thanh (.mp3, .wav, .m4a...) hợp lệ.');
      return;
    }
    setNotice(null);

    const newItems: StoredVoiceItem[] = [];
    const newDecoded = new Map(decodedAudioMap);
    let detectedFolder = 'Kho chính';

    for (let i = 0; i < valid.length; i++) {
      const f = valid[i];
      const rel = (f as File & { webkitRelativePath?: string }).webkitRelativePath;
      const folderName = rel && rel.includes('/') ? rel.split('/')[0] : 'Kho chính';
      detectedFolder = folderName;

      try {
        const info = await decodeAudioAndEnvelope(f);
        const id = `voice-${Date.now()}-${i}-${f.name}`;
        newDecoded.set(id, info);
        newItems.push({
          id,
          name: f.name,
          folderName,
          mimeType: f.type || 'audio/mpeg',
          duration: info.duration,
          blob: f,
          createdAt: Date.now() + i,
        });
      } catch {
        // skip unreadable file
      }
    }

    if (newItems.length > 0) {
      await saveVoiceItems(newItems);
      setDecodedAudioMap(newDecoded);
      setStoredVoices((prev) => [...newItems, ...prev]);
      setSelectedSingleVoiceId(newItems[0].id);
      setSelectedVoiceFolder(detectedFolder);
      if (
        newItems.length > 1 &&
        valid.some((f) => Boolean((f as File & { webkitRelativePath?: string }).webkitRelativePath))
      ) {
        setVoiceMode('multi-audio');
      } else if (voiceMode === 'builtin-tts') {
        setVoiceMode('single-audio');
      }
      setNotice(`Đã lưu ${newItems.length} tệp giọng đọc vào Kho Giọng Đọc offline.`);
    }
  };

  const handleDeleteVoice = async (id: string) => {
    await deleteVoiceItem(id);
    const remainingIds = storedVoices
      .filter((v) => v.id !== id)
      .map((v) => v.id);
    setDecodedAudioMap((prev) => pruneMapByAllowedKeys(prev, remainingIds).map);
    setStoredVoices((prev) => {
      const next = prev.filter((v) => v.id !== id);
      if (selectedSingleVoiceId === id) {
        setSelectedSingleVoiceId(next[0]?.id ?? '');
      }
      return next;
    });
  };

  const handleDeleteVoiceFolder = async (folderName: string) => {
    await deleteVoiceFolder(folderName);
    const remainingIds = storedVoices
      .filter((v) => v.folderName !== folderName)
      .map((v) => v.id);
    setDecodedAudioMap((prev) => pruneMapByAllowedKeys(prev, remainingIds).map);
    setStoredVoices((prev) => {
      const next = prev.filter((v) => v.folderName !== folderName);
      if (selectedVoiceFolder === folderName) {
        setSelectedVoiceFolder(next[0]?.folderName ?? '');
      }
      return next;
    });
  };

  // Piper ONNX Model Upload, Delete, Test & Batch Synthesis
  const handleUploadPiperFiles = async (files: FileList) => {
    const incoming = Array.from(files);
    const pool: File[] = [...incoming];
    if (pendingOnnxFile) pool.push(pendingOnnxFile);
    if (pendingJsonFile) pool.push(pendingJsonFile);

    const { paired, unpairedOnnx, unpairedJson } = pairPiperModelFiles(pool);

    if (paired.length === 0 && unpairedOnnx.length === 0 && unpairedJson.length === 0) {
      setNotice('Vui lòng chọn tệp định dạng .onnx và .onnx.json của Piper TTS.');
      return;
    }

    const addedModels: StoredPiperModel[] = [];
    for (const pair of paired) {
      try {
        const jsonText = await pair.jsonFile.text();
        const parsed = parsePiperConfig(jsonText);
        const item: StoredPiperModel = {
          id: `piper-${Date.now()}-${pair.baseName}`,
          name: pair.baseName,
          onnxBlob: pair.onnxFile,
          jsonText,
          config: parsed.config,
          language: parsed.language,
          sampleRate: parsed.sampleRate,
          speakers: parsed.speakers,
          sizeBytes: pair.onnxFile.size,
          createdAt: Date.now(),
        };
        await savePiperModel(item);
        addedModels.push(item);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Tệp cấu hình không hợp lệ.';
        setNotice(`Lỗi đọc cặp model "${pair.baseName}": ${msg}`);
      }
    }

    if (addedModels.length > 0) {
      setPiperModels((prev) => [...addedModels, ...prev]);
      setSelectedPiperModelId(addedModels[0].id);
      setSelectedPiperSpeakerId(addedModels[0].speakers[0]?.id ?? 0);
      setPendingOnnxFile(null);
      setPendingJsonFile(null);
      setVoiceMode('piper-onnx');
      setNotice(
        `Đã lưu ${addedModels.length} model .ONNX (${addedModels.map((m) => m.name).join(', ')}) vào Kho offline.`
      );
      return;
    }

    // Hold half-pair when user uploads .onnx or .onnx.json one at a time
    if (unpairedOnnx.length > 0 && unpairedJson.length === 0) {
      setPendingOnnxFile(unpairedOnnx[0]);
      setPendingJsonFile(null);
      setNotice(
        `Đã nhận "${unpairedOnnx[0].name}". Hãy chọn thêm file cấu hình .onnx.json tương ứng để hoàn tất!`
      );
    } else if (unpairedJson.length > 0 && unpairedOnnx.length === 0) {
      setPendingJsonFile(unpairedJson[0]);
      setPendingOnnxFile(null);
      setNotice(
        `Đã nhận "${unpairedJson[0].name}". Hãy chọn thêm file model .onnx tương ứng để hoàn tất!`
      );
    } else {
      setNotice('Tên các file .onnx và .onnx.json chưa khớp đôi. Hãy chọn đúng cặp model của bạn.');
    }
  };

  const handleDeletePiperModel = async (id: string) => {
    evictPiperSession(id);
    setPiperSceneCache((prev) => {
      const next = purgePiperCacheByModelId(prev, id);
      piperSceneCacheRef.current = next;
      return next;
    });
    await deletePiperModel(id);
    setPiperModels((prev) => {
      const next = prev.filter((m) => m.id !== id);
      if (selectedPiperModelId === id) {
        const replacement = next[0];
        setSelectedPiperModelId(replacement?.id ?? '');
        setSelectedPiperSpeakerId(replacement?.speakers[0]?.id ?? 0);
      }
      return next;
    });
  };

  const handleTestPiperVoice = async (customRawText?: string) => {
    if (!activePiperModel || isSynthesizingPiper) return;
    stopPreviewAudio();
    const sample =
      customRawText?.trim() ||
      scriptLines[0] ||
      'Cuộc sống không đợi ai hết, hãy trân trọng từng khoảnh khắc.';
    setIsSynthesizingPiper(true);
    setPiperProgressText('Đang tổng hợp câu mẫu...');
    try {
      const { wavBlob, segmentTimings } = await synthesizePiperSpeech({
        model: activePiperModel,
        text: sample,
        speed: piperSpeed,
        speakerId: selectedPiperSpeakerId,
        bilingualEnabled: settings.bilingualEnabled,
        emotion: piperEmotion,
        noiseScale: resolvedPiperInference.noise_scale,
        noiseW: resolvedPiperInference.noise_w,
      });
      const info = await decodeAudioAndEnvelope(wavBlob);
      if (customRawText) {
        const key = buildPiperLineKey(
          activePiperModel.id,
          selectedPiperSpeakerId,
          piperSpeed,
          resolvedPiperInference.noise_scale,
          resolvedPiperInference.noise_w,
          settings.bilingualEnabled,
          sample
        );
        setPiperSceneCache((prev) => {
          const retainedKeys = new Set(activePiperKeys);
          retainedKeys.add(key);
          const upserted = upsertPiperCacheEntry(
            prev,
            key,
            {
              id: key,
              duration: info.duration,
              buffer: info.buffer,
              segmentTimings,
              lastUsedAt: nextPiperCacheAccessTime(),
              byteSize: estimateAudioBufferBytes(info.buffer),
            },
            retainedKeys,
            {
              maxUnusedEntries: 0,
              maxEntries: Math.max(PIPER_CACHE_DEFAULT_MAX_ENTRIES, retainedKeys.size),
              maxBytes: PIPER_CACHE_DEFAULT_MAX_TOTAL_BYTES,
            }
          );
          piperSceneCacheRef.current = upserted.cache;
          return upserted.cache;
        });
      }
      const ctx = getAudioContext();
      const src = ctx.createBufferSource();
      src.buffer = info.buffer;
      src.connect(ctx.destination);
      src.start(0);
      activePreviewAudioRef.current.push(src);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Lỗi suy luận ONNX.';
      setNotice(`Không thể đọc thử bằng model .ONNX: ${msg}`);
    } finally {
      setIsSynthesizingPiper(false);
      setPiperProgressText('');
    }
  };

  const handleSynthesizeAllPiperScenes = async () => {
    if (!activePiperModel || scriptLines.length === 0 || isSynthesizingPiper) return;
    setNotice(null);
    try {
      await ensurePiperAudioForLines(
        scriptLines,
        activePiperModel,
        selectedPiperSpeakerId,
        piperSpeed,
        settings.bilingualEnabled,
        piperEmotion,
        resolvedPiperInference.noise_scale,
        resolvedPiperInference.noise_w
      );
      setNotice(
        `Đã tạo xong giọng AI .ONNX cho toàn bộ ${scriptLines.length} cảnh và tự khớp thời lượng phụ đề!`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Lỗi tổng hợp.';
      setNotice(`Lỗi tổng hợp giọng .ONNX: ${msg}`);
    }
  };

  const handlePreviewStoredVoice = (id: string) => {
    stopPreviewAudio();
    const buf = getEffectiveVoiceBuffer(id);
    if (!buf) return;
    const ctx = getAudioContext();
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
    activePreviewAudioRef.current.push(src);
  };

  const handleTestTts = (customText?: string, customRawText?: string) => {
    if (voiceMode === 'piper-onnx' && activePiperModel) {
      handleTestPiperVoice(customRawText ?? customText);
      return;
    }
    if (isTestingVoice && !customText) {
      stopTtsSpeech();
      setIsTestingVoice(false);
      return;
    }
    const sample =
      customText?.trim() ||
      fullScenes[0]?.text ||
      'Cuộc sống không đợi ai hết, hãy trân trọng từng khoảnh khắc.';
    setIsTestingVoice(true);
    speakTextWithTts(
      sample,
      { voiceURI: selectedTtsUri, rate: ttsRate, pitch: ttsPitch },
      () => setIsTestingVoice(false)
    );
  };

  const handleToggleRecordVoice = async () => {
    if (isRecordingVoice) {
      micRecorderRef.current?.stop();
      setIsRecordingVoice(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        try {
          const info = await decodeAudioAndEnvelope(blob);
          const id = `mic-${Date.now()}`;
          const item: StoredVoiceItem = {
            id,
            name: `Thu_am_${new Date().toLocaleTimeString('vi-VN').replace(/:/g, '-')}.webm`,
            folderName: 'Thu âm trực tiếp',
            mimeType: blob.type,
            duration: info.duration,
            blob,
            createdAt: Date.now(),
          };
          await saveVoiceItems([item]);
          setDecodedAudioMap((prev) => new Map(prev).set(id, info));
          setStoredVoices((prev) => [item, ...prev]);
          setSelectedSingleVoiceId(id);
          setVoiceMode('single-audio');
          setNotice('Đã lưu bản thu âm giọng đọc vào Kho Giọng Đọc và tự động chọn.');
        } catch {
          setNotice('Không thể giải mã bản thu âm vừa rồi.');
        }
      };
      micRecorderRef.current = recorder;
      recorder.start();
      setIsRecordingVoice(true);
      setNotice('Đang thu âm giọng đọc... Bấm "Dừng thu" khi đọc xong.');
    } catch {
      setNotice('Không có quyền truy cập Microphone trên thiết bị này.');
    }
  };

  // BGM handlers
  const handlePreviewBgmAtOffset = () => {
    if (isPreviewingBgmOffset) {
      stopPreviewAudio();
      return;
    }
    if (selectedBgmId === 'none') return;
    const bgmBuf = decodedBgmMap.get(selectedBgmId);
    if (!bgmBuf) return;
    setIsPlaying(false);
    stopPreviewAudio();
    const ctx = getAudioContext();
    const offset = clampBgmStartOffset(settings.bgmStartOffset, bgmBuf.duration);
    const src = ctx.createBufferSource();
    src.buffer = bgmBuf;
    const gain = ctx.createGain();
    gain.gain.value = Math.max(0.25, settings.bgmVolume);
    src.connect(gain);
    gain.connect(ctx.destination);
    const dur = Math.min(8, Math.max(0.5, bgmBuf.duration - offset));
    src.onended = () => setIsPreviewingBgmOffset(false);
    src.start(0, offset, dur);
    previewBgmGainRef.current = gain;
    activePreviewAudioRef.current.push(src);
    setIsPreviewingBgmOffset(true);
  };

  const handleUploadBgm = async (files: FileList) => {
    const file = files[0];
    if (!file) return;
    try {
      const info = await decodeAudioAndEnvelope(file);
      const id = `bgm-${Date.now()}`;
      const item: StoredBgmItem = {
        id,
        name: file.name,
        mimeType: file.type || 'audio/mpeg',
        duration: info.duration,
        blob: file,
        createdAt: Date.now(),
      };
      await saveBgmItem(item);
      setDecodedBgmMap((prev) => new Map(prev).set(id, info.buffer));
      setBgmItems((prev) => [item, ...prev]);
      setSelectedBgmId(id);
      setSettings((s) => ({ ...s, bgmStartOffset: 0 }));
      setNotice(`Đã thêm nhạc nền "${file.name}" vào kho offline.`);
    } catch {
      setNotice('Không thể đọc tệp nhạc nền này. Hãy chọn file MP3 hoặc WAV.');
    }
  };

  const handleDeleteBgm = async (id: string) => {
    await deleteBgmItem(id);
    const allowedBgmIds = new Set<string>([
      'builtin-piano',
      'builtin-rain',
      ...bgmItems.filter((b) => b.id !== id).map((b) => b.id),
    ]);
    setDecodedBgmMap((prev) => pruneMapByAllowedKeys(prev, allowedBgmIds).map);
    setBgmItems((prev) => prev.filter((b) => b.id !== id));
    if (selectedBgmId === id) {
      setSelectedBgmId('builtin-piano');
      setSettings((s) => ({ ...s, bgmStartOffset: 0 }));
    }
  };

  // Channel Preset handlers
  const handleSelectPreset = (name: string) => {
    setActivePresetName(name);
    if (!name) return;
    const found = presets.find((p) => p.name === name);
    if (!found) return;
    const legacyHookY =
      found.settings.hookY !== undefined
        ? found.settings.hookY
        : found.settings.hookPosition === 'center'
        ? 0.44
        : found.settings.hookPosition === 'upper-mid'
        ? 0.22
        : 0.11;
    const mergedSettings: ViralSettings = {
      ...INITIAL_SETTINGS,
      ...found.settings,
      hookY: legacyHookY,
    };
    if (found.settings.subtitleFontSizePx === undefined) {
      mergedSettings.subtitleFontSizePx = resolveSubtitleFontPx({
        subtitlePreset: mergedSettings.subtitlePreset,
        subtitleScale: mergedSettings.subtitleScale,
      });
    }
    if (found.settings.hookFontSizePx === undefined) {
      mergedSettings.hookFontSizePx = resolveHookFontPx({
        hookScale: mergedSettings.hookScale,
      });
    }
    setSettings(mergedSettings);
    setTtsRate(found.ttsRate);
    setTtsPitch(found.ttsPitch);
    if (found.selectedBgmId) {
      setSelectedBgmId(found.selectedBgmId);
    }
    shuffleSnapshotRef.current = null;
    setLastShuffleLabel(null);
    setNotice(`Đã áp dụng cấu hình kênh "${name}".`);
  };

  const handleSavePreset = (name: string) => {
    const next = saveChannelPresetToVault({
      name,
      settings,
      ttsRate,
      ttsPitch,
      selectedBgmId,
      updatedAt: Date.now(),
    });
    setPresets(next);
    setActivePresetName(name);
    setNotice(`Đã lưu hồ sơ kênh "${name}" thành công!`);
  };

  const handleDeletePreset = (name: string) => {
    const next = deleteChannelPresetFromVault(name);
    setPresets(next);
    setActivePresetName('');
    setNotice(`Đã xóa hồ sơ kênh "${name}".`);
  };

  const switchToRecommendedEnglishTtsVoice = useCallback(
    (showNotice = false) => {
      if (ttsVoices.length === 0) return;
      const bestEn =
        ttsVoices.find((v) => /^en[-_]US$/i.test(v.lang)) ??
        ttsVoices.find((v) => /^en[-_]GB$/i.test(v.lang)) ??
        ttsVoices.find((v) => /^en\b/i.test(v.lang));
      if (!bestEn) return;
      setSelectedTtsUri(bestEn.voiceURI);
      if (showNotice) {
        setNotice(`Đã chọn giọng đọc Tiếng Anh: ${bestEn.name} (${bestEn.lang}).`);
      }
    },
    [ttsVoices]
  );

  // Offline Quote Bank, Pace Splitter, Smart Shuffle & JSON Preset Export/Import handlers
  const handleApplyOfflineQuote = (tpl: OfflineQuoteTemplate) => {
    setIsPlaying(false);
    setSceneOrder([]);
    setAiScriptSources([]);
    setAiScriptError(null);
    const isEnglishTpl = tpl.topic === 'english-global';
    let lines = [...tpl.lines];
    let hook = tpl.hook;

    if (isEnglishTpl) {
      if (firstPersonEnabled) {
        lines = lines.map((ln, idx) =>
          transformEnglishLineToFirstPerson(ln, firstPersonPronoun, { index: idx })
        );
        hook = transformEnglishHookToFirstPerson(hook, firstPersonPronoun);
      }
      if (englishTone !== 'auto') {
        lines = lines.map((ln, idx) =>
          applyEnglishToneToLine(ln, englishTone, { index: idx })
        );
      }
      if (englishHookStyle !== 'auto') {
        hook = formatEnglishHookByStyle(hook, englishHookStyle, 'stoicism');
      }
      if (englishEndingStyle !== 'none') {
        lines = applyEnglishEndingToLines(lines, englishEndingStyle);
      }
      setSuggestLanguage('en');
      try {
        localStorage.setItem('daoly_suggest_language_v1', 'en');
      } catch {
        // ignore storage errors
      }
      const curVoice = ttsVoices.find((v) => v.voiceURI === selectedTtsUri);
      if (!curVoice || !/^en\b/i.test(curVoice.lang)) {
        switchToRecommendedEnglishTtsVoice(false);
      }
    } else if (firstPersonEnabled) {
      lines = lines.map((ln, idx) =>
        transformVietnameseLineToFirstPerson(ln, firstPersonPronoun, { index: idx })
      );
      hook = transformVietnameseHookToFirstPerson(hook, firstPersonPronoun);
    }

    setScriptText(lines.join('\n'));
    setSettings((prev) => ({
      ...prev,
      ...(isEnglishTpl ? { bilingualEnabled: false } : {}),
      hookEnabled: true,
      hookText: hook,
      authorText: tpl.author,
    }));
    setNotice(`Đã nạp kịch bản mẫu "${tpl.title}".`);
  };

  const handleApplyOfflineHook = (hook: string) => {
    setSettings((prev) => ({
      ...prev,
      hookEnabled: true,
      hookText: hook,
    }));
    setNotice(`Đã áp dụng tiêu đề Hook: "${hook}"`);
  };

  const handleSplitSceneLine = (sourceLineIndex: number) => {
    const currentLines = extractHookAndScript(scriptText).lines;
    const target = currentLines[sourceLineIndex];
    if (!target) return;
    const split = splitOverlongLine(target);
    if (!split) {
      setNotice('Câu này đã ngắn gọn rồi, không cần tách thêm.');
      return;
    }
    const nextLines = [
      ...currentLines.slice(0, sourceLineIndex),
      split[0],
      split[1],
      ...currentLines.slice(sourceLineIndex + 1),
    ];
    setIsPlaying(false);
    setSceneOrder([]);
    setScriptText(nextLines.join('\n'));
    setNotice(`Đã tách câu dài ở dòng ${sourceLineIndex + 1} thành 2 cảnh dễ đọc hơn.`);
  };

  const handleShuffleStyle = () => {
    if (!shuffleSnapshotRef.current) {
      shuffleSnapshotRef.current = settings;
    }
    const combo = pickRandomCuratedStyleCombo(settings);
    setSettings((prev) => {
      const next = { ...prev, ...combo.patch };
      if (
        combo.patch.subtitleFontSizePx === undefined &&
        (combo.patch.subtitleScale !== undefined || combo.patch.subtitlePreset !== undefined)
      ) {
        next.subtitleFontSizePx = resolveSubtitleFontPx({
          subtitlePreset: next.subtitlePreset,
          subtitleScale: next.subtitleScale,
        });
      }
      if (combo.patch.hookFontSizePx === undefined && combo.patch.hookScale !== undefined) {
        next.hookFontSizePx = resolveHookFontPx({ hookScale: next.hookScale });
      }
      return next;
    });
    setLastShuffleLabel(combo.label);
    setNotice(
      `Đã phối nhanh phong cách "${combo.label}". Bấm "Hoàn tác" nếu muốn quay lại.`
    );
  };

  const handleUndoShuffle = () => {
    if (!shuffleSnapshotRef.current) return;
    setSettings(shuffleSnapshotRef.current);
    shuffleSnapshotRef.current = null;
    setLastShuffleLabel(null);
    setNotice('Đã hoàn tác về cấu hình trước khi phối nhanh.');
  };

  const handleExportPresetJson = () => {
    const name = activePresetName || 'HoSoKenh_DaoLy';
    const preset: ChannelPreset = {
      name,
      settings,
      ttsRate,
      ttsPitch,
      selectedBgmId,
      updatedAt: Date.now(),
    };
    const jsonStr = serializeChannelPresetJson(preset);
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name.replace(/[^a-zA-Z0-9_-]/g, '_') || 'channel_preset'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setNotice(`Đã xuất hồ sơ kênh "${name}" thành tệp .JSON.`);
  };

  const handleImportPresetJson = async (file: File) => {
    try {
      const raw = await file.text();
      const parsed = parseChannelPresetJson(raw, INITIAL_SETTINGS);
      if (!parsed) {
        setNotice('Tệp JSON không đúng định dạng hồ sơ kênh hợp lệ.');
        return;
      }
      const nextPresets = saveChannelPresetToVault(parsed);
      setPresets(nextPresets);
      setActivePresetName(parsed.name);
      setSettings(parsed.settings);
      setTtsRate(parsed.ttsRate);
      setTtsPitch(parsed.ttsPitch);
      if (parsed.selectedBgmId) {
        setSelectedBgmId(parsed.selectedBgmId);
      }
      shuffleSnapshotRef.current = null;
      setLastShuffleLabel(null);
      setNotice(`Đã nhập và áp dụng hồ sơ kênh "${parsed.name}" từ tệp JSON.`);
    } catch {
      setNotice('Không thể đọc tệp JSON hồ sơ kênh này.');
    }
  };

  // Custom Local Offline Font upload & deletion
  const handleUploadCustomFont = async (files: FileList) => {
    const added: StoredCustomFont[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const fmt = detectCustomFontFormat(file.name);
      if (!fmt) continue;
      const id = `font-${Date.now()}-${i}`;
      const displayName = file.name.replace(/\.(ttf|otf|woff2?)$/i, '').slice(0, 42) || 'Font của tôi';
      const familyName = sanitizeCustomFontFamilyName(file.name, id);
      const item: StoredCustomFont = {
        id,
        displayName,
        familyName,
        format: fmt,
        blob: file,
        sizeBytes: file.size,
        createdAt: Date.now() + i,
      };
      const loaded = await registerCustomFontFace(item);
      if (loaded) {
        await saveCustomFont(item);
        added.push(item);
      }
    }
    if (added.length > 0) {
      setCustomFonts((prev) => [...added, ...prev]);
      setSettings((prev) => ({
        ...prev,
        subtitleFont: toCustomFontKey(added[0].id),
      }));
      setNotice(`Đã nạp ${added.length} font offline từ máy (${added[0].displayName}).`);
    } else {
      setNotice('Không thể nạp file font này. Hãy dùng file .ttf, .otf, .woff hoặc .woff2 hợp lệ.');
    }
  };

  const handleDeleteCustomFont = async (id: string) => {
    await deleteCustomFont(id);
    const removedKey = toCustomFontKey(id);
    setCustomFonts((prev) => prev.filter((f) => f.id !== id));
    setSettings((prev) => ({
      ...prev,
      subtitleFont: prev.subtitleFont === removedKey ? 'auto' : prev.subtitleFont,
      englishFont: prev.englishFont === removedKey ? 'auto' : prev.englishFont,
      hookFont: prev.hookFont === removedKey ? 'auto' : prev.hookFont,
      authorFont: prev.authorFont === removedKey ? 'auto' : prev.authorFont,
      chromeFont: prev.chromeFont === removedKey ? 'auto' : prev.chromeFont,
    }));
    setNotice('Đã xóa font cá nhân khỏi bộ nhớ máy.');
  };

  // Full Project JSON Backup & Restore
  const handleExportFullProjectJson = () => {
    const jsonStr = serializeFullProjectJson(latestAutosavePayloadRef.current);
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DaoLy_DuAn_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    setNotice('Đã xuất toàn bộ dự án (kịch bản + tiêu đề + cài đặt) thành file .JSON.');
  };

  const handleImportFullProjectJson = async (file: File) => {
    try {
      const raw = await file.text();
      const restored = parseFullProjectJson(raw, INITIAL_AUTOSAVE_DEFAULTS);
      if (!restored) {
        setNotice('Tệp .JSON không đúng định dạng dự án Đạo Lý Viral Studio.');
        return;
      }
      setIsPlaying(false);
      stopPreviewAudio();
      setScriptText(restored.scriptText);
      setSettings(restored.settings);
      setTtsRate(restored.ttsRate);
      setTtsPitch(restored.ttsPitch);
      setSelectedTtsUri(restored.selectedTtsUri);
      setPiperSpeed(restored.piperSpeed);
      setPiperCustomNoiseScale(restored.piperCustomNoiseScale);
      setPiperCustomNoiseW(restored.piperCustomNoiseW);
      if (restored.selectedPiperModelId) {
        setSelectedPiperModelId(restored.selectedPiperModelId);
      }
      setSelectedPiperSpeakerId(restored.selectedPiperSpeakerId);
      setSelectedBgmId(restored.selectedBgmId);
      setSelectedSingleVoiceId(restored.selectedSingleVoiceId);
      setSelectedVoiceFolder(restored.selectedVoiceFolder);
      setUseGeminiScriptMode(restored.useGeminiScriptMode);
      setSceneOrder(restored.sceneOrder);
      setActivePresetName(restored.activePresetName);
      setCurrentTime(0);
      setNotice(`Đã khôi phục toàn bộ dự án từ "${file.name}".`);
    } catch {
      setNotice('Không thể đọc tệp dự án .JSON này.');
    }
  };

  // Trending Music lookup
  const refreshTrending = useCallback(
    async (moodKey: TrendingMoodKey, overrideKeyword?: string) => {
      const custom = (overrideKeyword ?? '').trim();
      const moodObj = TRENDING_MOODS.find((m) => m.key === moodKey) ?? TRENDING_MOODS[0];
      const query = custom || moodObj.query;
      setTrendingLoading(true);
      const res = await fetchTrendingMusicOnline(query, 15);
      setTrendingOnline(res.online);
      setTrendingItems(res.items);
      setTrendingLoading(false);
    },
    []
  );

  useEffect(() => {
    if (rightTab === 'trending' && trendingOnline === null && !trendingLoading) {
      refreshTrending(trendingMood, trendingKeyword);
    }
  }, [rightTab, trendingOnline, trendingLoading, trendingMood, trendingKeyword, refreshTrending]);

  const handleImportTrendingPreviewToBgm = async (item: TrendingMusicItem) => {
    if (!item.previewUrl) return;
    try {
      const res = await fetch(item.previewUrl);
      if (!res.ok) throw new Error('HTTP error');
      const blob = await res.blob();
      const info = await decodeAudioAndEnvelope(blob);
      const id = `trend-bgm-${Date.now()}`;
      const bgmItem: StoredBgmItem = {
        id,
        name: `${item.title} - ${item.channel}`,
        mimeType: blob.type || 'audio/mp4',
        duration: info.duration,
        blob,
        createdAt: Date.now(),
      };
      await saveBgmItem(bgmItem);
      setDecodedBgmMap((prev) => new Map(prev).set(id, info.buffer));
      setBgmItems((prev) => [bgmItem, ...prev]);
      setSelectedBgmId(id);
      setNotice(`Đã tải nhạc "${item.title}" vào Kho nhạc nền offline và tự động chọn!`);
    } catch {
      setNotice('Không thể tải trực tiếp đoạn nhạc này. Hãy dùng "Mở Link" để tải về rồi chọn file.');
    }
  };

  // Persist active voiceMode across sessions
  useEffect(() => {
    try {
      localStorage.setItem('daoly_voice_mode_v1', voiceMode);
    } catch {
      // ignore storage errors
    }
    if (voiceMode !== 'builtin-tts') {
      setTtsVoiceExportWarning(false);
    }
  }, [voiceMode]);

  // Export video(s) + thumbnail(s) + caption offline
  const handleExportVideo = async (
    allowSilentBuiltinTts = false,
    overrideMode?: VoiceMode,
    allowPolicyRiskExport = false
  ) => {
    if (fullScenes.length === 0 || isExporting || isBatchRunning) return;
    setIsPlaying(false);
    stopPreviewAudio();
    setNotice(null);

    if (!allowPolicyRiskExport && !policyReport.isClean) {
      setTtsVoiceExportWarning(false);
      setPolicyExportWarning(true);
      setNotice(
        `Cảnh báo TikTok & Reels Policy: Phát hiện ${policyReport.issues.length} cụm từ dễ bị hạn chế hiển thị (${policyReport.issues
          .slice(0, 2)
          .map((i) => `"${i.matchedText}"`)
          .join(', ')}...). Hãy sửa an toàn hoặc bấm "Vẫn xuất video".`
      );
      return;
    }
    setPolicyExportWarning(false);

    const effectiveMode = overrideMode ?? voiceMode;

    if (effectiveMode === 'builtin-tts' && !allowSilentBuiltinTts) {
      setTtsVoiceExportWarning(true);
      setNotice(
        'Tab "TTS tích hợp" chỉ đọc nháp trên trình duyệt, không thu được tiếng vào video xuất ra. Hãy chọn Model .ONNX / File giọng để có Voice, hoặc bấm "Vẫn xuất (chỉ có nhạc nền)" ở thanh thông báo.'
      );
      return;
    }
    setTtsVoiceExportWarning(false);

    if (effectiveMode === 'piper-onnx' && !activePiperModel) {
      setNotice(
        'Hãy chọn hoặc tải cặp file .onnx & .onnx.json vào Kho Model .ONNX trước khi xuất video.'
      );
      return;
    }
    if (effectiveMode === 'single-audio' && !singleVoiceData) {
      setNotice(
        'Hãy chọn 1 file giọng đọc trong Kho Giọng Đọc trước khi xuất, hoặc chuyển sang Model .ONNX.'
      );
      return;
    }
    if (effectiveMode === 'multi-audio' && multiFolderClips.length === 0) {
      setNotice('Hãy nhập thư mục chứa các file giọng đọc rời trước khi xuất.');
      return;
    }

    exportedArtifacts.forEach((a) => objectUrlRegistryRef.current?.revoke(a.url));
    setExportedArtifacts([]);

    const controller = new AbortController();
    exportAbortRef.current = controller;
    setIsExporting(true);
    setExportProgress(0);
    setExportStatus(
      effectiveMode === 'piper-onnx'
        ? 'Đang tổng hợp giọng đọc .ONNX cho các cảnh...'
        : 'Đang chuẩn bị khung hình và trộn âm thanh offline...'
    );

    const ratiosToExport: AspectRatioKey[] = [settings.aspectRatio];
    if (
      settings.secondAspectRatio !== 'none' &&
      settings.secondAspectRatio !== settings.aspectRatio
    ) {
      ratiosToExport.push(settings.secondAspectRatio);
    }

    const artifacts: ExportedArtifact[] = [];

    try {
      const audioBufs = new Map<string, AudioBuffer>();
      decodedAudioMap.forEach((_, k) => {
        const eff = getEffectiveVoiceBuffer(k);
        if (eff) audioBufs.set(k, eff);
      });

      let partsToExport = seriesParts.length > 0 ? seriesParts : [];

      if (effectiveMode === 'piper-onnx' && activePiperModel) {
        const freshCache = await ensurePiperAudioForLines(
          scriptLines,
          activePiperModel,
          selectedPiperSpeakerId,
          piperSpeed,
          settings.bilingualEnabled,
          piperEmotion,
          resolvedPiperInference.noise_scale,
          resolvedPiperInference.noise_w
        );
        Object.values(freshCache).forEach((entry) => {
          audioBufs.set(entry.id, entry.buffer);
        });
        const freshClips = scriptLines.map((line, idx) => {
          const key = buildPiperLineKey(
            activePiperModel.id,
            selectedPiperSpeakerId,
            piperSpeed,
            resolvedPiperInference.noise_scale,
            resolvedPiperInference.noise_w,
            settings.bilingualEnabled,
            line
          );
          const hit = freshCache[key];
          return hit
            ? {
                id: hit.id,
                name: `AI ${idx + 1}`,
                duration: hit.duration,
                segmentTimings: hit.segmentTimings,
              }
            : undefined;
        });
        const orderedForExport = applySceneOrderToTimelineInputs({
          sceneOrder: effectiveSceneOrder,
          lines: scriptLines,
          images,
          mediaOverrides,
          multiAudioClips: multiFolderClips,
          piperSceneClips: freshClips,
          fallbackCount: fallbackSceneCount,
        });
        const freshFull = buildScenesTimeline({
          lines: orderedForExport.orderedLines,
          images,
          mediaOverrides: orderedForExport.orderedMediaOverrides,
          sourceIndices: orderedForExport.sourceIndices,
          bilingualEnabled: settings.bilingualEnabled,
          mode: 'piper-onnx',
          pauseBetweenScenes: settings.pauseBetweenScenes,
          ttsSpeed: piperSpeed,
          piperSceneClips: orderedForExport.orderedPiperSceneClips,
        });
        partsToExport = partitionSeriesScenes(freshFull, {
          seriesSplitEnabled: settings.seriesSplitEnabled,
          seriesMaxDurationSec: settings.seriesMaxDurationSec,
          ctaEnabled: settings.ctaEnabled,
          ctaText: settings.ctaText,
          ctaDuration: settings.ctaDuration,
          infiniteLoopEnabled: settings.infiniteLoopEnabled,
          hookText: settings.hookText,
        });
      } else if (effectiveMode !== voiceMode) {
        const rebuiltFull = buildScenesTimeline({
          lines: orderedTimelineInputs.orderedLines,
          images,
          mediaOverrides: orderedTimelineInputs.orderedMediaOverrides,
          sourceIndices: orderedTimelineInputs.sourceIndices,
          bilingualEnabled: settings.bilingualEnabled,
          mode: effectiveMode,
          pauseBetweenScenes: settings.pauseBetweenScenes,
          ttsSpeed: ttsRate,
          singleAudio: singleVoiceData,
          multiAudioClips: orderedTimelineInputs.orderedMultiAudioClips,
          piperSceneClips: orderedTimelineInputs.orderedPiperSceneClips,
        });
        partsToExport = partitionSeriesScenes(rebuiltFull, {
          seriesSplitEnabled: settings.seriesSplitEnabled,
          seriesMaxDurationSec: settings.seriesMaxDurationSec,
          ctaEnabled: settings.ctaEnabled,
          ctaText: settings.ctaText,
          ctaDuration: settings.ctaDuration,
          infiniteLoopEnabled: settings.infiniteLoopEnabled,
          hookText: settings.hookText,
        });
      }

      const totalTasks = Math.max(1, partsToExport.length * ratiosToExport.length);

      const singleBuf = singleVoiceData
        ? getEffectiveVoiceBuffer(singleVoiceData.id)
        : null;
      let bgmBuf =
        selectedBgmId !== 'none' ? decodedBgmMap.get(selectedBgmId) ?? null : null;
      if (
        !bgmBuf &&
        (selectedBgmId === 'builtin-piano' || selectedBgmId === 'builtin-rain')
      ) {
        const synth = await synthesizeAmbientBgm(
          selectedBgmId === 'builtin-piano' ? 'piano-pad' : 'warm-rain'
        );
        const dec = await decodeAudioAndEnvelope(synth.blob);
        bgmBuf = dec.buffer;
        setDecodedBgmMap((prev) => new Map(prev).set(selectedBgmId, dec.buffer));
      }

      let taskIdx = 0;
      const ts = Date.now();

      for (const part of partsToExport) {
        const partSuffix = part.totalParts > 1 ? `_Phan${part.partNumber}` : '';
        for (const rKey of ratiosToExport) {
          const runSettings: ViralSettings = { ...settings, aspectRatio: rKey };
          const ratioTag = ASPECT_RATIOS[rKey].label.replace(':', 'x');

          const result = await exportStudioVideo({
            scenes: part.scenes,
            mediaCache: mediaCacheRef.current,
            settings: runSettings,
            voiceMode: effectiveMode,
            audioBufferMap: audioBufs,
            singleAudioBuffer: singleBuf,
            bgmBuffer: bgmBuf,
            introSfxBuffer,
            ambientBuffer,
            hookTextOverride: part.hookText,
            seriesBadge: part.seriesBadge,
            ctaText: part.ctaText,
            ctaDuration: part.ctaDuration,
            onProgress: (p, label) => {
              const overall = (taskIdx + p) / totalTasks;
              setExportProgress(overall);
              setExportStatus(
                `${part.seriesBadge ? `[${part.seriesBadge}] ` : ''}${rKey} · ${label}`
              );
            },
            abortSignal: controller.signal,
          });

          const filename = `DaoLy${partSuffix}_${ratioTag}_${ts}.${result.extension}`;
          const url = URL.createObjectURL(result.blob);
          objectUrlRegistryRef.current?.register(url);
          artifacts.push({
            label: `Video ${part.totalParts > 1 ? `P${part.partNumber} ` : ''}(${rKey})`,
            filename,
            url,
          });

          if (settings.exportThumbnail) {
            const thumbBlob = await renderThumbnailBlob(
              part.scenes,
              mediaCacheRef.current,
              runSettings,
              part.hookText
            );
            if (thumbBlob) {
              const thumbUrl = URL.createObjectURL(thumbBlob);
              objectUrlRegistryRef.current?.register(thumbUrl);
              artifacts.push({
                label: `Ảnh bìa ${part.totalParts > 1 ? `P${part.partNumber} ` : ''}(${rKey})`,
                filename: `DaoLy${partSuffix}_${ratioTag}_${ts}_Thumbnail.jpg`,
                url: thumbUrl,
              });
            }
          }

          taskIdx += 1;
        }
      }

      const captionStr = generateViralCaption(
        settings.hookText,
        scriptLines,
        settings.colorMood,
        settings.watermarkText,
        {
          bilingual: settings.bilingualEnabled,
          scriptLanguage: suggestLanguage,
          topicKey: suggestTopicKey === 'all' ? undefined : suggestTopicKey,
        }
      );
      const captionBlob = new Blob([captionStr], {
        type: 'text/plain;charset=utf-8',
      });
      const captionUrl = URL.createObjectURL(captionBlob);
      objectUrlRegistryRef.current?.register(captionUrl);
      artifacts.push({
        label: 'Caption (.txt)',
        filename: `DaoLy_Caption_${ts}.txt`,
        url: captionUrl,
      });

      const srtText = buildSrtFromScenes(partsToExport[0]?.scenes ?? activeScenes, {
        bilingual: settings.bilingualEnabled,
      });
      if (srtText.trim().length > 0) {
        const srtBlob = new Blob([srtText], {
          type: 'application/x-subrip;charset=utf-8',
        });
        const srtUrl = URL.createObjectURL(srtBlob);
        objectUrlRegistryRef.current?.register(srtUrl);
        artifacts.push({
          label: 'Phụ đề (.srt)',
          filename: `DaoLy_PhuDe_${ts}.srt`,
          url: srtUrl,
        });
      }

      setExportedArtifacts(artifacts);
      setExportProgress(1);
      setExportStatus(`Xuất hoàn tất ${artifacts.length} tệp thành phẩm!`);
      setTrackerEntries((prev) =>
        upsertContentTrackerEntry(prev, {
          hookText: settings.hookText,
          scriptText,
          topicKey: suggestTopicKey,
          scriptLanguage: suggestLanguage,
          channelName: resolveCurrentChannelName(),
          aspectRatio: settings.aspectRatio,
          lineCount: scriptLines.length,
          durationSec: totalDuration,
          status: 'exported',
        }).entries
      );

      if (artifacts[0]) {
        const link = document.createElement('a');
        link.href = artifacts[0].url;
        link.download = artifacts[0].filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (err) {
      artifacts.forEach((a) => objectUrlRegistryRef.current?.revoke(a.url));
      const msg = err instanceof Error ? err.message : 'Lỗi không xác định khi xuất video.';
      setExportStatus(msg);
    } finally {
      setIsExporting(false);
      exportAbortRef.current = null;
    }
  };

  // Batch Rendering handler
  const handleStartBatch = async (rawBatchText: string, rotateMedia: boolean) => {
    const jobs = parseBatchScripts(rawBatchText, settings.hookText);
    if (jobs.length === 0 || isBatchRunning) return;

    batchExportedItems.forEach((it) => objectUrlRegistryRef.current?.revoke(it.url));
    setBatchExportedItems([]);

    const controller = new AbortController();
    batchAbortRef.current = controller;
    setIsBatchRunning(true);
    setBatchProgress(0);
    setBatchStatus(`Đang khởi tạo ${jobs.length} video hàng loạt...`);

    const baseAudioBufs = new Map<string, AudioBuffer>();
    decodedAudioMap.forEach((_, k) => {
      const eff = getEffectiveVoiceBuffer(k);
      if (eff) baseAudioBufs.set(k, eff);
    });
    const singleBuf = singleVoiceData
      ? getEffectiveVoiceBuffer(singleVoiceData.id)
      : null;
    let bgmBuf =
      selectedBgmId !== 'none' ? decodedBgmMap.get(selectedBgmId) ?? null : null;
    if (
      !bgmBuf &&
      (selectedBgmId === 'builtin-piano' || selectedBgmId === 'builtin-rain')
    ) {
      const synth = await synthesizeAmbientBgm(
        selectedBgmId === 'builtin-piano' ? 'piano-pad' : 'warm-rain'
      );
      const dec = await decodeAudioAndEnvelope(synth.blob);
      bgmBuf = dec.buffer;
      setDecodedBgmMap((prev) => new Map(prev).set(selectedBgmId, dec.buffer));
    }

    let mediaOffset = 0;
    const results: BatchExportedArtifact[] = [];

    try {
      for (let idx = 0; idx < jobs.length; idx++) {
        if (controller.signal.aborted) break;
        const job = jobs[idx];
        const jobAudioBufs = new Map<string, AudioBuffer>(baseAudioBufs);
        const rotatedImages =
          rotateMedia && images.length > 1
            ? [
                ...images.slice(mediaOffset % images.length),
                ...images.slice(0, mediaOffset % images.length),
              ]
            : images;

        let jobPiperClips: Array<{
          id: string;
          name: string;
          duration: number;
          segmentTimings: SpeechSegmentTiming[];
        } | undefined> = [];
        if (voiceMode === 'piper-onnx' && activePiperModel) {
          setBatchStatus(`Đang tổng hợp giọng .ONNX bài ${idx + 1}/${jobs.length}...`);
          const freshCache = await ensurePiperAudioForLines(
            job.lines,
            activePiperModel,
            selectedPiperSpeakerId,
            piperSpeed,
            settings.bilingualEnabled,
            piperEmotion,
            resolvedPiperInference.noise_scale,
            resolvedPiperInference.noise_w
          );
          Object.values(freshCache).forEach((entry) => {
            jobAudioBufs.set(entry.id, entry.buffer);
          });
          jobPiperClips = job.lines.map((line, lIdx) => {
            const key = buildPiperLineKey(
              activePiperModel.id,
              selectedPiperSpeakerId,
              piperSpeed,
              resolvedPiperInference.noise_scale,
              resolvedPiperInference.noise_w,
              settings.bilingualEnabled,
              line
            );
            const hit = freshCache[key];
            return hit
              ? {
                  id: hit.id,
                  name: `AI ${lIdx + 1}`,
                  duration: hit.duration,
                  segmentTimings: hit.segmentTimings,
                }
              : undefined;
          });
        }

        const jobScenes = buildScenesTimeline({
          lines: job.lines,
          images: rotatedImages,
          bilingualEnabled: settings.bilingualEnabled,
          mode: voiceMode,
          pauseBetweenScenes: settings.pauseBetweenScenes,
          ttsSpeed: voiceMode === 'piper-onnx' ? piperSpeed : ttsRate,
          singleAudio: singleVoiceData,
          multiAudioClips: multiFolderClips,
          piperSceneClips: jobPiperClips,
        });

        const parts = partitionSeriesScenes(jobScenes, {
          seriesSplitEnabled: settings.seriesSplitEnabled,
          seriesMaxDurationSec: settings.seriesMaxDurationSec,
          ctaEnabled: settings.ctaEnabled,
          ctaText: settings.ctaText,
          ctaDuration: settings.ctaDuration,
          infiniteLoopEnabled: settings.infiniteLoopEnabled,
          hookText: job.hook,
        });

        const firstPart = parts[0];
        if (!firstPart) continue;

        const res = await exportStudioVideo({
          scenes: firstPart.scenes,
          mediaCache: mediaCacheRef.current,
          settings,
          voiceMode,
          audioBufferMap: jobAudioBufs,
          singleAudioBuffer: singleBuf,
          bgmBuffer: bgmBuf,
          introSfxBuffer,
          ambientBuffer,
          hookTextOverride: firstPart.hookText,
          seriesBadge: firstPart.seriesBadge,
          ctaText: firstPart.ctaText,
          ctaDuration: firstPart.ctaDuration,
          onProgress: (p) => {
            setBatchProgress((idx + p) / jobs.length);
            setBatchStatus(`Đang xuất video ${idx + 1}/${jobs.length}: "${job.hook.slice(0, 28)}..."`);
          },
          abortSignal: controller.signal,
        });

        const caption = generateViralCaption(
          job.hook,
          job.lines,
          settings.colorMood,
          settings.watermarkText,
          {
            bilingual: settings.bilingualEnabled,
            scriptLanguage: suggestLanguage,
            topicKey: suggestTopicKey === 'all' ? undefined : suggestTopicKey,
          }
        );

        const batchSrt = buildSrtFromScenes(firstPart.scenes, {
          bilingual: settings.bilingualEnabled,
        });
        const batchUrl = URL.createObjectURL(res.blob);
        objectUrlRegistryRef.current?.register(batchUrl);
        const artifact: BatchExportedArtifact = {
          filename: `DaoLy_Batch_${String(idx + 1).padStart(2, '0')}_${Date.now()}.${res.extension}`,
          url: batchUrl,
          caption,
          blob: res.blob,
          srtContent: batchSrt,
        };
        results.push(artifact);
        setBatchExportedItems([...results]);
        setTrackerEntries((prev) =>
          upsertContentTrackerEntry(prev, {
            hookText: job.hook,
            scriptText: job.lines.join('\n'),
            topicKey: suggestTopicKey,
            scriptLanguage: suggestLanguage,
            channelName: resolveCurrentChannelName(),
            aspectRatio: settings.aspectRatio,
            lineCount: job.lines.length,
            durationSec: firstPart.totalDuration,
            status: 'exported',
          }).entries
        );

        if (rotateMedia) {
          mediaOffset += job.lines.length;
        }
      }

      if (!controller.signal.aborted) {
        setBatchProgress(1);
        setBatchStatus(`Hoàn tất xuất hàng loạt ${results.length} video!`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Đã dừng xuất hàng loạt.';
      setBatchStatus(msg);
    } finally {
      setIsBatchRunning(false);
      batchAbortRef.current = null;
    }
  };

  const handleStudioModeChange = useCallback(
    (nextMode: StudioMode) => {
      if (nextMode === studioMode) return;
      setIsPlaying(false);
      stopPreviewAudio();
      setTtsVoiceExportWarning(false);
      setPolicyExportWarning(false);
      setStudioMode(nextMode);
      try {
        localStorage.setItem('daoly_studio_mode_v1', nextMode);
      } catch {
        // ignore storage errors
      }
      if (nextMode === 'photo') {
        setLeftTab((cur) => (cur === 'audio' ? 'script' : cur));
        setRightTab((cur) => (cur === 'trending' ? 'filters' : cur));
      }
    },
    [studioMode, stopPreviewAudio]
  );

  const handleExportCurrentPhoto = async (targetIdx = safePhotoIndex) => {
    if (photoSlides.length === 0 || isExporting || isBatchRunning) return;
    setIsPlaying(false);
    stopPreviewAudio();
    setNotice(null);

    const idx = Math.max(0, Math.min(photoSlides.length - 1, targetIdx));
    const slide = photoSlides[idx];
    if (!slide) return;

    exportedArtifacts.forEach((a) => objectUrlRegistryRef.current?.revoke(a.url));
    setExportedArtifacts([]);
    setIsExporting(true);
    setExportProgress(0.25);
    setExportStatus(`Đang xuất ảnh #${idx + 1}...`);

    const artifacts: ExportedArtifact[] = [];
    try {
      const format = settings.photoExportFormat ?? 'png';
      const blob = await renderPhotoPostBlob(slide, mediaCacheRef.current, settings, format);
      if (!blob) {
        throw new Error('Không thể kết xuất ảnh từ canvas.');
      }

      const filename = buildPhotoExportFilename({
        slideIndex: idx,
        totalSlides: photoSlides.length,
        format,
        aspectRatio: settings.aspectRatio,
      });
      const url = URL.createObjectURL(blob);
      objectUrlRegistryRef.current?.register(url);
      artifacts.push({
        label:
          photoSlides.length > 1
            ? `Ảnh #${idx + 1} (.${format === 'jpeg' ? 'JPG' : 'PNG'})`
            : `Ảnh bài đăng (.${format === 'jpeg' ? 'JPG' : 'PNG'})`,
        filename,
        url,
      });

      const captionStr = generateViralCaption(
        settings.hookText,
        scriptLines,
        settings.colorMood,
        settings.watermarkText,
        {
          bilingual: settings.bilingualEnabled,
          scriptLanguage: suggestLanguage,
          topicKey: suggestTopicKey === 'all' ? undefined : suggestTopicKey,
        }
      );
      const captionBlob = new Blob([captionStr], {
        type: 'text/plain;charset=utf-8',
      });
      const captionUrl = URL.createObjectURL(captionBlob);
      objectUrlRegistryRef.current?.register(captionUrl);
      artifacts.push({
        label: 'Caption (.txt)',
        filename: `DaoLy_Caption_${Date.now()}.txt`,
        url: captionUrl,
      });

      setExportedArtifacts(artifacts);
      setExportProgress(1);
      setExportStatus(`Đã xuất ảnh ${filename} thành công!`);
      setTrackerEntries((prev) =>
        upsertContentTrackerEntry(prev, {
          hookText: settings.hookText,
          scriptText,
          topicKey: suggestTopicKey,
          scriptLanguage: suggestLanguage,
          channelName: resolveCurrentChannelName(),
          aspectRatio: settings.aspectRatio,
          lineCount: scriptLines.length,
          durationSec: 0,
          status: 'exported',
        }).entries
      );

      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      artifacts.forEach((a) => objectUrlRegistryRef.current?.revoke(a.url));
      const msg = err instanceof Error ? err.message : 'Lỗi không xác định khi xuất ảnh.';
      setExportStatus(msg);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportAllPhotos = async () => {
    if (photoSlides.length === 0 || isExporting || isBatchRunning) return;
    if (photoSlides.length === 1) {
      await handleExportCurrentPhoto(0);
      return;
    }

    setIsPlaying(false);
    stopPreviewAudio();
    setNotice(null);

    exportedArtifacts.forEach((a) => objectUrlRegistryRef.current?.revoke(a.url));
    setExportedArtifacts([]);
    setIsExporting(true);
    setExportProgress(0);
    setExportStatus(`Đang đóng gói ${photoSlides.length} ảnh thành tệp .ZIP...`);

    const artifacts: ExportedArtifact[] = [];
    try {
      const format = settings.photoExportFormat ?? 'png';
      const zip = new JSZip();

      for (let i = 0; i < photoSlides.length; i++) {
        const slide = photoSlides[i];
        setExportProgress((i + 0.3) / (photoSlides.length + 1));
        setExportStatus(`Đang xuất ảnh ${i + 1}/${photoSlides.length}...`);
        const blob = await renderPhotoPostBlob(slide, mediaCacheRef.current, settings, format);
        if (!blob) continue;

        const filename = buildPhotoExportFilename({
          slideIndex: i,
          totalSlides: photoSlides.length,
          format,
          aspectRatio: settings.aspectRatio,
        });
        zip.file(filename, blob);

        const imgUrl = URL.createObjectURL(blob);
        objectUrlRegistryRef.current?.register(imgUrl);
        artifacts.push({
          label: `Ảnh #${i + 1}`,
          filename,
          url: imgUrl,
        });
      }

      const captionStr = generateViralCaption(
        settings.hookText,
        scriptLines,
        settings.colorMood,
        settings.watermarkText,
        {
          bilingual: settings.bilingualEnabled,
          scriptLanguage: suggestLanguage,
          topicKey: suggestTopicKey === 'all' ? undefined : suggestTopicKey,
        }
      );
      zip.file('DaoLy_Caption.txt', captionStr);

      setExportProgress(0.92);
      setExportStatus('Đang nén tệp .ZIP...');
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const zipFilename = buildPhotoZipFilename(settings.aspectRatio);
      const zipUrl = URL.createObjectURL(zipBlob);
      objectUrlRegistryRef.current?.register(zipUrl);

      const captionBlob = new Blob([captionStr], {
        type: 'text/plain;charset=utf-8',
      });
      const captionUrl = URL.createObjectURL(captionBlob);
      objectUrlRegistryRef.current?.register(captionUrl);

      const finalArtifacts: ExportedArtifact[] = [
        {
          label: `Bộ ${photoSlides.length} ảnh (.ZIP)`,
          filename: zipFilename,
          url: zipUrl,
        },
        ...artifacts,
        {
          label: 'Caption (.txt)',
          filename: `DaoLy_Caption_${Date.now()}.txt`,
          url: captionUrl,
        },
      ];

      setExportedArtifacts(finalArtifacts);
      setExportProgress(1);
      setExportStatus(`Xuất hoàn tất ${photoSlides.length} ảnh + gói .ZIP!`);
      setTrackerEntries((prev) =>
        upsertContentTrackerEntry(prev, {
          hookText: settings.hookText,
          scriptText,
          topicKey: suggestTopicKey,
          scriptLanguage: suggestLanguage,
          channelName: resolveCurrentChannelName(),
          aspectRatio: settings.aspectRatio,
          lineCount: scriptLines.length,
          durationSec: 0,
          status: 'exported',
        }).entries
      );

      const link = document.createElement('a');
      link.href = zipUrl;
      link.download = zipFilename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      artifacts.forEach((a) => objectUrlRegistryRef.current?.revoke(a.url));
      const msg = err instanceof Error ? err.message : 'Lỗi không xác định khi xuất bộ ảnh.';
      setExportStatus(msg);
    } finally {
      setIsExporting(false);
    }
  };

  const handleNavigateWorkspace = (
    target: 'script' | 'scenes' | 'audio' | 'media' | 'filters'
  ) => {
    if (target === 'script') {
      setLeftTab('script');
      setMobileTab('input');
    } else if (target === 'scenes') {
      setLeftTab('scenes');
      setMobileTab('input');
    } else if (target === 'audio') {
      setLeftTab(isPhotoMode ? 'script' : 'audio');
      setMobileTab('input');
    } else if (target === 'media') {
      setLeftTab('media');
      setMobileTab('input');
    } else {
      setRightTab('filters');
      setMobileTab('viral');
    }
  };

  const generatedCaption = useMemo(
    () =>
      generateViralCaption(
        settings.hookText,
        scriptLines,
        settings.colorMood,
        settings.watermarkText,
        {
          bilingual: settings.bilingualEnabled,
          scriptLanguage: suggestLanguage,
          topicKey: suggestTopicKey === 'all' ? undefined : suggestTopicKey,
        }
      ),
    [
      settings.hookText,
      scriptLines,
      settings.colorMood,
      settings.watermarkText,
      settings.bilingualEnabled,
      suggestLanguage,
      suggestTopicKey,
    ]
  );

  const generatedSrt = useMemo(
    () =>
      buildSrtFromScenes(activeScenes, {
        bilingual: settings.bilingualEnabled,
      }),
    [activeScenes, settings.bilingualEnabled]
  );

  // Global Preview & Undo/Redo Keyboard Shortcuts
  const shortcutBridgeRef = useRef({
    isPhotoMode,
    photoSlidesLength: photoSlides.length,
    setActivePhotoIndex,
    handleTogglePlay,
    handleRestart,
    handleSeek,
    handleUndoStudio,
    handleRedoStudio,
    activeScenes,
    activePartLocalSceneIndex,
    isPlaying,
    settings,
    canHandle:
      !captionModalOpen &&
      !batchModalOpen &&
      !trackerModalOpen &&
      !systemReqModalOpen &&
      !isExporting,
  });
  shortcutBridgeRef.current = {
    isPhotoMode,
    photoSlidesLength: photoSlides.length,
    setActivePhotoIndex,
    handleTogglePlay,
    handleRestart,
    handleSeek,
    handleUndoStudio,
    handleRedoStudio,
    activeScenes,
    activePartLocalSceneIndex,
    isPlaying,
    settings,
    canHandle:
      !captionModalOpen &&
      !batchModalOpen &&
      !trackerModalOpen &&
      !systemReqModalOpen &&
      !isExporting,
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const cur = shortcutBridgeRef.current;
      if (!cur.canHandle) return;

      const undoRedoAction = resolveGlobalUndoRedoAction(e);
      if (undoRedoAction) {
        const hs = historyStateRef.current;
        if (undoRedoAction === 'undo' && hs && hs.past.length > 0) {
          e.preventDefault();
          cur.handleUndoStudio();
          return;
        }
        if (undoRedoAction === 'redo' && hs && hs.future.length > 0) {
          e.preventDefault();
          cur.handleRedoStudio();
          return;
        }
      }

      if (cur.isPhotoMode) {
        if (cur.photoSlidesLength === 0) return;
        const photoAction = resolvePreviewShortcutAction(e);
        if (photoAction === 'prev-scene') {
          e.preventDefault();
          cur.setActivePhotoIndex((i) => Math.max(0, i - 1));
        } else if (photoAction === 'next-scene') {
          e.preventDefault();
          cur.setActivePhotoIndex((i) =>
            Math.min(Math.max(0, cur.photoSlidesLength - 1), i + 1)
          );
        }
        return;
      }

      if (cur.activeScenes.length === 0) return;
      const action = resolvePreviewShortcutAction(e);
      if (!action) return;
      e.preventDefault();
      if (action === 'toggle-play') {
        void cur.handleTogglePlay();
      } else if (action === 'restart') {
        cur.handleRestart();
      } else if (action === 'prev-scene') {
        const prev = cur.activeScenes[Math.max(0, cur.activePartLocalSceneIndex - 1)];
        if (prev) {
          const transDur =
            cur.settings.transitionStyle === 'none'
              ? 0
              : Math.max(0.2, Math.min(1.2, cur.settings.transitionDurationSec || 0.45));
          const offset = !cur.isPlaying && prev.index > 0 ? transDur : 0;
          cur.handleSeek(Math.min(prev.endTime - 0.05, prev.startTime + offset));
        }
      } else if (action === 'next-scene') {
        const next =
          cur.activeScenes[
            Math.min(cur.activeScenes.length - 1, cur.activePartLocalSceneIndex + 1)
          ];
        if (next) {
          const transDur =
            cur.settings.transitionStyle === 'none'
              ? 0
              : Math.max(0.2, Math.min(1.2, cur.settings.transitionDurationSec || 0.45));
          const offset = !cur.isPlaying ? transDur : 0;
          cur.handleSeek(Math.min(next.endTime - 0.05, next.startTime + offset));
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div
      id="top"
      className="min-h-screen lg:h-screen flex flex-col bg-[#FAF6F2] text-stone-900 dark:bg-[#0E1015] dark:text-stone-100 lg:overflow-hidden transition-colors"
    >
      <StudioHeader
        studioMode={studioMode}
        onStudioModeChange={handleStudioModeChange}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNavigateWorkspace={handleNavigateWorkspace}
        onOpenCaption={() => setCaptionModalOpen(true)}
        onOpenBatch={() => setBatchModalOpen(true)}
        onOpenTracker={() => setTrackerModalOpen(true)}
        trackerCount={trackerEntries.length}
        onOpenSystemRequirements={() => setSystemReqModalOpen(true)}
        canUndo={historyAvailability.canUndo}
        canRedo={historyAvailability.canRedo}
        onUndo={handleUndoStudio}
        onRedo={handleRedoStudio}
        isExporting={isExporting}
        canExport={
          isPhotoMode
            ? photoSlides.length > 0 && !isBatchRunning
            : fullScenes.length > 0 && !isBatchRunning
        }
        estimatedExport={estimatedExport}
        photoSlideCount={photoSlides.length}
        photoAspectRatioLabel={settings.aspectRatio}
        onExportClick={() => {
          if (isPhotoMode) {
            if (photoSlides.length > 1) {
              void handleExportAllPhotos();
            } else {
              void handleExportCurrentPhoto(0);
            }
          } else {
            void handleExportVideo(false);
          }
        }}
        onCancelExport={() => exportAbortRef.current?.abort()}
      />

      {notice && (
        <div
          role="status"
          className="mx-4 lg:mx-6 mt-2.5 px-4 py-2 rounded-lg bg-orange-50 dark:bg-[#191C26] border border-orange-300 dark:border-orange-400/40 text-xs text-orange-950 dark:text-orange-200 flex flex-wrap items-center justify-between gap-3 shrink-0 shadow-xs dark:shadow-none"
        >
          <span>{notice}</span>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {ttsVoiceExportWarning && piperModels.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setVoiceMode('piper-onnx');
                  setTtsVoiceExportWarning(false);
                  void handleExportVideo(true, 'piper-onnx', true);
                }}
                className="px-2.5 py-1 rounded bg-orange-400 hover:bg-orange-300 text-stone-950 font-semibold cursor-pointer"
              >
                Dùng Model .ONNX &amp; Xuất ngay
              </button>
            )}
            {ttsVoiceExportWarning && storedVoices.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setVoiceMode('single-audio');
                  setTtsVoiceExportWarning(false);
                  void handleExportVideo(true, 'single-audio', true);
                }}
                className="px-2.5 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-semibold cursor-pointer"
              >
                Dùng File giọng &amp; Xuất ngay
              </button>
            )}
            {ttsVoiceExportWarning && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setVoiceMode('piper-onnx');
                    setTtsVoiceExportWarning(false);
                    setNotice(null);
                    handleNavigateWorkspace('audio');
                  }}
                  className="px-2.5 py-1 rounded bg-white dark:bg-white/[0.08] hover:bg-orange-100 dark:hover:bg-white/[0.14] border border-orange-200 dark:border-transparent text-orange-800 dark:text-orange-200 font-medium cursor-pointer"
                >
                  Nạp .ONNX / File giọng
                </button>
                <button
                  type="button"
                  onClick={() => handleExportVideo(true, undefined, true)}
                  className="px-2.5 py-1 rounded bg-white dark:bg-white/[0.06] hover:bg-stone-100 dark:hover:bg-white/[0.12] border border-stone-200 dark:border-transparent text-stone-700 dark:text-stone-200 cursor-pointer"
                >
                  Vẫn xuất (chỉ có nhạc nền)
                </button>
              </>
            )}
            {policyExportWarning && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setPolicyExportWarning(false);
                    setNotice(null);
                    setShowPolicyPanel(true);
                    handleNavigateWorkspace('script');
                  }}
                  className="px-2.5 py-1 rounded bg-orange-400 hover:bg-orange-300 text-stone-950 font-semibold cursor-pointer"
                >
                  Kiểm tra &amp; Sửa ngay
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPolicyExportWarning(false);
                    void handleExportVideo(false, undefined, true);
                  }}
                  className="px-2.5 py-1 rounded bg-white dark:bg-white/[0.06] hover:bg-stone-100 dark:hover:bg-white/[0.12] border border-stone-200 dark:border-transparent text-stone-700 dark:text-stone-200 cursor-pointer"
                >
                  Vẫn xuất video
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => {
                setNotice(null);
                setTtsVoiceExportWarning(false);
                setPolicyExportWarning(false);
              }}
              className="text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 cursor-pointer"
            >
              Đóng
            </button>
          </div>
        </div>
      )}

      {/* Mobile Workspace Switcher + Quick Modal Links */}
      <div className="lg:hidden px-3 pt-2.5 flex flex-col gap-2">
        <div
          role="tablist"
          aria-label="Chuyển vùng làm việc"
          className="w-full grid grid-cols-3 gap-1 p-1 bg-white dark:bg-[#151821] border border-stone-200 dark:border-white/[0.08] rounded-xl"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'input'}
            onClick={() => setMobileTab('input')}
            className={`py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              mobileTab === 'input'
                ? 'bg-[#FB923C] text-stone-950 font-semibold shadow-xs'
                : 'text-stone-600 dark:text-stone-400'
            }`}
          >
            Soạn thảo
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'preview'}
            onClick={() => setMobileTab('preview')}
            className={`py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              mobileTab === 'preview'
                ? 'bg-[#FB923C] text-stone-950 font-semibold shadow-xs'
                : 'text-stone-600 dark:text-stone-400'
            }`}
          >
            Xem trước
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'viral'}
            onClick={() => setMobileTab('viral')}
            className={`py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              mobileTab === 'viral'
                ? 'bg-[#FB923C] text-stone-950 font-semibold shadow-xs'
                : 'text-stone-600 dark:text-stone-400'
            }`}
          >
            Tùy chỉnh
          </button>
        </div>

        <div
          className={`grid gap-1.5 ${
            isPhotoMode ? 'grid-cols-3' : 'grid-cols-4'
          }`}
        >
          <button
            type="button"
            aria-label="Mở trình tạo Caption"
            onClick={() => setCaptionModalOpen(true)}
            className="inline-flex items-center justify-center gap-1 py-1.5 px-2 text-[11px] font-medium text-emerald-700 dark:text-emerald-300 bg-white dark:bg-[#151821] border border-stone-200 dark:border-white/[0.08] rounded-lg"
          >
            <FileText className="w-3.5 h-3.5 shrink-0" />
            <span>Caption</span>
          </button>
          {!isPhotoMode && (
            <button
              type="button"
              aria-label="Mở Xuất Hàng Loạt"
              onClick={() => setBatchModalOpen(true)}
              className="inline-flex items-center justify-center gap-1 py-1.5 px-2 text-[11px] font-medium text-orange-700 dark:text-orange-300 bg-white dark:bg-[#151821] border border-stone-200 dark:border-white/[0.08] rounded-lg"
            >
              <Layers className="w-3.5 h-3.5 shrink-0" />
              <span>Hàng loạt</span>
            </button>
          )}
          <button
            type="button"
            aria-label="Mở Sổ theo dõi nội dung"
            onClick={() => setTrackerModalOpen(true)}
            className="inline-flex items-center justify-center gap-1 py-1.5 px-2 text-[11px] font-medium text-orange-700 dark:text-orange-200 bg-white dark:bg-[#151821] border border-stone-200 dark:border-white/[0.08] rounded-lg"
          >
            <BookmarkCheck className="w-3.5 h-3.5 shrink-0" />
            <span>Sổ ({trackerEntries.length})</span>
          </button>
          <button
            type="button"
            aria-label="Mở Cấu hình hệ thống"
            onClick={() => setSystemReqModalOpen(true)}
            className="inline-flex items-center justify-center gap-1 py-1.5 px-2 text-[11px] font-medium text-stone-600 dark:text-stone-300 bg-white dark:bg-[#151821] border border-stone-200 dark:border-white/[0.08] rounded-lg"
          >
            <Cpu className="w-3.5 h-3.5 shrink-0" />
            <span>Hệ thống</span>
          </button>
        </div>
      </div>

      {/* Main 3-Column Studio Grid */}
      <div className="flex-1 min-h-0 p-4 lg:px-6 lg:py-4 grid grid-cols-1 lg:grid-cols-[330px_minmax(0,1fr)_310px] xl:grid-cols-[380px_minmax(0,1fr)_360px] gap-4">
        <div
          className={`min-h-0 ${
            mobileTab === 'input' ? 'block' : 'hidden lg:block'
          }`}
        >
          <InputAndVoicePanel
            studioMode={studioMode}
            photoComposeMode="combined"
            activePhotoBackgroundId={photoSlides[0]?.media.id ?? images[0]?.id}
            onSelectPhotoBackground={handleSelectPhotoBackgroundAsset}
            activeTab={leftTab}
            onTabChange={setLeftTab}
            scriptText={scriptText}
            onScriptChange={handleScriptChange}
            hookText={settings.hookText}
            hookEnabled={settings.hookEnabled}
            onHookTextChange={(val) => {
              pendingHistorySourceRef.current = 'typing';
              setSettings((prev) => ({ ...prev, hookText: val }));
            }}
            onToggleHookEnabled={(enabled) =>
              setSettings((prev) => ({ ...prev, hookEnabled: enabled }))
            }
            onSuggestTitleOnly={handleSuggestTitleOnly}
            onResetDemoScript={() => {
              pendingHistorySourceRef.current = 'discrete';
              setScriptText(DEFAULT_SCRIPT);
              setSettings((prev) => ({
                ...prev,
                hookText: INITIAL_SETTINGS.hookText,
                hookEnabled: true,
              }));
              setSceneOrder([]);
              setAiScriptSources([]);
              setAiScriptError(null);
            }}
            onOpenPromptAiTab={() => {
              setRightTab('prompt');
              setMobileTab('viral');
            }}
            onSuggestAiScript={() => {
              void handleSuggestAiScript();
            }}
            onQuickTopScript={handleQuickTopScript}
            isSuggestingAiScript={isSuggestingAiScript}
            suggestTopicKey={suggestTopicKey}
            onSuggestTopicKeyChange={(nextTopic) => {
              setSuggestTopicKey(nextTopic);
              try {
                localStorage.setItem('daoly_suggest_topic_v1', nextTopic);
              } catch {
                // ignore storage errors
              }
            }}
            suggestLineCount={suggestLineCount}
            onSuggestLineCountChange={(nextCount) => {
              const clamped = clampFreeScriptLineCount(nextCount);
              setSuggestLineCount(clamped);
              try {
                localStorage.setItem('daoly_suggest_line_count_v1', String(clamped));
              } catch {
                // ignore storage errors
              }
            }}
            suggestScriptFormat={suggestScriptFormat}
            onSuggestScriptFormatChange={(nextFmt) => {
              setSuggestScriptFormat(nextFmt);
              try {
                localStorage.setItem('daoly_suggest_script_format_v1', nextFmt);
              } catch {
                // ignore storage errors
              }
            }}
            suggestLanguage={suggestLanguage}
            onSuggestLanguageChange={(nextLang) => {
              setSuggestLanguage(nextLang);
              setSettings((prev) => ({
                ...prev,
                bilingualEnabled: nextLang === 'bilingual',
              }));
              if (nextLang === 'en') {
                const curVoice = ttsVoices.find((v) => v.voiceURI === selectedTtsUri);
                if (!curVoice || !/^en\b/i.test(curVoice.lang)) {
                  switchToRecommendedEnglishTtsVoice(false);
                }
              }
              try {
                localStorage.setItem('daoly_suggest_language_v1', nextLang);
              } catch {
                // ignore storage errors
              }
            }}
            englishTone={englishTone}
            onEnglishToneChange={(nextTone) => {
              setEnglishTone(nextTone);
              try {
                localStorage.setItem('daoly_english_tone_v1', nextTone);
              } catch {
                // ignore storage errors
              }
            }}
            englishHookStyle={englishHookStyle}
            onEnglishHookStyleChange={(nextHookStyle) => {
              setEnglishHookStyle(nextHookStyle);
              try {
                localStorage.setItem('daoly_english_hook_style_v1', nextHookStyle);
              } catch {
                // ignore storage errors
              }
            }}
            englishEndingStyle={englishEndingStyle}
            onEnglishEndingStyleChange={(nextEnding) => {
              setEnglishEndingStyle(nextEnding);
              try {
                localStorage.setItem('daoly_english_ending_style_v1', nextEnding);
              } catch {
                // ignore storage errors
              }
            }}
            onSelectRecommendedEnglishTts={() => switchToRecommendedEnglishTtsVoice(true)}
            firstPersonEnabled={firstPersonEnabled}
            onFirstPersonEnabledChange={(enabled) => {
              setFirstPersonEnabled(enabled);
              try {
                localStorage.setItem('daoly_first_person_enabled_v1', String(enabled));
              } catch {
                // ignore storage errors
              }
            }}
            firstPersonPronoun={firstPersonPronoun}
            onFirstPersonPronounChange={(nextPronoun) => {
              setFirstPersonPronoun(nextPronoun);
              try {
                localStorage.setItem('daoly_first_person_pronoun_v1', nextPronoun);
              } catch {
                // ignore storage errors
              }
            }}
            useGeminiScriptMode={useGeminiScriptMode}
            onToggleUseGeminiScriptMode={setUseGeminiScriptMode}
            aiScriptSources={aiScriptSources}
            aiScriptError={aiScriptError}
            onOpenTrendingTab={() => {
              setRightTab('trending');
              setMobileTab('viral');
            }}
            images={images}
            onUploadImages={handleUploadImages}
            onRemoveImage={handleRemoveImage}
            onRestoreDefaultImages={() => {
              setImages(DEFAULT_IMAGES);
              setMediaOverrides({});
            }}
            onOverrideSceneMedia={handleOverrideSceneMedia}
            hideFlowWatermark={settings.hideFlowWatermark}
            hideFlowWatermarkPct={settings.hideFlowWatermarkPct}
            onToggleHideFlowWatermark={(enabled) =>
              setSettings((s) => ({ ...s, hideFlowWatermark: enabled }))
            }
            onChangeHideFlowWatermarkPct={(pct) =>
              setSettings((s) => ({ ...s, hideFlowWatermarkPct: pct }))
            }
            voiceMode={voiceMode}
            onVoiceModeChange={(m) => {
              setIsPlaying(false);
              setVoiceMode(m);
            }}
            piperModels={piperModels}
            selectedPiperModelId={selectedPiperModelId}
            onSelectPiperModelId={(id) => {
              setSelectedPiperModelId(id);
              const found = piperModels.find((m) => m.id === id);
              setSelectedPiperSpeakerId(found?.speakers[0]?.id ?? 0);
            }}
            selectedPiperSpeakerId={selectedPiperSpeakerId}
            onSelectPiperSpeakerId={setSelectedPiperSpeakerId}
            piperSpeed={piperSpeed}
            onPiperSpeedChange={setPiperSpeed}
            piperEmotion={piperEmotion}
            onPiperEmotionChange={handlePiperEmotionChange}
            piperNoiseScale={resolvedPiperInference.noise_scale}
            onPiperNoiseScaleChange={(val) => {
              setPiperEmotion('custom');
              setPiperCustomNoiseScale(val);
            }}
            piperNoiseW={resolvedPiperInference.noise_w}
            onPiperNoiseWChange={(val) => {
              setPiperEmotion('custom');
              setPiperCustomNoiseW(val);
            }}
            onUploadPiperFiles={handleUploadPiperFiles}
            onDeletePiperModel={handleDeletePiperModel}
            pendingPiperNotice={
              pendingOnnxFile
                ? `Đang giữ "${pendingOnnxFile.name}" — hãy chọn thêm file .onnx.json tương ứng`
                : pendingJsonFile
                ? `Đang giữ "${pendingJsonFile.name}" — hãy chọn thêm file .onnx tương ứng`
                : null
            }
            onClearPendingPiper={() => {
              setPendingOnnxFile(null);
              setPendingJsonFile(null);
            }}
            onTestPiperVoice={handleTestPiperVoice}
            onSynthesizeAllPiperScenes={handleSynthesizeAllPiperScenes}
            isSynthesizingPiper={isSynthesizingPiper}
            piperProgressText={piperProgressText}
            piperSyncedCount={piperSyncedCount}
            ttsVoices={ttsVoices}
            selectedTtsUri={selectedTtsUri}
            onSelectTtsUri={setSelectedTtsUri}
            ttsRate={ttsRate}
            onTtsRateChange={setTtsRate}
            ttsPitch={ttsPitch}
            onTtsPitchChange={setTtsPitch}
            onTestTts={handleTestTts}
            isTestingVoice={isTestingVoice}
            storedVoices={storedVoices}
            selectedSingleVoiceId={selectedSingleVoiceId}
            onSelectSingleVoiceId={setSelectedSingleVoiceId}
            selectedVoiceFolder={selectedVoiceFolder}
            onSelectVoiceFolder={setSelectedVoiceFolder}
            onUploadVoiceFiles={handleUploadVoiceFiles}
            onDeleteVoice={handleDeleteVoice}
            onDeleteVoiceFolder={handleDeleteVoiceFolder}
            onPreviewStoredVoice={handlePreviewStoredVoice}
            isRecordingVoice={isRecordingVoice}
            onToggleRecordVoice={handleToggleRecordVoice}
            normalizeVoiceEnabled={settings.normalizeVoiceEnabled}
            normalizeVoiceTargetDb={settings.normalizeVoiceTargetDb}
            onToggleNormalizeVoice={(enabled) =>
              setSettings((s) => ({ ...s, normalizeVoiceEnabled: enabled }))
            }
            onChangeNormalizeTargetDb={(db: VoiceNormTargetDb) =>
              setSettings((s) => ({ ...s, normalizeVoiceTargetDb: db }))
            }
            voiceLoudnessStats={normalizedVoiceCache.statsMap}
            bgmItems={bgmItems}
            selectedBgmId={selectedBgmId}
            onSelectBgmId={(id) => {
              stopPreviewAudio();
              setSelectedBgmId(id);
              setSettings((s) => ({ ...s, bgmStartOffset: 0 }));
            }}
            bgmVolume={settings.bgmVolume}
            onBgmVolumeChange={(vol) => setSettings((s) => ({ ...s, bgmVolume: vol }))}
            bgmStartOffset={settings.bgmStartOffset}
            onBgmStartOffsetChange={(sec) =>
              setSettings((s) => ({ ...s, bgmStartOffset: sec }))
            }
            onPreviewBgmAtOffset={handlePreviewBgmAtOffset}
            isPreviewingBgmOffset={isPreviewingBgmOffset}
            onUploadBgm={handleUploadBgm}
            onDeleteBgm={handleDeleteBgm}
            ambientSoundEnabled={settings.ambientSoundEnabled}
            ambientSoundType={settings.ambientSoundType}
            ambientSoundVolume={settings.ambientSoundVolume}
            onToggleAmbientSound={(enabled) => {
              stopPreviewAudio();
              setSettings((s) => ({ ...s, ambientSoundEnabled: enabled }));
            }}
            onChangeAmbientSoundType={(ambientSoundType) => {
              stopPreviewAudio();
              setSettings((s) => ({ ...s, ambientSoundType }));
            }}
            onChangeAmbientSoundVolume={(ambientSoundVolume) =>
              setSettings((s) => ({ ...s, ambientSoundVolume }))
            }
            onApplyOfflineQuote={handleApplyOfflineQuote}
            onApplyOfflineHook={handleApplyOfflineHook}
            readingPaceCheckEnabled={settings.readingPaceCheckEnabled}
            onToggleReadingPaceCheck={(enabled) =>
              setSettings((s) => ({ ...s, readingPaceCheckEnabled: enabled }))
            }
            onSplitSceneLine={handleSplitSceneLine}
            policyReport={policyReport}
            showPolicyPanel={showPolicyPanel}
            onTogglePolicyPanel={setShowPolicyPanel}
            onApplyPolicyIssue={handleApplyPolicyIssue}
            onApplyAllPolicyIssues={handleApplyAllPolicyIssues}
            onCopyNotice={(msg) => setNotice(msg)}
            onExportProjectJson={handleExportFullProjectJson}
            onImportProjectJson={handleImportFullProjectJson}
            duplicateMatch={duplicateTrackerMatch}
            onOpenTracker={() => setTrackerModalOpen(true)}
            onSaveCurrentToTracker={() => handleSaveCurrentToTracker('draft')}
            customTopicKeyword={customTopicKeyword}
            onCustomTopicKeywordChange={(val) => {
              setCustomTopicKeyword(val);
              try {
                localStorage.setItem('daoly_custom_keyword_v1', val);
              } catch {
                // ignore storage errors
              }
            }}
            hookAngles={hookAngles}
            onGenerateHookAngles={handleGenerateHookAngles}
            onSelectHookAngle={handleSelectHookAngle}
            onCloseHookAngles={() => setHookAngles(null)}
            onRewriteSceneLine={handleRewriteSceneLine}
            engagementReport={engagementReport}
            onAutoPolishScript={handleAutoPolishScript}
            scenes={isPhotoMode ? photoSlides : fullScenes}
            activeSceneIndex={isPhotoMode ? safePhotoIndex : globalActiveSceneIndex}
            bilingualEnabled={settings.bilingualEnabled}
            onJumpToScene={handleJumpFromFullScene}
          />
        </div>

        <div
          className={`min-h-0 ${
            mobileTab === 'preview' ? 'block' : 'hidden lg:block'
          }`}
        >
          <PreviewStage
            studioMode={studioMode}
            activePhotoIndex={safePhotoIndex}
            onSelectPhotoIndex={setActivePhotoIndex}
            photoExportFormat={settings.photoExportFormat ?? 'png'}
            onExportCurrentPhoto={() => void handleExportCurrentPhoto(safePhotoIndex)}
            onExportAllPhotos={() => void handleExportAllPhotos()}
            canvasRef={canvasRef}
            stageViewMode={stageViewMode}
            onStageViewModeChange={setStageViewMode}
            settings={settings}
            onSubtitleYChange={(nextY) => {
              pendingHistorySourceRef.current = 'typing';
              setSettings((prev) => ({ ...prev, subtitleY: nextY }));
            }}
            onWatermarkChange={(patch) => {
              pendingHistorySourceRef.current = 'typing';
              setSettings((prev) => ({ ...prev, ...patch }));
            }}
            scenes={isPhotoMode ? photoSlides : activeScenes}
            allScenes={isPhotoMode ? photoSlides : fullScenes}
            seriesParts={seriesParts}
            activePartIndex={safePartIndex}
            onSelectPartIndex={(idx) => {
              setIsPlaying(false);
              setActivePartIndex(idx);
              setCurrentTime(0);
            }}
            currentTime={currentTime}
            totalDuration={totalDuration}
            isPlaying={isPlaying}
            onTogglePlay={handleTogglePlay}
            onRestart={handleRestart}
            onSeek={handleSeek}
            onJumpToScene={handleJumpFromFullScene}
            activeSceneIndex={isPhotoMode ? safePhotoIndex : activePartLocalSceneIndex}
            globalActiveSceneIndex={isPhotoMode ? safePhotoIndex : globalActiveSceneIndex}
            isCustomSceneOrder={isCustomSceneOrder}
            onReorderScenes={handleReorderScenes}
            onResetSceneOrder={handleResetSceneOrder}
            voiceMode={voiceMode}
            selectedBgmName={
              selectedBgmId === 'none'
                ? null
                : bgmItems.find((b) => b.id === selectedBgmId)?.name ?? null
            }
            isExporting={isExporting}
            exportProgress={exportProgress}
            exportStatus={exportStatus}
            exportedArtifacts={exportedArtifacts}
          />
        </div>

        <div
          className={`min-h-0 ${
            mobileTab === 'viral' ? 'block' : 'hidden lg:block'
          }`}
        >
          <ViralControlsPanel
            studioMode={studioMode}
            activeTab={rightTab}
            onTabChange={setRightTab}
            settings={settings}
            onChange={(patch) => {
              setSettings((prev) => ({ ...prev, ...patch }));
              if (patch.bilingualEnabled !== undefined) {
                const syncedLang: ScriptLanguageKey = patch.bilingualEnabled
                  ? 'bilingual'
                  : suggestLanguage === 'bilingual'
                  ? 'vi'
                  : suggestLanguage;
                setSuggestLanguage(syncedLang);
                try {
                  localStorage.setItem('daoly_suggest_language_v1', syncedLang);
                } catch {
                  // ignore storage errors
                }
              }
            }}
            presets={presets}
            activePresetName={activePresetName}
            onSelectPreset={handleSelectPreset}
            onSavePreset={handleSavePreset}
            onDeletePreset={handleDeletePreset}
            onShuffleStyle={handleShuffleStyle}
            lastShuffleLabel={lastShuffleLabel}
            onUndoShuffle={handleUndoShuffle}
            onExportPresetJson={handleExportPresetJson}
            onImportPresetJson={handleImportPresetJson}
            trendingMood={trendingMood}
            onTrendingMoodChange={(m) => {
              setTrendingMood(m);
              setTrendingKeyword('');
              refreshTrending(m, '');
            }}
            trendingKeyword={trendingKeyword}
            onTrendingKeywordChange={setTrendingKeyword}
            onSearchTrendingKeyword={() => refreshTrending(trendingMood, trendingKeyword)}
            trendingOnline={trendingOnline}
            trendingLoading={trendingLoading}
            trendingItems={trendingItems}
            onRefreshTrending={() => refreshTrending(trendingMood, trendingKeyword)}
            onImportTrendingPreviewToBgm={handleImportTrendingPreviewToBgm}
            customFonts={customFonts}
            onUploadCustomFont={handleUploadCustomFont}
            onDeleteCustomFont={handleDeleteCustomFont}
            scriptLanguage={suggestLanguage}
            firstPersonEnabled={firstPersonEnabled}
            firstPersonPronoun={firstPersonPronoun}
            englishTone={englishTone}
            englishHookStyle={englishHookStyle}
            englishEndingStyle={englishEndingStyle}
            onCopyNotice={(msg) => setNotice(msg)}
          />
        </div>
      </div>

      {/* Caption & Hashtags Modal */}
      <CaptionModal
        open={captionModalOpen}
        initialCaption={generatedCaption}
        srtContent={generatedSrt}
        onClose={() => setCaptionModalOpen(false)}
        onCopied={() => setNotice('Đã copy toàn bộ Caption & Hashtag vào bộ nhớ tạm.')}
      />

      {/* Batch Render Modal */}
      <BatchRenderModal
        open={batchModalOpen}
        defaultHook={settings.hookText}
        voiceMode={voiceMode}
        isBatchRunning={isBatchRunning}
        batchProgress={batchProgress}
        batchStatus={batchStatus}
        exportedItems={batchExportedItems}
        onClose={() => setBatchModalOpen(false)}
        onStartBatch={handleStartBatch}
        onStopBatch={() => batchAbortRef.current?.abort()}
      />

      {/* Content Tracker Modal */}
      <ContentTrackerModal
        open={trackerModalOpen}
        entries={trackerEntries}
        currentHookText={settings.hookText}
        currentScriptText={scriptText}
        onClose={() => setTrackerModalOpen(false)}
        onSaveCurrentToTracker={handleSaveCurrentToTracker}
        onUpdateStatus={(id, status) =>
          setTrackerEntries((prev) => updateTrackerEntryStatus(prev, id, status))
        }
        onUpdateNote={(id, note) =>
          setTrackerEntries((prev) => updateTrackerEntryNote(prev, id, note))
        }
        onDeleteEntry={(id) =>
          setTrackerEntries((prev) => deleteTrackerEntry(prev, id))
        }
        onClearAll={() => {
          setTrackerEntries([]);
          setNotice('Đã xóa toàn bộ Sổ theo dõi nội dung.');
        }}
        onLoadEntryIntoStudio={handleLoadTrackerEntry}
        onExportTrackerJson={handleExportTrackerJson}
        onImportTrackerJson={handleImportTrackerJson}
      />

      {/* System Requirements Modal */}
      <SystemRequirementsModal
        open={systemReqModalOpen}
        onClose={() => setSystemReqModalOpen(false)}
        onInspectMemoryDebug={handleInspectMediaMemoryDebug}
        onRunExpiredMediaCleanup={clearExpiredMediaCache}
      />
    </div>
  );
}
