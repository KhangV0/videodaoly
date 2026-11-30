import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  Download,
  Eye,
  Film,
  FolderUp,
  Gauge,
  Globe,
  Image as ImageIcon,
  ImagePlus,
  Loader2,
  Mic,
  Music,
  Plus,
  RefreshCw,
  RotateCcw,
  Scissors,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
  TrendingUp,
  Upload,
  Volume2,
  Wand2,
  X,
} from 'lucide-react';
import {
  AMBIENT_SOUND_OPTIONS,
  PIPER_EMOTION_PRESETS,
  VOICE_NORM_TARGETS,
  type AmbientSoundKey,
  type PhotoComposeMode,
  type PiperEmotionKey,
  type SceneItem,
  type SceneMediaAsset,
  type StoredBgmItem,
  type StoredPiperModel,
  type StoredVoiceItem,
  type StudioMode,
  type VoiceLoudnessStats,
  type VoiceMode,
  type VoiceNormTargetDb,
} from '../types/studio';
import type { TtsVoiceOption } from '../utils/audioEngine';
import type { GroundingSourceLink } from '../utils/aiScriptParser';
import { summarizeVoiceBankLoudness } from '../utils/audioNormalization';
import { formatTimeDisplay } from '../utils/sceneEngine';
import {
  FREE_SCRIPT_MAX_LINES,
  FREE_SCRIPT_MIN_LINES,
  FREE_SCRIPT_TOPICS,
  type FreeScriptTopicSelection,
  type ScriptFormatKey,
} from '../utils/freeScriptGenerator';
import {
  detectScriptIsPredominantlyEnglish,
  ENGLISH_ENDING_OPTIONS,
  ENGLISH_HOOK_STYLE_OPTIONS,
  ENGLISH_TONE_OPTIONS,
  FIRST_PERSON_PRONOUNS,
  getFirstPersonPronounMeta,
  SCRIPT_LANGUAGE_OPTIONS,
  type EnglishEndingStyleKey,
  type EnglishHookStyleKey,
  type EnglishToneKey,
  type FirstPersonPronounKey,
  type ScriptLanguageKey,
} from '../utils/scriptPerspective';
import {
  analyzeScenesReadingPace,
  OFFLINE_ENGLISH_HOOK_BANK,
  OFFLINE_HOOK_BANK,
  OFFLINE_QUOTE_TEMPLATES,
  QUOTE_TOPIC_LABELS,
  type OfflineQuoteTemplate,
  type QuoteTopicKey,
} from '../utils/offlineStudioExtras';
import {
  formatCleanScriptForCopy,
  type ScriptPolicyIssue,
  type ScriptPolicyReport,
} from '../utils/scriptPolicyCheck';
import {
  formatTrackerStatusLabel,
  type DuplicateMatchResult,
} from '../utils/contentTracker';
import type {
  HookAngleOption,
  ScriptEngagementReport,
} from '../utils/scriptEnhancer';

const FREE_SCRIPT_LINE_COUNT_OPTIONS = Array.from(
  { length: FREE_SCRIPT_MAX_LINES - FREE_SCRIPT_MIN_LINES + 1 },
  (_, idx) => FREE_SCRIPT_MIN_LINES + idx
);

export type LeftPanelTab = 'script' | 'scenes' | 'audio' | 'media';

interface InputAndVoicePanelProps {
  studioMode?: StudioMode;
  photoComposeMode?: PhotoComposeMode;
  activePhotoBackgroundId?: string;
  onSelectPhotoBackground?: (asset: SceneMediaAsset) => void;
  activeTab: LeftPanelTab;
  onTabChange: (tab: LeftPanelTab) => void;
  scriptText: string;
  onScriptChange: (val: string) => void;
  hookText: string;
  hookEnabled: boolean;
  onHookTextChange: (val: string) => void;
  onToggleHookEnabled: (enabled: boolean) => void;
  onSuggestTitleOnly: () => void;
  onResetDemoScript: () => void;
  onOpenPromptAiTab: () => void;
  onSuggestAiScript: () => void;
  onQuickTopScript: (count: number) => void;
  isSuggestingAiScript: boolean;
  suggestTopicKey: FreeScriptTopicSelection;
  onSuggestTopicKeyChange: (topicKey: FreeScriptTopicSelection) => void;
  suggestLineCount: number;
  onSuggestLineCountChange: (count: number) => void;
  suggestScriptFormat: ScriptFormatKey;
  onSuggestScriptFormatChange: (format: ScriptFormatKey) => void;
  suggestLanguage: ScriptLanguageKey;
  onSuggestLanguageChange: (lang: ScriptLanguageKey) => void;
  englishTone: EnglishToneKey;
  onEnglishToneChange: (tone: EnglishToneKey) => void;
  englishHookStyle: EnglishHookStyleKey;
  onEnglishHookStyleChange: (hookStyle: EnglishHookStyleKey) => void;
  englishEndingStyle: EnglishEndingStyleKey;
  onEnglishEndingStyleChange: (ending: EnglishEndingStyleKey) => void;
  onSelectRecommendedEnglishTts?: () => void;
  firstPersonEnabled: boolean;
  onFirstPersonEnabledChange: (enabled: boolean) => void;
  firstPersonPronoun: FirstPersonPronounKey;
  onFirstPersonPronounChange: (pronoun: FirstPersonPronounKey) => void;
  useGeminiScriptMode: boolean;
  onToggleUseGeminiScriptMode: (enabled: boolean) => void;
  aiScriptSources: GroundingSourceLink[];
  aiScriptError: string | null;
  onOpenTrendingTab: () => void;
  images: SceneMediaAsset[];
  onUploadImages: (files: FileList) => void;
  onRemoveImage: (id: string) => void;
  onRestoreDefaultImages: () => void;
  onOverrideSceneMedia: (sceneIndex: number, file: File) => void;
  hideFlowWatermark: boolean;
  hideFlowWatermarkPct: number;
  onToggleHideFlowWatermark: (enabled: boolean) => void;
  onChangeHideFlowWatermarkPct: (pct: number) => void;
  voiceMode: VoiceMode;
  onVoiceModeChange: (mode: VoiceMode) => void;
  // Piper ONNX Models
  piperModels: StoredPiperModel[];
  selectedPiperModelId: string;
  onSelectPiperModelId: (id: string) => void;
  selectedPiperSpeakerId: number;
  onSelectPiperSpeakerId: (speakerId: number) => void;
  piperSpeed: number;
  onPiperSpeedChange: (speed: number) => void;
  piperEmotion: PiperEmotionKey;
  onPiperEmotionChange: (emotion: PiperEmotionKey) => void;
  piperNoiseScale: number;
  onPiperNoiseScaleChange: (val: number) => void;
  piperNoiseW: number;
  onPiperNoiseWChange: (val: number) => void;
  onUploadPiperFiles: (files: FileList) => void;
  onDeletePiperModel: (id: string) => void;
  pendingPiperNotice: string | null;
  onClearPendingPiper: () => void;
  onTestPiperVoice: (customRawText?: string) => void;
  onSynthesizeAllPiperScenes: () => void;
  isSynthesizingPiper: boolean;
  piperProgressText: string;
  piperSyncedCount: number;
  // Built-in TTS
  ttsVoices: TtsVoiceOption[];
  selectedTtsUri: string;
  onSelectTtsUri: (uri: string) => void;
  ttsRate: number;
  onTtsRateChange: (rate: number) => void;
  ttsPitch: number;
  onTtsPitchChange: (pitch: number) => void;
  onTestTts: (customText?: string, customRawText?: string) => void;
  isTestingVoice: boolean;
  // Voice Bank
  storedVoices: StoredVoiceItem[];
  selectedSingleVoiceId: string;
  onSelectSingleVoiceId: (id: string) => void;
  selectedVoiceFolder: string;
  onSelectVoiceFolder: (folder: string) => void;
  onUploadVoiceFiles: (files: FileList) => void;
  onDeleteVoice: (id: string) => void;
  onDeleteVoiceFolder: (folderName: string) => void;
  onPreviewStoredVoice: (id: string) => void;
  isRecordingVoice: boolean;
  onToggleRecordVoice: () => void;
  normalizeVoiceEnabled: boolean;
  normalizeVoiceTargetDb: VoiceNormTargetDb;
  onToggleNormalizeVoice: (enabled: boolean) => void;
  onChangeNormalizeTargetDb: (db: VoiceNormTargetDb) => void;
  voiceLoudnessStats: Map<string, VoiceLoudnessStats>;
  // BGM
  bgmItems: StoredBgmItem[];
  selectedBgmId: string;
  onSelectBgmId: (id: string) => void;
  bgmVolume: number;
  onBgmVolumeChange: (vol: number) => void;
  bgmStartOffset: number;
  onBgmStartOffsetChange: (sec: number) => void;
  onPreviewBgmAtOffset: () => void;
  isPreviewingBgmOffset: boolean;
  onUploadBgm: (files: FileList) => void;
  onDeleteBgm: (id: string) => void;
  // Offline Ambient Texture (Toggleable)
  ambientSoundEnabled: boolean;
  ambientSoundType: AmbientSoundKey;
  ambientSoundVolume: number;
  onToggleAmbientSound: (enabled: boolean) => void;
  onChangeAmbientSoundType: (type: AmbientSoundKey) => void;
  onChangeAmbientSoundVolume: (vol: number) => void;
  // Offline Quote Bank, Policy Check & Reading Pace Checker
  onApplyOfflineQuote: (tpl: OfflineQuoteTemplate) => void;
  onApplyOfflineHook: (hook: string) => void;
  readingPaceCheckEnabled: boolean;
  onToggleReadingPaceCheck: (enabled: boolean) => void;
  onSplitSceneLine: (sourceLineIndex: number) => void;
  policyReport: ScriptPolicyReport;
  showPolicyPanel: boolean;
  onTogglePolicyPanel: (open: boolean) => void;
  onApplyPolicyIssue: (issue: ScriptPolicyIssue) => void;
  onApplyAllPolicyIssues: () => void;
  onCopyNotice: (msg: string) => void;
  onExportProjectJson?: () => void;
  onImportProjectJson?: (file: File) => void;
  duplicateMatch?: DuplicateMatchResult | null;
  onOpenTracker?: () => void;
  onSaveCurrentToTracker?: () => void;
  // Feature #2, #3, #4
  customTopicKeyword: string;
  onCustomTopicKeywordChange: (val: string) => void;
  hookAngles: HookAngleOption[] | null;
  onGenerateHookAngles: () => void;
  onSelectHookAngle: (hookText: string) => void;
  onCloseHookAngles: () => void;
  onRewriteSceneLine: (sourceLineIndex: number) => void;
  engagementReport: ScriptEngagementReport;
  onAutoPolishScript: () => void;
  // Scenes
  scenes: SceneItem[];
  activeSceneIndex: number;
  bilingualEnabled: boolean;
  onJumpToScene: (startTime: number) => void;
}

const INPUT_BASE_CLASS =
  'w-full rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] px-2.5 py-1.5 text-xs text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:border-orange-400 transition-colors';

const CHIP_ACTIVE_CLASS =
  'bg-orange-100 dark:bg-orange-400/20 border-orange-400 dark:border-orange-400/60 text-orange-800 dark:text-orange-200 font-semibold';

const CHIP_IDLE_CLASS =
  'bg-white dark:bg-[#1B1F2A] border-stone-200 dark:border-white/[0.08] text-stone-600 dark:text-stone-300 hover:border-orange-300 dark:hover:border-orange-400/40 hover:text-stone-900 dark:hover:text-white';

export const InputAndVoicePanel: React.FC<InputAndVoicePanelProps> = ({
  studioMode = 'video',
  photoComposeMode = 'combined',
  activePhotoBackgroundId,
  onSelectPhotoBackground,
  activeTab,
  onTabChange,
  scriptText,
  onScriptChange,
  hookText,
  hookEnabled,
  onHookTextChange,
  onToggleHookEnabled,
  onSuggestTitleOnly,
  onResetDemoScript,
  onOpenPromptAiTab,
  onSuggestAiScript,
  onQuickTopScript,
  isSuggestingAiScript,
  suggestTopicKey,
  onSuggestTopicKeyChange,
  suggestLineCount,
  onSuggestLineCountChange,
  suggestScriptFormat,
  onSuggestScriptFormatChange,
  suggestLanguage,
  onSuggestLanguageChange,
  englishTone,
  onEnglishToneChange,
  englishHookStyle,
  onEnglishHookStyleChange,
  englishEndingStyle,
  onEnglishEndingStyleChange,
  onSelectRecommendedEnglishTts,
  firstPersonEnabled,
  onFirstPersonEnabledChange,
  firstPersonPronoun,
  onFirstPersonPronounChange,
  useGeminiScriptMode,
  onToggleUseGeminiScriptMode,
  aiScriptSources,
  aiScriptError,
  onOpenTrendingTab,
  images,
  onUploadImages,
  onRemoveImage,
  onRestoreDefaultImages,
  onOverrideSceneMedia,
  hideFlowWatermark,
  hideFlowWatermarkPct,
  onToggleHideFlowWatermark,
  onChangeHideFlowWatermarkPct,
  voiceMode,
  onVoiceModeChange,
  piperModels,
  selectedPiperModelId,
  onSelectPiperModelId,
  selectedPiperSpeakerId,
  onSelectPiperSpeakerId,
  piperSpeed,
  onPiperSpeedChange,
  piperEmotion,
  onPiperEmotionChange,
  piperNoiseScale,
  onPiperNoiseScaleChange,
  piperNoiseW,
  onPiperNoiseWChange,
  onUploadPiperFiles,
  onDeletePiperModel,
  pendingPiperNotice,
  onClearPendingPiper,
  onTestPiperVoice,
  onSynthesizeAllPiperScenes,
  isSynthesizingPiper,
  piperProgressText,
  piperSyncedCount,
  ttsVoices,
  selectedTtsUri,
  onSelectTtsUri,
  ttsRate,
  onTtsRateChange,
  ttsPitch,
  onTtsPitchChange,
  onTestTts,
  isTestingVoice,
  storedVoices,
  selectedSingleVoiceId,
  onSelectSingleVoiceId,
  selectedVoiceFolder,
  onSelectVoiceFolder,
  onUploadVoiceFiles,
  onDeleteVoice,
  onDeleteVoiceFolder,
  onPreviewStoredVoice,
  isRecordingVoice,
  onToggleRecordVoice,
  normalizeVoiceEnabled,
  normalizeVoiceTargetDb,
  onToggleNormalizeVoice,
  onChangeNormalizeTargetDb,
  voiceLoudnessStats,
  bgmItems,
  selectedBgmId,
  onSelectBgmId,
  bgmVolume,
  onBgmVolumeChange,
  bgmStartOffset,
  onBgmStartOffsetChange,
  onPreviewBgmAtOffset,
  isPreviewingBgmOffset,
  onUploadBgm,
  onDeleteBgm,
  ambientSoundEnabled,
  ambientSoundType,
  ambientSoundVolume,
  onToggleAmbientSound,
  onChangeAmbientSoundType,
  onChangeAmbientSoundVolume,
  onApplyOfflineQuote,
  onApplyOfflineHook,
  readingPaceCheckEnabled,
  onToggleReadingPaceCheck,
  onSplitSceneLine,
  policyReport,
  showPolicyPanel,
  onTogglePolicyPanel,
  onApplyPolicyIssue,
  onApplyAllPolicyIssues,
  onCopyNotice,
  onExportProjectJson,
  onImportProjectJson,
  duplicateMatch = null,
  onOpenTracker,
  onSaveCurrentToTracker,
  customTopicKeyword,
  onCustomTopicKeywordChange,
  hookAngles,
  onGenerateHookAngles,
  onSelectHookAngle,
  onCloseHookAngles,
  onRewriteSceneLine,
  engagementReport,
  onAutoPolishScript,
  scenes,
  activeSceneIndex,
  bilingualEnabled,
  onJumpToScene,
}) => {
  const projectJsonInputRef = useRef<HTMLInputElement | null>(null);
  const [showQuoteBank, setShowQuoteBank] = useState(false);
  const [showScorePanel, setShowScorePanel] = useState(false);
  const [showAdvancedScriptOpts, setShowAdvancedScriptOpts] = useState(
    () =>
      suggestScriptFormat === 'top-list' ||
      suggestLanguage === 'en' ||
      firstPersonEnabled
  );
  const [quoteBankTab, setQuoteBankTab] = useState<'scripts' | 'hooks'>('scripts');
  const [quoteTopic, setQuoteTopic] = useState<QuoteTopicKey>('all');
  const [hookBankLang, setHookBankLang] = useState<'vi' | 'en'>(
    suggestLanguage === 'en' ? 'en' : 'vi'
  );
  const [copiedCleanScript, setCopiedCleanScript] = useState(false);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const imageFolderInputRef = useRef<HTMLInputElement>(null);
  const piperFileInputRef = useRef<HTMLInputElement>(null);
  const piperFolderInputRef = useRef<HTMLInputElement>(null);
  const voiceFileInputRef = useRef<HTMLInputElement>(null);
  const voiceFolderInputRef = useRef<HTMLInputElement>(null);
  const bgmInputRef = useRef<HTMLInputElement>(null);
  const scriptRef = useRef<HTMLTextAreaElement>(null);
  const sceneOverrideInputRef = useRef<HTMLInputElement>(null);
  const overrideTargetIdxRef = useRef<number>(0);

  const filteredQuotes = useMemo(
    () =>
      quoteTopic === 'all'
        ? OFFLINE_QUOTE_TEMPLATES
        : OFFLINE_QUOTE_TEMPLATES.filter((q) => q.topic === quoteTopic),
    [quoteTopic]
  );

  const isEnglishScriptContext = useMemo(
    () =>
      suggestLanguage === 'en' ||
      (!bilingualEnabled &&
        detectScriptIsPredominantlyEnglish(hookText, scriptText.split(/\r?\n/))),
    [suggestLanguage, bilingualEnabled, hookText, scriptText]
  );

  const isPhotoMode = studioMode === 'photo';

  const readingPaceSummary = useMemo(
    () =>
      !isPhotoMode && readingPaceCheckEnabled
        ? analyzeScenesReadingPace(scenes, { isEnglish: isEnglishScriptContext })
        : null,
    [isPhotoMode, readingPaceCheckEnabled, scenes, isEnglishScriptContext]
  );

  const activeTtsVoiceMeta = useMemo(
    () => ttsVoices.find((v) => v.voiceURI === selectedTtsUri) ?? null,
    [ttsVoices, selectedTtsUri]
  );
  const recommendedEnglishTtsVoice = useMemo(
    () =>
      ttsVoices.find((v) => /^en[-_](?:US|GB)/i.test(v.lang)) ??
      ttsVoices.find((v) => /^en\b/i.test(v.lang)) ??
      null,
    [ttsVoices]
  );

  const cleanScriptForCopy = useMemo(
    () => formatCleanScriptForCopy(scriptText, hookText),
    [scriptText, hookText]
  );

  const handleCopyCleanScript = async () => {
    if (!cleanScriptForCopy) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(cleanScriptForCopy);
      } else {
        throw new Error('Clipboard API unavailable');
      }
    } catch {
      const ta = document.createElement('textarea');
      ta.value = cleanScriptForCopy;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch {
        // ignore
      }
      document.body.removeChild(ta);
    }
    setCopiedCleanScript(true);
    onCopyNotice('Đã copy kịch bản sạch (không chứa dấu * *) vào bộ nhớ tạm!');
    window.setTimeout(() => setCopiedCleanScript(false), 2000);
  };

  const activePiperModel = piperModels.find((m) => m.id === selectedPiperModelId) ?? null;

  const folderGroups = Array.from(
    storedVoices.reduce((map, item) => {
      const list = map.get(item.folderName) ?? [];
      list.push(item);
      map.set(item.folderName, list);
      return map;
    }, new Map<string, StoredVoiceItem[]>())
  );

  const speedLabel =
    ttsRate < 0.97 ? 'Thấm sâu' : ttsRate > 1.03 ? 'Nhanh' : 'Vừa phải';

  const insertScriptTag = (tag: string) => {
    const el = scriptRef.current;
    if (!el) {
      onScriptChange(scriptText + tag);
      return;
    }
    const start = el.selectionStart ?? scriptText.length;
    const end = el.selectionEnd ?? scriptText.length;
    const next = scriptText.slice(0, start) + tag + scriptText.slice(end);
    onScriptChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + tag.length, start + tag.length);
    });
  };

  const langDisplayLabel =
    suggestLanguage === 'en'
      ? 'Tiếng Anh'
      : suggestLanguage === 'bilingual'
      ? 'Song ngữ'
      : 'Tiếng Việt';

  return (
    <aside className="flex flex-col bg-white dark:bg-[#151821] border border-stone-200/90 dark:border-white/[0.08] rounded-xl overflow-hidden lg:h-full transition-colors">
      {/* Shared Hidden Override Input */}
      <input
        ref={sceneOverrideInputRef}
        type="file"
        accept="image/*,video/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onOverrideSceneMedia(overrideTargetIdxRef.current, f);
          e.target.value = '';
        }}
      />

      {/* 4-Step (Video) or 3-Step (Photo) Clear Workflow Tabs */}
      <div
        role="tablist"
        aria-label="Các bước tạo nội dung"
        className={`grid ${isPhotoMode ? 'grid-cols-3' : 'grid-cols-4'} gap-1 p-1.5 bg-[#F5EFE9] dark:bg-[#10131A] border-b border-stone-200/80 dark:border-white/[0.07] shrink-0`}
      >
        {(isPhotoMode
          ? ([
              { id: 'script' as const, label: '1. Kịch bản' },
              { id: 'scenes' as const, label: '2. Ảnh bài đăng' },
              { id: 'media' as const, label: `3. Nền (${images.length})` },
            ] as const)
          : ([
              { id: 'script' as const, label: '1. Kịch bản' },
              { id: 'scenes' as const, label: `2. Cảnh (${scenes.length})` },
              { id: 'audio' as const, label: '3. Giọng' },
              { id: 'media' as const, label: `4. Nền (${images.length})` },
            ] as const)
        ).map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              data-testid={`left-tab-${tab.id}`}
              onClick={() => onTabChange(tab.id)}
              className={`px-1.5 py-2 text-[11px] sm:text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#FB923C] text-stone-950 font-semibold shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-white/70 dark:hover:bg-white/[0.05]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Scrollable Workspace Content */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {/* STEP 1: KỊCH BẢN & TỐI ƯU NỘI DUNG */}
        {activeTab === 'script' && (
          <div className="flex flex-col gap-4">
            {/* Block 1: Generator Header & Quick Config */}
            <section id="section-script" className="flex flex-col gap-2.5">
              <div className="flex flex-col gap-2">
                <div className="flex items-baseline justify-between gap-2 flex-wrap">
                  <label
                    htmlFor="script-textarea"
                    className="text-sm font-bold text-stone-900 dark:text-stone-100 whitespace-nowrap"
                  >
                    Tạo &amp; Soạn Kịch Bản
                  </label>
                  <div className="flex items-center gap-1.5 text-[11px] text-stone-500 dark:text-stone-400 tabular-nums whitespace-nowrap">
                    <span>{useGeminiScriptMode ? 'Gemini AI' : 'Miễn phí 0đ'}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {suggestScriptFormat === 'top-list'
                        ? `Top ${suggestLineCount}`
                        : `${suggestLineCount} câu`}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{langDisplayLabel}</span>
                    {firstPersonEnabled && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Ngôi 1 ({getFirstPersonPronounMeta(firstPersonPronoun).label})</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onSuggestAiScript}
                    disabled={isSuggestingAiScript}
                    aria-label={
                      useGeminiScriptMode
                        ? 'Gợi ý Kịch bản AI từ Gemini'
                        : 'Gợi ý Kịch bản Free từ xu hướng Google'
                    }
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#FB923C] hover:bg-[#FDBA74] text-stone-950 rounded-lg shadow-xs transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                  >
                    {isSuggestingAiScript ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Globe className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isSuggestingAiScript
                        ? 'Đang tạo...'
                        : useGeminiScriptMode
                        ? 'Gợi ý AI'
                        : 'Gợi ý Kịch bản Free'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenPromptAiTab}
                    title="Mở trình tạo Prompt AI"
                    className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-stone-700 dark:text-stone-200 bg-[#FAF6F2] dark:bg-[#10131A] border border-stone-200/90 dark:border-white/[0.08] hover:text-orange-700 dark:hover:text-orange-300 hover:border-orange-300 dark:hover:border-orange-400/40 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-orange-500 dark:text-orange-300" />
                    <span>Prompt</span>
                  </button>
                </div>
              </div>

              {/* Clean Flat Config Panel */}
              <div className="flex flex-col gap-2 rounded-xl bg-[#FAF6F2] dark:bg-[#10131A] border border-stone-200/90 dark:border-white/[0.08] p-3">
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="script-topic-select"
                    className="text-[11px] font-medium text-stone-600 dark:text-stone-300 shrink-0"
                  >
                    Chủ đề:
                  </label>
                  <select
                    id="script-topic-select"
                    aria-label="Chọn chủ đề gợi ý kịch bản"
                    value={suggestTopicKey}
                    onChange={(e) =>
                      onSuggestTopicKeyChange(e.target.value as FreeScriptTopicSelection)
                    }
                    className="flex-1 min-w-0 bg-transparent text-xs text-orange-700 dark:text-orange-300 font-semibold focus:outline-none cursor-pointer"
                  >
                    {FREE_SCRIPT_TOPICS.map((topic) => (
                      <option
                        key={topic.key}
                        value={topic.key}
                        className="bg-white dark:bg-[#151821] text-stone-900 dark:text-stone-100"
                      >
                        {topic.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Custom Keyword & Line Count Row */}
                <div className="flex items-center gap-2 border-t border-stone-200/70 dark:border-white/[0.06] pt-2">
                  <div className="relative flex-1 min-w-0">
                    <input
                      id="custom-topic-keyword-input"
                      data-testid="custom-topic-keyword-input"
                      aria-label="Từ khóa riêng"
                      type="text"
                      value={customTopicKeyword}
                      onChange={(e) => onCustomTopicKeywordChange(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !isSuggestingAiScript) {
                          e.preventDefault();
                          onSuggestAiScript();
                        }
                      }}
                      placeholder="Từ khóa riêng (VD: áp lực tuổi 27)..."
                      className="w-full rounded-lg bg-white dark:bg-[#171B24] border border-stone-200 dark:border-white/[0.1] px-2.5 py-1.5 pr-6 text-xs text-stone-900 dark:text-orange-200 placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:border-orange-400"
                    />
                    {customTopicKeyword.trim().length > 0 && (
                      <button
                        type="button"
                        aria-label="Xóa từ khóa riêng"
                        data-testid="clear-custom-keyword-btn"
                        onClick={() => onCustomTopicKeywordChange('')}
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <label
                      htmlFor="script-line-count-select"
                      className="text-[11px] text-stone-500 dark:text-stone-400 shrink-0 sr-only"
                    >
                      Số câu
                    </label>
                    <select
                      id="script-line-count-select"
                      aria-label="Chọn số câu gợi ý kịch bản"
                      value={suggestLineCount}
                      onChange={(e) => onSuggestLineCountChange(Number(e.target.value))}
                      className="bg-white dark:bg-[#171B24] text-xs font-mono font-semibold text-orange-700 dark:text-orange-300 rounded-lg px-2 py-1.5 border border-stone-200 dark:border-white/[0.1] focus:outline-none focus:border-orange-400 cursor-pointer tabular-nums"
                    >
                      {FREE_SCRIPT_LINE_COUNT_OPTIONS.map((count) => (
                        <option
                          key={count}
                          value={count}
                          className="bg-white dark:bg-[#151821] text-stone-900 dark:text-stone-100"
                        >
                          {count} câu
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Compact Language & Mode Switches Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200/70 dark:border-white/[0.06] pt-2">
                  <div
                    role="group"
                    aria-label="Chọn ngôn ngữ kịch bản"
                    className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-white dark:bg-[#171B24] border border-stone-200 dark:border-white/[0.08]"
                  >
                    {SCRIPT_LANGUAGE_OPTIONS.map((opt) => {
                      const active = suggestLanguage === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          aria-pressed={active}
                          data-testid={`script-lang-${opt.key}`}
                          onClick={() => {
                            onSuggestLanguageChange(opt.key);
                            if (opt.key === 'en') setShowAdvancedScriptOpts(true);
                          }}
                          className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#FB923C] text-stone-950 font-semibold'
                              : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
                          }`}
                        >
                          {opt.shortLabel}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <label className="inline-flex items-center gap-1 text-[11px] text-stone-600 dark:text-stone-300 cursor-pointer whitespace-nowrap">
                      <input
                        type="checkbox"
                        aria-label="Dùng Gemini Key nếu có"
                        checked={useGeminiScriptMode}
                        onChange={(e) => onToggleUseGeminiScriptMode(e.target.checked)}
                        className="w-3.5 h-3.5 cursor-pointer"
                      />
                      <span>Gemini</span>
                    </label>
                    <button
                      type="button"
                      data-testid="toggle-script-options-btn"
                      aria-expanded={showAdvancedScriptOpts}
                      onClick={() => setShowAdvancedScriptOpts((v) => !v)}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                        showAdvancedScriptOpts
                          ? CHIP_ACTIVE_CLASS
                          : CHIP_IDLE_CLASS
                      }`}
                    >
                      <span>Top · Ngôi 1</span>
                      <ChevronDown
                        className={`w-3 h-3 transition-transform ${
                          showAdvancedScriptOpts ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Collapsible Clean Drawer: Top 5..10 + EN Options + First Person POV */}
                {showAdvancedScriptOpts && (
                  <div className="flex flex-col gap-2.5 border-t border-stone-200/70 dark:border-white/[0.06] pt-2.5">
                    {/* Top List Toggle & Quick Buttons */}
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={suggestScriptFormat === 'top-list'}
                          data-testid="top-mode-toggle"
                          onClick={() =>
                            onSuggestScriptFormatChange(
                              suggestScriptFormat === 'top-list' ? 'quote' : 'top-list'
                            )
                          }
                          title="Bật hoặc tắt kiểu kịch bản Top (5–10 ý, không đánh số thứ tự)"
                          className="inline-flex items-center gap-1.5 text-[11px] font-medium cursor-pointer focus:outline-none"
                        >
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[10px] font-semibold transition-colors ${
                              suggestScriptFormat === 'top-list'
                                ? CHIP_ACTIVE_CLASS
                                : CHIP_IDLE_CLASS
                            }`}
                          >
                            {suggestScriptFormat === 'top-list'
                              ? 'Kiểu Top: BẬT'
                              : 'Kiểu Top: TẮT'}
                          </span>
                        </button>
                        <span className="text-[10px] text-stone-500 dark:text-stone-400 truncate">
                          {suggestScriptFormat === 'top-list'
                            ? 'Form Top 5–10 · Không đánh số'
                            : 'Bấm số bên dưới để tạo Top ngay'}
                        </span>
                      </div>

                      <div className="grid grid-cols-6 gap-1">
                        {[5, 6, 7, 8, 9, 10].map((topN) => {
                          const active =
                            suggestScriptFormat === 'top-list' && suggestLineCount === topN;
                          return (
                            <button
                              key={topN}
                              type="button"
                              data-testid={`quick-top-${topN}-btn`}
                              disabled={isSuggestingAiScript}
                              onClick={() => onQuickTopScript(topN)}
                              title={`Bật kiểu Top và tạo ngay kịch bản ${topN} ý không đánh số`}
                              className={`px-1 py-1 text-[10px] rounded-md border transition-colors cursor-pointer whitespace-nowrap text-center disabled:opacity-50 ${
                                active ? CHIP_ACTIVE_CLASS : CHIP_IDLE_CLASS
                              }`}
                            >
                              Top {topN}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* English Market Controls when EN is selected */}
                    {suggestLanguage === 'en' && (
                      <div
                        data-testid="english-market-panel"
                        className="grid grid-cols-3 gap-1.5 rounded-lg bg-orange-50/70 dark:bg-orange-400/[0.06] border border-orange-200 dark:border-orange-400/20 p-2"
                      >
                        <label className="flex flex-col gap-0.5">
                          <span className="text-[10px] font-semibold text-orange-800 dark:text-orange-300">
                            Giọng văn EN
                          </span>
                          <select
                            data-testid="english-tone-select"
                            aria-label="Chọn giọng văn tiếng Anh"
                            value={englishTone}
                            onChange={(e) =>
                              onEnglishToneChange(e.target.value as EnglishToneKey)
                            }
                            className="w-full rounded-md bg-white dark:bg-[#171B24] border border-stone-200 dark:border-white/[0.1] px-1.5 py-1 text-[10px] text-stone-900 dark:text-stone-100 focus:outline-none focus:border-orange-400 cursor-pointer"
                          >
                            {ENGLISH_TONE_OPTIONS.map((t) => (
                              <option key={t.key} value={t.key}>
                                {t.label}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="flex flex-col gap-0.5">
                          <span className="text-[10px] font-semibold text-orange-800 dark:text-orange-300">
                            Hook US/UK
                          </span>
                          <select
                            data-testid="english-hook-style-select"
                            aria-label="Chọn công thức Hook tiếng Anh"
                            value={englishHookStyle}
                            onChange={(e) =>
                              onEnglishHookStyleChange(
                                e.target.value as EnglishHookStyleKey
                              )
                            }
                            className="w-full rounded-md bg-white dark:bg-[#171B24] border border-stone-200 dark:border-white/[0.1] px-1.5 py-1 text-[10px] text-stone-900 dark:text-stone-100 focus:outline-none focus:border-orange-400 cursor-pointer"
                          >
                            {ENGLISH_HOOK_STYLE_OPTIONS.map((h) => (
                              <option key={h.key} value={h.key}>
                                {h.label}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="flex flex-col gap-0.5">
                          <span className="text-[10px] font-semibold text-orange-800 dark:text-orange-300">
                            Kết thúc EN
                          </span>
                          <select
                            data-testid="english-ending-select"
                            aria-label="Chọn kiểu kết thúc tiếng Anh"
                            value={englishEndingStyle}
                            onChange={(e) =>
                              onEnglishEndingStyleChange(
                                e.target.value as EnglishEndingStyleKey
                              )
                            }
                            className="w-full rounded-md bg-white dark:bg-[#171B24] border border-stone-200 dark:border-white/[0.1] px-1.5 py-1 text-[10px] text-stone-900 dark:text-stone-100 focus:outline-none focus:border-orange-400 cursor-pointer"
                          >
                            {ENGLISH_ENDING_OPTIONS.map((endOpt) => (
                              <option key={endOpt.key} value={endOpt.key}>
                                {endOpt.label}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>
                    )}

                    {/* First Person POV */}
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={firstPersonEnabled}
                          data-testid="first-person-toggle"
                          onClick={() => onFirstPersonEnabledChange(!firstPersonEnabled)}
                          title="Bật hoặc tắt cách kể theo ngôi thứ nhất (Tôi, Mình, Anh, Em, Anh em, Tao, Ta)"
                          className="inline-flex items-center gap-1.5 text-[11px] font-medium cursor-pointer focus:outline-none"
                        >
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[10px] font-semibold transition-colors ${
                              firstPersonEnabled ? CHIP_ACTIVE_CLASS : CHIP_IDLE_CLASS
                            }`}
                          >
                            {firstPersonEnabled
                              ? 'Ngôi thứ 1: BẬT'
                              : 'Ngôi thứ 1: TẮT'}
                          </span>
                        </button>
                        <span className="text-[10px] text-stone-500 dark:text-stone-400 truncate">
                          {firstPersonEnabled
                            ? firstPersonPronoun === 'anh'
                              ? 'Xưng "Anh" ↔ gọi "Em" · 2 người'
                              : firstPersonPronoun === 'em'
                              ? 'Xưng "Em" ↔ gọi "Anh" · 2 người'
                              : `Xưng "${getFirstPersonPronounMeta(firstPersonPronoun).label}" · Tự sự`
                            : 'Giọng kể khách quan / chung'}
                        </span>
                      </div>

                      {firstPersonEnabled && (
                        <div
                          role="group"
                          aria-label="Chọn đại từ ngôi thứ nhất"
                          className="grid grid-cols-4 gap-1"
                        >
                          {FIRST_PERSON_PRONOUNS.map((p) => {
                            const active = firstPersonPronoun === p.key;
                            return (
                              <button
                                key={p.key}
                                type="button"
                                aria-pressed={active}
                                data-testid={`pronoun-${p.key}`}
                                onClick={() => onFirstPersonPronounChange(p.key)}
                                title={p.promptDesc}
                                className={`px-1 py-1 text-[10px] rounded-md border transition-colors cursor-pointer whitespace-nowrap text-center ${
                                  active ? CHIP_ACTIVE_CLASS : CHIP_IDLE_CLASS
                                }`}
                              >
                                {p.label}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Block 2: Hook / Video Title */}
            <section className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="script-title-input"
                  className="text-xs font-bold text-stone-800 dark:text-stone-200"
                >
                  Tiêu đề Hook mở đầu
                </label>
                <div className="flex items-center gap-1.5 shrink-0">
                  <label className="inline-flex items-center gap-1 text-[11px] text-stone-600 dark:text-stone-300 cursor-pointer">
                    <input
                      type="checkbox"
                      aria-label="Hiện tiêu đề trên video"
                      checked={hookEnabled}
                      onChange={(e) => onToggleHookEnabled(e.target.checked)}
                      className="w-3.5 h-3.5 cursor-pointer"
                    />
                    <span>Hiện</span>
                  </label>
                  <button
                    type="button"
                    data-testid="generate-3-hooks-btn"
                    onClick={onGenerateHookAngles}
                    title="Sinh 3 góc tiêu đề Hook khác nhau (Tò mò / Nỗi đau / Trực diện)"
                    aria-label="Gợi ý 3 góc tiêu đề Hook"
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold bg-orange-100 dark:bg-orange-400/15 hover:bg-orange-200/80 dark:hover:bg-orange-400/25 text-orange-800 dark:text-orange-200 border border-orange-300 dark:border-orange-400/35 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>3 Hook</span>
                  </button>
                  <button
                    type="button"
                    onClick={onSuggestTitleOnly}
                    aria-label="Đổi tiêu đề khác theo chủ đề"
                    className="px-2 py-1 text-[11px] font-medium text-stone-600 dark:text-stone-300 hover:text-orange-700 dark:hover:text-orange-200 bg-stone-100 dark:bg-white/[0.06] hover:bg-orange-50 dark:hover:bg-white/[0.12] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Đổi title
                  </button>
                </div>
              </div>

              <input
                id="script-title-input"
                type="text"
                value={hookText}
                onChange={(e) => onHookTextChange(e.target.value)}
                placeholder="Tiêu đề mở đầu video (tự tạo khi bấm Gợi ý Kịch bản)..."
                className="w-full rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] px-3 py-2 text-xs font-semibold text-stone-900 dark:text-orange-200 placeholder:text-stone-400 dark:placeholder:text-stone-500 placeholder:font-normal focus:outline-none focus:border-orange-400"
              />

              {/* Inline 3 Viral Hook Variations Selector */}
              {hookAngles && hookAngles.length > 0 && (
                <div
                  data-testid="hook-variations-panel"
                  className="rounded-xl bg-[#FAF6F2] dark:bg-[#10131A] border border-orange-300 dark:border-orange-400/35 p-2.5 flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-orange-800 dark:text-orange-300">
                      Chọn 1 trong 3 góc Hook giữ chân:
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={onGenerateHookAngles}
                        className="text-orange-700 dark:text-orange-300 hover:underline cursor-pointer"
                      >
                        Đổi 3 góc khác
                      </button>
                      <button
                        type="button"
                        onClick={onCloseHookAngles}
                        className="text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 cursor-pointer"
                      >
                        Thu gọn
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {hookAngles.map((opt) => (
                      <button
                        key={opt.angle}
                        type="button"
                        data-testid={`hook-angle-${opt.angle}`}
                        onClick={() => onSelectHookAngle(opt.hookText)}
                        className="text-left rounded-lg px-2.5 py-2 bg-white dark:bg-[#171B24] hover:bg-orange-50 dark:hover:bg-orange-400/15 border border-stone-200 dark:border-white/[0.08] hover:border-orange-400 dark:hover:border-orange-400/50 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold tracking-wide text-orange-700 dark:text-orange-300 shrink-0 whitespace-nowrap">
                            {opt.angleLabel}
                          </span>
                          <span className="text-[10px] text-stone-500 dark:text-stone-400 truncate">
                            {opt.description}
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-stone-900 dark:text-stone-100 mt-0.5 leading-snug">
                          {opt.hookText}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Block 3: Main Script Textarea & Organized Toolbars */}
            <section className="flex flex-col gap-2">
              <textarea
                ref={scriptRef}
                id="script-textarea"
                value={scriptText}
                onChange={(e) => onScriptChange(e.target.value)}
                rows={6}
                placeholder="Mỗi dòng là một cảnh. Dán kịch bản vào đây hoặc bấm Gợi ý Kịch bản Free..."
                className="w-full rounded-xl bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] px-3 py-2.5 text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:border-orange-400 resize-y leading-relaxed"
              />

              {duplicateMatch && (
                <div
                  data-testid="duplicate-tracker-alert"
                  role="status"
                  className="rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-500/45 px-3 py-2 flex items-start justify-between gap-2"
                >
                  <div className="flex items-start gap-2 min-w-0">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <div className="min-w-0 text-[11px] leading-snug">
                      <div className="font-semibold text-amber-900 dark:text-amber-200">
                        Cảnh báo trùng Sổ nội dung: {duplicateMatch.reasonLabel}
                      </div>
                      <div className="text-amber-800/80 dark:text-amber-300/80 truncate mt-0.5">
                        {formatTrackerStatusLabel(duplicateMatch.matchedEntry.status)} ·{' '}
                        {duplicateMatch.matchedEntry.channelName}
                        {duplicateMatch.matchedEntry.hookText
                          ? ` · "${duplicateMatch.matchedEntry.hookText}"`
                          : ''}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={onSuggestTitleOnly}
                      className="px-2 py-0.5 text-[10px] font-semibold rounded bg-amber-200/70 dark:bg-amber-500/20 hover:bg-amber-300/70 text-amber-950 dark:text-amber-200 cursor-pointer whitespace-nowrap"
                    >
                      Đổi Hook
                    </button>
                    {onOpenTracker && (
                      <button
                        type="button"
                        onClick={onOpenTracker}
                        className="px-2 py-0.5 text-[10px] font-semibold rounded bg-white dark:bg-white/[0.08] border border-amber-300 dark:border-white/10 text-stone-800 dark:text-stone-200 cursor-pointer whitespace-nowrap"
                      >
                        Xem Sổ
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Organized Row 1: Inline Formatting Tags + Live Quality Badges */}
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex flex-wrap items-center gap-1">
                  {(suggestLanguage === 'en'
                    ? [
                        { label: '+ *Keyword*', tag: ' *keyword* ' },
                        ...(!isPhotoMode
                          ? [{ label: '+ [pause 0.8s]', tag: ' [pause 0.8s] ' }]
                          : []),
                        { label: '+ | Bilingual', tag: ' | English line ' },
                      ]
                    : [
                        { label: '+ *Từ khóa*', tag: ' *từ khóa* ' },
                        ...(!isPhotoMode
                          ? [{ label: '+ [ngừng 0.8s]', tag: ' [ngừng 0.8s] ' }]
                          : []),
                        { label: '+ | Song ngữ', tag: ' | English line ' },
                      ]
                  ).map((btn) => (
                    <button
                      key={btn.label}
                      type="button"
                      onClick={() => insertScriptTag(btn.tag)}
                      className="px-2 py-1 text-[11px] font-medium bg-stone-100 dark:bg-white/[0.05] hover:bg-orange-100 dark:hover:bg-orange-400/15 text-stone-700 dark:text-stone-300 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    data-testid="engagement-score-btn"
                    aria-expanded={showScorePanel}
                    onClick={() => setShowScorePanel((v) => !v)}
                    title="Chấm điểm độ cuốn kịch bản (Hook, nhịp câu, nhấn từ khóa, khoảng thở & câu chốt)"
                    className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                      engagementReport.totalScore >= 80
                        ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-500/35 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-500/25'
                        : engagementReport.totalScore >= 65
                        ? 'bg-orange-50 dark:bg-orange-400/15 border-orange-300 dark:border-orange-400/35 text-orange-800 dark:text-orange-200 hover:bg-orange-100 dark:hover:bg-orange-400/25'
                        : 'bg-rose-50 dark:bg-rose-500/15 border-rose-300 dark:border-rose-500/35 text-rose-800 dark:text-rose-200 hover:bg-rose-100 dark:hover:bg-rose-500/25'
                    }`}
                  >
                    <TrendingUp className="w-3 h-3" />
                    <span>Điểm cuốn: {engagementReport.totalScore}/100</span>
                  </button>

                  <button
                    type="button"
                    aria-expanded={showPolicyPanel}
                    onClick={() => onTogglePolicyPanel(!showPolicyPanel)}
                    title="Quét nhanh từ nhạy cảm dễ bị bóp tương tác trên TikTok & Facebook Reels"
                    className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                      !policyReport.isClean
                        ? 'bg-rose-50 dark:bg-rose-500/15 border-rose-300 dark:border-rose-500/40 text-rose-800 dark:text-rose-200 font-semibold'
                        : showPolicyPanel
                        ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-500/35 text-emerald-800 dark:text-emerald-300 font-semibold'
                        : 'bg-stone-50 dark:bg-white/[0.04] border-stone-200 dark:border-white/[0.08] text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-white/[0.08]'
                    }`}
                  >
                    {policyReport.isClean ? (
                      <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <ShieldAlert className="w-3 h-3 text-rose-600 dark:text-rose-400" />
                    )}
                    <span>
                      {policyReport.isClean
                        ? 'Policy: An toàn'
                        : `Policy: ${policyReport.issues.length}`}
                    </span>
                  </button>
                </div>
              </div>

              {/* Organized Row 2: Content Utilities */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-stone-200/70 dark:border-white/[0.06] text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    aria-expanded={showQuoteBank}
                    onClick={() =>
                      setShowQuoteBank((v) => {
                        const next = !v;
                        if (next && suggestLanguage === 'en') {
                          setQuoteTopic('english-global');
                          setHookBankLang('en');
                        }
                        return next;
                      })
                    }
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      showQuoteBank
                        ? 'bg-orange-100 dark:bg-orange-400/20 text-orange-800 dark:text-orange-200 font-semibold'
                        : 'text-orange-700 dark:text-orange-300 hover:bg-orange-50 dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    <BookOpen className="w-3 h-3" />
                    <span>Kho câu mẫu</span>
                  </button>

                  <button
                    type="button"
                    disabled={!cleanScriptForCopy}
                    onClick={handleCopyCleanScript}
                    title="Copy toàn bộ kịch bản sạch (tự động bỏ hết dấu * *)"
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-stone-100 dark:bg-white/[0.05] hover:bg-stone-200/80 dark:hover:bg-white/[0.1] text-stone-700 dark:text-stone-200 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    {copiedCleanScript ? (
                      <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3 text-orange-600 dark:text-orange-300" />
                    )}
                    <span>{copiedCleanScript ? 'Đã copy' : 'Copy'}</span>
                  </button>

                  {onSaveCurrentToTracker && (
                    <button
                      type="button"
                      data-testid="save-to-tracker-btn"
                      title="Lưu tiêu đề & kịch bản hiện tại vào Sổ Theo Dõi để tránh làm trùng ý tưởng"
                      onClick={onSaveCurrentToTracker}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-orange-50 dark:bg-orange-400/12 hover:bg-orange-100 dark:hover:bg-orange-400/25 border border-orange-200 dark:border-orange-400/30 text-orange-800 dark:text-orange-200 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <BookmarkCheck className="w-3 h-3" />
                      <span>Lưu Sổ</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 text-[11px]">
                  {(onExportProjectJson || onImportProjectJson) && (
                    <>
                      {onExportProjectJson && (
                        <button
                          type="button"
                          data-testid="export-project-json-btn"
                          title="Lưu toàn bộ dự án thành file .JSON"
                          onClick={onExportProjectJson}
                          className="inline-flex items-center gap-1 text-stone-600 dark:text-stone-300 hover:text-orange-700 dark:hover:text-orange-300 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Download className="w-3 h-3" />
                          <span>Lưu JSON</span>
                        </button>
                      )}
                      {onImportProjectJson && (
                        <>
                          <input
                            ref={projectJsonInputRef}
                            type="file"
                            accept=".json,application/json"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) onImportProjectJson(file);
                              e.currentTarget.value = '';
                            }}
                          />
                          <button
                            type="button"
                            data-testid="import-project-json-btn"
                            title="Khôi phục toàn bộ dự án từ file .JSON"
                            onClick={() => projectJsonInputRef.current?.click()}
                            className="inline-flex items-center gap-1 text-stone-600 dark:text-stone-300 hover:text-orange-700 dark:hover:text-orange-300 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Upload className="w-3 h-3" />
                            <span>Mở</span>
                          </button>
                        </>
                      )}
                      <span aria-hidden="true" className="text-stone-300 dark:text-stone-700">·</span>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={onResetDemoScript}
                    className="text-stone-500 dark:text-stone-400 hover:text-orange-600 dark:hover:text-orange-300 transition-colors cursor-pointer"
                  >
                    Mẫu
                  </button>
                  <button
                    type="button"
                    onClick={() => onScriptChange('')}
                    className="text-stone-500 dark:text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                  >
                    Xóa
                  </button>
                </div>
              </div>

              {/* Feature #4: Expandable Hook & Retention Engagement Score Panel */}
              {showScorePanel && (
                <div
                  data-testid="engagement-score-panel"
                  className="rounded-xl bg-[#FAF6F2] dark:bg-[#10131A] border border-stone-200 dark:border-white/[0.1] p-3 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-bold tabular-nums ${
                          engagementReport.totalScore >= 80
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : engagementReport.totalScore >= 65
                            ? 'text-orange-700 dark:text-orange-300'
                            : 'text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {engagementReport.totalScore}/100 · Hạng {engagementReport.grade}
                      </span>
                      <span aria-hidden="true" className="text-stone-300 dark:text-stone-600">·</span>
                      <span className="text-[11px] font-medium text-stone-700 dark:text-stone-200">
                        Đánh giá độ cuốn
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowScorePanel(false)}
                      className="text-[11px] text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 cursor-pointer"
                    >
                      Thu gọn
                    </button>
                  </div>

                  <p className="text-[11px] text-stone-600 dark:text-stone-300 leading-snug">
                    {engagementReport.verdict}
                  </p>

                  <div className="flex flex-col gap-1.5">
                    {engagementReport.criteria.map((c) => {
                      const pct = Math.round((c.score / c.maxScore) * 100);
                      return (
                        <div key={c.key} className="flex flex-col gap-0.5">
                          <div className="flex items-center justify-between text-[11px] tabular-nums">
                            <span className="font-medium text-stone-700 dark:text-stone-200">
                              {c.label}
                            </span>
                            <span
                              className={`font-mono font-semibold ${
                                c.status === 'good'
                                  ? 'text-emerald-700 dark:text-emerald-300'
                                  : c.status === 'warn'
                                  ? 'text-orange-700 dark:text-orange-300'
                                  : 'text-rose-700 dark:text-rose-300'
                              }`}
                            >
                              {c.score}/{c.maxScore}
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-stone-200 dark:bg-white/[0.08] overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                c.status === 'good'
                                  ? 'bg-emerald-500 dark:bg-emerald-400'
                                  : c.status === 'warn'
                                  ? 'bg-orange-400'
                                  : 'bg-rose-500 dark:bg-rose-400'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-[10px] text-stone-500 dark:text-stone-400 leading-snug">
                            {c.tip}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1.5 border-t border-stone-200 dark:border-white/[0.07]">
                    {engagementReport.canAutoPolish && (
                      <button
                        type="button"
                        data-testid="auto-polish-script-btn"
                        onClick={onAutoPolishScript}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-[#FB923C] hover:bg-[#FDBA74] text-stone-950 rounded-md transition-colors cursor-pointer"
                      >
                        <Wand2 className="w-3 h-3" />
                        <span>Tối ưu *từ khóa* &amp; nhịp ngừng</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onGenerateHookAngles}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-white dark:bg-white/[0.06] hover:bg-orange-50 dark:hover:bg-orange-400/15 text-orange-800 dark:text-orange-200 border border-stone-200 dark:border-white/[0.1] rounded-md transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Tạo 3 góc Hook</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TikTok & Reels Policy Check Panel */}
              {showPolicyPanel && (
                <div
                  data-testid="policy-check-panel"
                  className={`rounded-xl border p-3 flex flex-col gap-2 ${
                    policyReport.isClean
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-500/30'
                      : 'bg-rose-50/70 dark:bg-rose-950/20 border-rose-300 dark:border-rose-500/35'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold">
                      {policyReport.isClean ? (
                        <>
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span className="text-emerald-800 dark:text-emerald-300">
                            Kiểm tra từ nhạy cảm: Đạt chuẩn
                          </span>
                        </>
                      ) : (
                        <>
                          <ShieldAlert className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                          <span className="text-rose-800 dark:text-rose-200">
                            Phát hiện {policyReport.issues.length} cụm từ dễ bóp tương tác
                          </span>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {policyReport.issues.length > 1 && (
                        <button
                          type="button"
                          onClick={onApplyAllPolicyIssues}
                          className="px-2 py-0.5 text-[11px] font-semibold bg-[#FB923C] hover:bg-[#FDBA74] text-stone-950 rounded transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Sửa tất cả
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onTogglePolicyPanel(false)}
                        className="text-[11px] text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 cursor-pointer"
                      >
                        Thu gọn
                      </button>
                    </div>
                  </div>

                  {policyReport.isClean ? (
                    <p className="text-[11px] text-emerald-800/85 dark:text-emerald-200/85 leading-relaxed">
                      Không phát hiện từ khóa nhạy cảm, cam kết quá mức hay kêu gọi tương tác ảo trong tiêu đề và kịch bản.
                    </p>
                  ) : (
                    <div className="max-h-48 overflow-y-auto flex flex-col divide-y divide-stone-200 dark:divide-white/[0.07]">
                      {policyReport.issues.map((issue) => (
                        <div key={issue.id} className="py-2 flex flex-col gap-1">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5 text-[11px] min-w-0">
                              <span className="font-semibold text-stone-800 dark:text-stone-200">
                                {issue.locationLabel}:
                              </span>
                              <span className="font-mono text-rose-700 dark:text-rose-300 bg-rose-100 dark:bg-rose-950/60 px-1.5 py-0.5 rounded">
                                "{issue.matchedText}"
                              </span>
                              <span
                                className={`text-[10px] font-medium ${
                                  issue.severity === 'high'
                                    ? 'text-rose-700 dark:text-rose-400'
                                    : 'text-orange-700 dark:text-orange-300'
                                }`}
                              >
                                · {issue.categoryLabel}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => onApplyPolicyIssue(issue)}
                              className="px-2 py-0.5 text-[11px] font-semibold bg-emerald-100 dark:bg-emerald-500/20 hover:bg-emerald-200 dark:hover:bg-emerald-500/35 text-emerald-800 dark:text-emerald-300 rounded transition-colors cursor-pointer whitespace-nowrap shrink-0"
                            >
                              Thay an toàn
                            </button>
                          </div>
                          <p className="text-[11px] text-stone-600 dark:text-stone-400 leading-snug">
                            {issue.reason} Gợi ý:{' '}
                            <span className="text-emerald-700 dark:text-emerald-300 font-medium">
                              "{issue.suggestion}"
                            </span>
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Toggleable Offline Quote & Hook Library */}
              {showQuoteBank && (
                <div
                  data-testid="offline-quote-bank"
                  className="rounded-xl bg-[#FAF6F2] dark:bg-[#10131A] border border-orange-300 dark:border-orange-400/30 p-3 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex bg-white dark:bg-[#171B24] p-0.5 rounded-lg border border-stone-200 dark:border-white/[0.08]">
                      <button
                        type="button"
                        onClick={() => setQuoteBankTab('scripts')}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                          quoteBankTab === 'scripts'
                            ? 'bg-[#FB923C] text-stone-950 font-semibold'
                            : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                        }`}
                      >
                        Kịch bản hay
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuoteBankTab('hooks')}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                          quoteBankTab === 'hooks'
                            ? 'bg-[#FB923C] text-stone-950 font-semibold'
                            : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                        }`}
                      >
                        Hook mở đầu
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowQuoteBank(false)}
                      className="text-[11px] text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 cursor-pointer"
                    >
                      Thu gọn
                    </button>
                  </div>

                  {quoteBankTab === 'scripts' ? (
                    <>
                      <div className="flex flex-wrap gap-1">
                        {QUOTE_TOPIC_LABELS.map((tp) => (
                          <button
                            key={tp.key}
                            type="button"
                            onClick={() => setQuoteTopic(tp.key)}
                            className={`px-2 py-0.5 rounded-md text-[11px] transition-colors cursor-pointer ${
                              quoteTopic === tp.key
                                ? 'bg-orange-100 dark:bg-orange-400/20 text-orange-800 dark:text-orange-200 font-semibold'
                                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 bg-white dark:bg-white/[0.03]'
                            }`}
                          >
                            {tp.label}
                          </button>
                        ))}
                      </div>
                      <div className="max-h-44 overflow-y-auto flex flex-col divide-y divide-stone-200/70 dark:divide-white/[0.06]">
                        {filteredQuotes.map((tpl) => (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => {
                              onApplyOfflineQuote(tpl);
                              setShowQuoteBank(false);
                            }}
                            className="py-2 text-left hover:bg-white dark:hover:bg-white/[0.04] px-2 rounded-lg transition-colors cursor-pointer"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-orange-700 dark:text-orange-300">
                                {tpl.title}
                              </span>
                              <span className="text-[10px] text-stone-500 dark:text-stone-400">
                                {tpl.author}
                              </span>
                            </div>
                            <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate mt-0.5">
                              {tpl.lines[0].replace(/\*/g, '')}
                            </p>
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setHookBankLang('vi')}
                          className={`px-2 py-0.5 rounded-md text-[11px] transition-colors cursor-pointer ${
                            hookBankLang === 'vi'
                              ? 'bg-orange-100 dark:bg-orange-400/20 text-orange-800 dark:text-orange-200 font-semibold'
                              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 bg-white dark:bg-white/[0.03]'
                          }`}
                        >
                          Tiếng Việt
                        </button>
                        <button
                          type="button"
                          onClick={() => setHookBankLang('en')}
                          className={`px-2 py-0.5 rounded-md text-[11px] transition-colors cursor-pointer ${
                            hookBankLang === 'en'
                              ? 'bg-orange-100 dark:bg-orange-400/20 text-orange-800 dark:text-orange-200 font-semibold'
                              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 bg-white dark:bg-white/[0.03]'
                          }`}
                        >
                          English US/UK
                        </button>
                      </div>
                      <div className="max-h-44 overflow-y-auto flex flex-col divide-y divide-stone-200/70 dark:divide-white/[0.06]">
                        {(hookBankLang === 'en'
                          ? OFFLINE_ENGLISH_HOOK_BANK
                          : OFFLINE_HOOK_BANK
                        ).map((hk) => (
                          <button
                            key={hk}
                            type="button"
                            onClick={() => {
                              onApplyOfflineHook(hk);
                              setShowQuoteBank(false);
                            }}
                            className="py-1.5 px-2 text-left text-xs text-stone-700 dark:text-stone-200 hover:text-orange-700 dark:hover:text-orange-300 hover:bg-white dark:hover:bg-white/[0.04] rounded-lg transition-colors cursor-pointer"
                          >
                            {hk}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {aiScriptError && (
                <p
                  role="alert"
                  data-testid="ai-script-error"
                  className="text-xs text-rose-800 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-500/30 rounded-lg px-3 py-2 leading-snug"
                >
                  {aiScriptError}
                </p>
              )}

              {aiScriptSources.length > 0 && (
                <div
                  data-testid="ai-script-sources"
                  className="flex flex-wrap items-center gap-2 text-[11px] text-stone-500 dark:text-stone-400"
                >
                  <span className="text-orange-700 dark:text-orange-300 font-medium">Nguồn:</span>
                  {aiScriptSources.map((src) => (
                    <a
                      key={src.url}
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-stone-300 dark:decoration-stone-600 hover:text-orange-700 dark:hover:text-orange-300 truncate max-w-[160px]"
                      title={src.title}
                    >
                      {src.title}
                    </a>
                  ))}
                </div>
              )}
            </section>

            {/* Quick Step Transition Bar */}
            <button
              type="button"
              data-testid="jump-to-scenes-tab-btn"
              onClick={() => onTabChange('scenes')}
              className="flex items-center justify-between gap-3 rounded-xl bg-[#FAF6F2] dark:bg-[#10131A] hover:bg-orange-50/90 dark:hover:bg-orange-400/10 border border-stone-200 dark:border-white/[0.08] hover:border-orange-300 dark:hover:border-orange-400/40 px-3.5 py-2.5 text-left transition-colors cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-stone-900 dark:text-stone-100">
                  {isPhotoMode
                    ? 'Bước tiếp theo: Xem & Đổi nền ảnh bài đăng'
                    : `Bước tiếp theo: Quản lý ${scenes.length} cảnh quay`}
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400 truncate mt-0.5 tabular-nums">
                  {isPhotoMode
                    ? scenes.length > 0
                      ? `Gộp cả ${
                          scenes[0]?.text
                            ? scenes[0].text.split('\n').filter((l) => l.trim()).length
                            : 0
                        } câu vào 1 ảnh · Đăng FB & YouTube Cộng đồng`
                      : 'Nhập kịch bản ở trên để hệ thống ghép vào 1 ảnh'
                    : scenes.length > 0
                    ? `Tổng ${formatTimeDisplay(scenes[scenes.length - 1].endTime)} · Viết lại từng dòng, tách câu & đổi ảnh nền`
                    : 'Nhập kịch bản ở trên để hệ thống tự chia cảnh'}
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-orange-600 dark:text-orange-300 shrink-0" />
            </button>
          </div>
        )}

        {/* STEP 2: DANH SÁCH CẢNH / THẺ ẢNH CHUYÊN BIỆT */}
        {activeTab === 'scenes' && (
          <section className="flex flex-col gap-3 min-h-0 flex-1">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-stone-200/80 dark:border-white/[0.07]">
              <div>
                <h2 className="text-sm font-bold text-stone-900 dark:text-stone-100">
                  {isPhotoMode
                    ? 'Ảnh bài đăng (Gộp cả bài)'
                    : `Danh sách cảnh (${scenes.length})`}
                </h2>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                  {isPhotoMode
                    ? 'Mọi câu kịch bản đều được ghép gọn vào 1 bức ảnh duy nhất'
                    : 'Bấm vào cảnh để nhảy tới vị trí xem trước hoặc viết lại từng câu'}
                </p>
              </div>
              {isPhotoMode ? (
                <span className="text-[11px] font-semibold text-orange-700 dark:text-orange-300 bg-orange-50 dark:bg-orange-400/15 border border-orange-200 dark:border-orange-400/35 px-2 py-1 rounded-md shrink-0 whitespace-nowrap">
                  Gộp 1 ảnh
                </span>
              ) : (
                <div className="flex items-center gap-2.5 shrink-0">
                  <label className="inline-flex items-center gap-1.5 text-[11px] text-stone-600 dark:text-stone-300 cursor-pointer whitespace-nowrap">
                    <input
                      type="checkbox"
                      aria-label="Bật kiểm tra tốc độ đọc"
                      checked={readingPaceCheckEnabled}
                      onChange={(e) => onToggleReadingPaceCheck(e.target.checked)}
                      className="w-3.5 h-3.5 cursor-pointer"
                    />
                    <Gauge className="w-3.5 h-3.5 text-orange-600 dark:text-orange-300" />
                    <span>Kiểm tra đọc</span>
                  </label>
                  <span className="text-xs font-mono font-semibold text-orange-700 dark:text-orange-300 tabular-nums">
                    {scenes.length > 0 ? formatTimeDisplay(scenes[scenes.length - 1].endTime) : '00:00.0'}
                  </span>
                </div>
              )}
            </div>

            {readingPaceSummary && scenes.length > 0 && (
              <div
                data-testid="reading-pace-summary"
                className={`rounded-lg px-3 py-2 text-[11px] flex items-center justify-between gap-2 border ${
                  readingPaceSummary.tooFastCount > 0
                    ? 'bg-rose-50 dark:bg-rose-950/35 border-rose-300 dark:border-rose-500/35 text-rose-800 dark:text-rose-200'
                    : readingPaceSummary.briskCount > 0
                    ? 'bg-orange-50 dark:bg-orange-950/35 border-orange-300 dark:border-orange-500/35 text-orange-800 dark:text-orange-200'
                    : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-200'
                }`}
              >
                <span>
                  {readingPaceSummary.isEnglish
                    ? readingPaceSummary.tooFastCount > 0
                      ? `Có ${readingPaceSummary.tooFastCount} câu EN quá nhanh (${readingPaceSummary.averageWpm} WPM · nên giữ 130–160 WPM)`
                      : readingPaceSummary.briskCount > 0
                      ? `${readingPaceSummary.briskCount} câu EN nhịp khá nhanh (${readingPaceSummary.averageWpm} WPM)`
                      : `Nhịp đọc US/UK chuẩn (${readingPaceSummary.averageWpm} WPM · 130–160 WPM)`
                    : readingPaceSummary.tooFastCount > 0
                    ? `Có ${readingPaceSummary.tooFastCount} câu quá dài/nhanh (${readingPaceSummary.averageWps} chữ/s)`
                    : readingPaceSummary.briskCount > 0
                    ? `${readingPaceSummary.briskCount} câu nhịp hơi nhanh (${readingPaceSummary.averageWps} chữ/s)`
                    : `Tốc độ đọc vừa chuẩn (${readingPaceSummary.averageWps} chữ/s)`}
                </span>
              </div>
            )}

            {scenes.length === 0 ? (
              <div className="rounded-xl border border-dashed border-stone-300 dark:border-white/[0.1] bg-[#FAF6F2] dark:bg-[#10131A] p-6 text-center flex flex-col items-center gap-2">
                <p className="text-xs font-medium text-stone-700 dark:text-stone-300">
                  Chưa có cảnh nào được tạo
                </p>
                <p className="text-[11px] text-stone-500 dark:text-stone-400">
                  Hãy quay lại tab 1. Kịch bản để nhập lời thoại hoặc tạo mẫu nhanh.
                </p>
                <button
                  type="button"
                  onClick={() => onTabChange('script')}
                  className="mt-1 px-3 py-1.5 text-xs font-semibold bg-[#FB923C] hover:bg-[#FDBA74] text-stone-950 rounded-lg cursor-pointer"
                >
                  Về 1. Kịch bản
                </button>
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-stone-200/80 dark:divide-white/[0.06]">
                {scenes.map((sc) => {
                  const isActive = sc.index === activeSceneIndex;
                  const paceInfo = readingPaceSummary?.items[sc.index];
                  return (
                    <div
                      key={sc.index}
                      className={`flex flex-col gap-2 py-3 px-2.5 -mx-2 rounded-xl transition-colors ${
                        isActive
                          ? 'bg-orange-50/90 dark:bg-orange-400/[0.11]'
                          : 'hover:bg-stone-50 dark:hover:bg-white/[0.03]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onJumpToScene(isPhotoMode ? sc.index : sc.startTime)}
                        aria-label={`Xem trước ${isPhotoMode ? 'Thẻ' : 'Cảnh'} ${sc.index + 1}`}
                        className="flex items-start gap-3 min-w-0 w-full text-left cursor-pointer"
                      >
                        {sc.media.kind === 'video' && !sc.media.thumbUrl ? (
                          <div className="w-10 h-14 rounded-lg bg-stone-200 dark:bg-stone-800 flex items-center justify-center shrink-0">
                            <Film className="w-4 h-4 text-orange-600 dark:text-orange-300" />
                          </div>
                        ) : (
                          <img
                            src={sc.media.kind === 'video' ? sc.media.thumbUrl : sc.media.url}
                            alt={`${isPhotoMode ? 'Thẻ' : 'Cảnh'} ${sc.index + 1}`}
                            referrerPolicy="no-referrer"
                            className="w-10 h-14 rounded-lg object-cover shrink-0 bg-stone-200 dark:bg-stone-800"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 text-[11px] text-stone-500 dark:text-stone-400 tabular-nums">
                            <span
                              className={`whitespace-nowrap ${
                                isActive
                                  ? 'text-orange-700 dark:text-orange-300 font-bold'
                                  : 'font-semibold text-stone-800 dark:text-stone-200'
                              }`}
                            >
                              {isPhotoMode ? 'Ảnh bài đăng' : `Cảnh ${sc.index + 1}`}
                            </span>
                            {!isPhotoMode && sc.sourceIndex !== undefined && sc.sourceIndex !== sc.index && (
                              <span className="font-mono text-sky-700 dark:text-sky-300 whitespace-nowrap">
                                (Gốc #{sc.sourceIndex + 1})
                              </span>
                            )}
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-0.5 whitespace-nowrap">
                              {sc.media.kind === 'video' ? (
                                <Film className="w-3 h-3 text-orange-600 dark:text-orange-300" />
                              ) : (
                                <ImageIcon className="w-3 h-3 text-stone-400 dark:text-stone-500" />
                              )}
                              <span>{sc.media.kind === 'video' ? 'Video' : 'Ảnh'}</span>
                            </span>
                            {!isPhotoMode && paceInfo && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span
                                  className={`font-mono whitespace-nowrap ${
                                    paceInfo.level === 'too-fast'
                                      ? 'text-rose-600 dark:text-rose-400 font-semibold'
                                      : paceInfo.level === 'brisk'
                                      ? 'text-orange-600 dark:text-orange-300'
                                      : 'text-emerald-600 dark:text-emerald-400'
                                  }`}
                                >
                                  {readingPaceSummary?.isEnglish
                                    ? `${paceInfo.wordsPerMin}wpm`
                                    : `${paceInfo.wordsPerSec.toFixed(1)}c/s`}
                                </span>
                              </>
                            )}
                            <span className="ml-auto font-mono whitespace-nowrap">
                              {isPhotoMode
                                ? '1 ảnh duy nhất'
                                : `${sc.startTime.toFixed(1)}s–${sc.endTime.toFixed(1)}s`}
                            </span>
                          </div>
                          <p
                            className={`text-xs text-stone-800 dark:text-stone-100 mt-1 leading-relaxed whitespace-pre-line ${
                              isPhotoMode ? 'line-clamp-8' : 'line-clamp-2'
                            }`}
                          >
                            {sc.text || '(Không có chữ)'}
                          </p>
                          {bilingualEnabled && sc.englishText && (
                            <p className="text-[11px] text-stone-500 dark:text-stone-400 italic truncate mt-0.5">
                              EN: {sc.englishText}
                            </p>
                          )}
                        </div>
                      </button>

                      <div className="flex items-center justify-end gap-1.5 pl-13">
                        {!isPhotoMode && paceInfo && paceInfo.level !== 'comfortable' && (
                          <button
                            type="button"
                            title="Tách câu dài thành 2 cảnh dễ đọc hơn"
                            aria-label={`Tách cảnh ${sc.index + 1}`}
                            onClick={() => onSplitSceneLine(sc.sourceIndex ?? sc.index)}
                            className="px-2 py-1 text-[11px] font-semibold bg-rose-100 dark:bg-rose-500/20 hover:bg-rose-200 dark:hover:bg-rose-500/35 text-rose-800 dark:text-rose-200 rounded-md cursor-pointer inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                          >
                            <Scissors className="w-3 h-3" />
                            <span>Tách</span>
                          </button>
                        )}
                        {(!isPhotoMode || photoComposeMode !== 'combined') && (
                          <button
                            type="button"
                            data-testid={`rewrite-scene-${sc.index}`}
                            title="Viết lại câu thoại cảnh này (giữ nguyên các cảnh khác)"
                            aria-label={`Viết lại cảnh ${sc.index + 1}`}
                            onClick={() => onRewriteSceneLine(sc.sourceIndex ?? sc.index)}
                            className="px-2 py-1 text-[11px] font-medium bg-orange-100 dark:bg-orange-400/15 hover:bg-orange-200/80 dark:hover:bg-orange-400/25 text-orange-800 dark:text-orange-200 rounded-md cursor-pointer whitespace-nowrap inline-flex items-center gap-1 transition-colors"
                          >
                            <Wand2 className="w-3 h-3" />
                            <span>Viết lại</span>
                          </button>
                        )}
                        <button
                          type="button"
                          title={isPhotoMode ? 'Xem trước thẻ ảnh này' : 'Xem trước cảnh này'}
                          aria-label={`Xem ${isPhotoMode ? 'thẻ' : 'cảnh'} ${sc.index + 1}`}
                          onClick={() => onJumpToScene(isPhotoMode ? sc.index : sc.startTime)}
                          className="p-1.5 hover:bg-stone-200/70 dark:hover:bg-white/[0.08] text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 rounded-md cursor-pointer transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title={isPhotoMode ? 'Đổi ảnh nền cho thẻ này' : 'Đổi ảnh/video riêng cho cảnh này'}
                          aria-label={`Đổi media cho ${isPhotoMode ? 'thẻ' : 'cảnh'} ${sc.index + 1}`}
                          onClick={() => {
                            overrideTargetIdxRef.current = sc.sourceIndex ?? sc.index;
                            sceneOverrideInputRef.current?.click();
                          }}
                          className="px-2 py-1 text-[11px] font-medium bg-stone-100 dark:bg-white/[0.06] hover:bg-stone-200 dark:hover:bg-white/[0.12] text-stone-700 dark:text-stone-200 rounded-md cursor-pointer whitespace-nowrap inline-flex items-center gap-1 transition-colors"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Đổi nền</span>
                        </button>
                        {!isPhotoMode && (
                          <button
                            type="button"
                            title="Nghe thử câu này"
                            aria-label={`Nghe thử cảnh ${sc.index + 1}`}
                            onClick={() =>
                              voiceMode === 'piper-onnx' && activePiperModel
                                ? onTestPiperVoice(sc.rawText)
                                : onTestTts(sc.text, sc.rawText)
                            }
                            className="p-1.5 hover:bg-orange-100 dark:hover:bg-white/[0.08] text-orange-600 dark:text-orange-300 rounded-md cursor-pointer transition-colors"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* STEP 3: GIỌNG ĐỌC & NHẠC NỀN */}
        {activeTab === 'audio' && (
          <div className="flex flex-col gap-5">
            <section id="section-voice" className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-stone-900 dark:text-stone-100">
                    Giọng đọc video
                  </h2>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                    Chọn AI .ONNX, đọc nháp trình duyệt hoặc tải file thu âm
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onToggleRecordVoice}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    isRecordingVoice
                      ? 'bg-rose-600 text-white'
                      : 'bg-stone-100 dark:bg-white/[0.07] text-stone-800 dark:text-stone-200 hover:bg-orange-100 dark:hover:bg-white/[0.12]'
                  }`}
                >
                  {isRecordingVoice ? (
                    <>
                      <Square className="w-3 h-3 fill-current" />
                      <span>Dừng thu</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5 text-orange-600 dark:text-orange-300" />
                      <span>Thu âm</span>
                    </>
                  )}
                </button>
              </div>

              <div
                role="tablist"
                aria-label="Nguồn giọng đọc"
                className="grid grid-cols-2 gap-1 p-1 bg-[#FAF6F2] dark:bg-[#10131A] rounded-xl border border-stone-200 dark:border-white/[0.08]"
              >
                {[
                  { id: 'piper-onnx' as const, label: 'Model .ONNX' },
                  { id: 'builtin-tts' as const, label: 'TTS tích hợp' },
                  { id: 'single-audio' as const, label: '1 File giọng' },
                  { id: 'multi-audio' as const, label: 'Bộ file rời' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    role="tab"
                    aria-selected={voiceMode === opt.id}
                    onClick={() => onVoiceModeChange(opt.id)}
                    className={`px-2 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      voiceMode === opt.id
                        ? 'bg-[#FB923C] text-stone-950 font-semibold'
                        : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {voiceMode === 'piper-onnx' && (
                <div className="flex flex-col gap-3 pt-1">
                  <input
                    ref={piperFileInputRef}
                    type="file"
                    accept=".onnx,.json,.onnx.json,application/json,application/octet-stream"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) onUploadPiperFiles(e.target.files);
                      e.target.value = '';
                    }}
                  />
                  <input
                    ref={piperFolderInputRef}
                    type="file"
                    multiple
                    // @ts-expect-error webkitdirectory supported in Chromium/Firefox/Safari
                    webkitdirectory=""
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) onUploadPiperFiles(e.target.files);
                      e.target.value = '';
                    }}
                  />

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-stone-700 dark:text-stone-300">
                      Kho Model .ONNX ({piperModels.length})
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => piperFileInputRef.current?.click()}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-stone-100 dark:bg-white/[0.06] hover:bg-stone-200/80 dark:hover:bg-white/[0.12] text-stone-800 dark:text-stone-200 rounded-lg transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Chọn .onnx &amp; .json</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => piperFolderInputRef.current?.click()}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-stone-100 dark:bg-white/[0.06] hover:bg-stone-200/80 dark:hover:bg-white/[0.12] text-stone-800 dark:text-stone-200 rounded-lg transition-colors cursor-pointer"
                      >
                        <FolderUp className="w-3.5 h-3.5" />
                        <span>Thư mục</span>
                      </button>
                    </div>
                  </div>

                  {isEnglishScriptContext &&
                    activePiperModel &&
                    !/^en/i.test(activePiperModel.language) && (
                      <div className="rounded-lg bg-orange-50 dark:bg-orange-950/30 border border-orange-300 dark:border-orange-500/30 px-2.5 py-1.5 text-[11px] text-orange-900 dark:text-orange-200 leading-snug">
                        Kịch bản đang là Tiếng Anh — nên nạp thêm model Piper{' '}
                        <span className="font-mono font-semibold">en_US</span> /{' '}
                        <span className="font-mono font-semibold">en_GB</span> để xuất giọng bản ngữ tự nhiên.
                      </div>
                    )}

                  {pendingPiperNotice && (
                    <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-orange-50 dark:bg-orange-500/10 border border-orange-300 dark:border-orange-500/30 text-xs text-orange-900 dark:text-orange-200">
                      <span className="min-w-0">{pendingPiperNotice}</span>
                      <button
                        type="button"
                        onClick={onClearPendingPiper}
                        className="text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white shrink-0 cursor-pointer"
                      >
                        Hủy
                      </button>
                    </div>
                  )}

                  <div className="flex items-center gap-1.5">
                    <select
                      aria-label="Chọn model giọng .ONNX đã lưu"
                      value={selectedPiperModelId}
                      onChange={(e) => onSelectPiperModelId(e.target.value)}
                      className={INPUT_BASE_CLASS}
                    >
                      {piperModels.length === 0 ? (
                        <option value="">Chưa có model — hãy chọn cặp .onnx &amp; .onnx.json</option>
                      ) : (
                        piperModels.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name} ({m.language} · {(m.sizeBytes / (1024 * 1024)).toFixed(1)} MB)
                          </option>
                        ))
                      )}
                    </select>
                    {activePiperModel && (
                      <>
                        <button
                          type="button"
                          aria-label="Nghe thử giọng model ONNX"
                          disabled={isSynthesizingPiper}
                          onClick={() => onTestPiperVoice()}
                          className="inline-flex items-center gap-1 px-2.5 py-2 bg-orange-100 dark:bg-white/[0.06] hover:bg-orange-200/80 dark:hover:bg-white/[0.12] disabled:opacity-50 text-orange-800 dark:text-orange-300 text-xs font-medium rounded-lg cursor-pointer shrink-0"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Thử</span>
                        </button>
                        <button
                          type="button"
                          aria-label="Xóa model ONNX khỏi kho"
                          onClick={() => onDeletePiperModel(activePiperModel.id)}
                          className="p-2 bg-stone-100 dark:bg-white/[0.06] hover:bg-rose-100 dark:hover:bg-rose-900/60 text-stone-500 dark:text-stone-400 hover:text-rose-700 dark:hover:text-rose-300 rounded-lg cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>

                  {activePiperModel && activePiperModel.speakers.length > 1 && (
                    <label className="flex items-center justify-between gap-2 text-xs text-stone-700 dark:text-stone-300">
                      <span className="shrink-0">Nhân vật</span>
                      <select
                        aria-label="Chọn giọng nói trong model"
                        value={selectedPiperSpeakerId}
                        onChange={(e) => onSelectPiperSpeakerId(Number(e.target.value))}
                        className={INPUT_BASE_CLASS}
                      >
                        {activePiperModel.speakers.map((sp) => (
                          <option key={sp.id} value={sp.id}>
                            {sp.name} (ID {sp.id})
                          </option>
                        ))}
                      </select>
                    </label>
                  )}

                  <label className="flex flex-col gap-1">
                    <span className="flex justify-between text-xs text-stone-600 dark:text-stone-400 tabular-nums">
                      <span>
                        Tốc độ đọc (
                        {piperSpeed < 0.95 ? 'Chậm sâu' : piperSpeed > 1.05 ? 'Nhanh' : 'Chuẩn'}
                        )
                      </span>
                      <span className="text-orange-700 dark:text-orange-300 font-mono font-semibold">
                        {piperSpeed.toFixed(2)}x
                      </span>
                    </span>
                    <input
                      type="range"
                      min={0.75}
                      max={1.35}
                      step={0.05}
                      value={piperSpeed}
                      onChange={(e) => onPiperSpeedChange(Number(e.target.value))}
                      className="cursor-pointer"
                    />
                  </label>

                  <div className="rounded-xl bg-[#FAF6F2] dark:bg-[#10131A] border border-stone-200 dark:border-white/[0.08] p-3 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <label htmlFor="piper-emotion-select" className="font-semibold text-stone-800 dark:text-stone-200 shrink-0">
                        Cảm xúc
                      </label>
                      <span
                        data-testid="piper-inference-readout"
                        className="text-[10px] font-mono text-orange-700 dark:text-orange-300 tabular-nums"
                      >
                        noise_scale: {piperNoiseScale.toFixed(2)} · noise_w: {piperNoiseW.toFixed(2)}
                      </span>
                    </div>

                    <select
                      id="piper-emotion-select"
                      aria-label="Cảm xúc giọng đọc Piper TTS"
                      value={piperEmotion}
                      onChange={(e) => onPiperEmotionChange(e.target.value as PiperEmotionKey)}
                      className="w-full rounded-lg bg-white dark:bg-[#171B24] border border-stone-200 dark:border-white/[0.1] px-2.5 py-1.5 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-orange-400"
                    >
                      {PIPER_EMOTION_PRESETS.map((preset) => (
                        <option key={preset.key} value={preset.key}>
                          {preset.label}
                        </option>
                      ))}
                      <option value="custom">Tùy chỉnh (noise_scale &amp; noise_w)</option>
                    </select>

                    <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-snug">
                      {piperEmotion === 'custom'
                        ? 'Tùy chỉnh thủ công độ biến thiên cao độ (noise_scale) và nhịp ngắt âm vị (noise_w).'
                        : PIPER_EMOTION_PRESETS.find((p) => p.key === piperEmotion)?.description}
                    </p>

                    {piperEmotion === 'custom' && (
                      <div className="grid grid-cols-2 gap-2.5 pt-1 border-t border-stone-200 dark:border-white/[0.06]">
                        <label className="flex flex-col gap-1">
                          <span className="flex justify-between text-[11px] text-stone-600 dark:text-stone-400 tabular-nums">
                            <span>noise_scale</span>
                            <span className="text-orange-700 dark:text-orange-300 font-mono">
                              {piperNoiseScale.toFixed(2)}
                            </span>
                          </span>
                          <input
                            type="range"
                            aria-label="Tùy chỉnh noise_scale"
                            min={0.1}
                            max={1.25}
                            step={0.02}
                            value={piperNoiseScale}
                            onChange={(e) => onPiperNoiseScaleChange(Number(e.target.value))}
                            className="cursor-pointer"
                          />
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="flex justify-between text-[11px] text-stone-600 dark:text-stone-400 tabular-nums">
                            <span>noise_w</span>
                            <span className="text-orange-700 dark:text-orange-300 font-mono">
                              {piperNoiseW.toFixed(2)}
                            </span>
                          </span>
                          <input
                            type="range"
                            aria-label="Tùy chỉnh noise_w"
                            min={0.1}
                            max={1.45}
                            step={0.02}
                            value={piperNoiseW}
                            onChange={(e) => onPiperNoiseWChange(Number(e.target.value))}
                            className="cursor-pointer"
                          />
                        </label>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      disabled={!activePiperModel || scenes.length === 0 || isSynthesizingPiper}
                      onClick={onSynthesizeAllPiperScenes}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#FB923C] hover:bg-[#FDBA74] disabled:bg-stone-200 dark:disabled:bg-white/[0.06] disabled:text-stone-400 dark:disabled:text-stone-500 text-stone-950 rounded-lg transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>
                        {isSynthesizingPiper
                          ? piperProgressText || 'Đang tổng hợp giọng...'
                          : `Tạo giọng AI cho ${scenes.length} cảnh`}
                      </span>
                    </button>
                    {activePiperModel && scenes.length > 0 && (
                      <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums shrink-0">
                        {piperSyncedCount}/{scenes.length}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {voiceMode === 'builtin-tts' && (
                <div className="flex flex-col gap-3 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="tts-voice-select" className="text-xs font-medium text-stone-700 dark:text-stone-300">
                      Giọng hệ thống (nghe nháp)
                    </label>
                    <button
                      type="button"
                      onClick={() => onTestTts()}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-orange-100 dark:bg-white/[0.06] hover:bg-orange-200/80 dark:hover:bg-white/[0.12] text-orange-800 dark:text-orange-300 rounded-lg transition-colors cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{isTestingVoice ? 'Đang đọc...' : 'Nghe thử'}</span>
                    </button>
                  </div>

                  <select
                    id="tts-voice-select"
                    value={selectedTtsUri}
                    onChange={(e) => onSelectTtsUri(e.target.value)}
                    className={INPUT_BASE_CLASS}
                  >
                    {ttsVoices.length === 0 ? (
                      <option value="">Giọng AI Mặc Định (Tiếng Việt)</option>
                    ) : (
                      ttsVoices.map((v) => (
                        <option key={v.voiceURI} value={v.voiceURI}>
                          {v.name} ({v.lang})
                        </option>
                      ))
                    )}
                  </select>

                  {isEnglishScriptContext &&
                    recommendedEnglishTtsVoice &&
                    activeTtsVoiceMeta &&
                    !/^en/i.test(activeTtsVoiceMeta.lang) &&
                    onSelectRecommendedEnglishTts && (
                      <div className="flex items-center justify-between gap-2 rounded-lg bg-orange-50 dark:bg-orange-950/30 border border-orange-300 dark:border-orange-500/30 px-2.5 py-1.5 text-[11px] text-orange-900 dark:text-orange-200">
                        <span className="truncate">
                          Gợi ý giọng EN: {recommendedEnglishTtsVoice.name} ({recommendedEnglishTtsVoice.lang})
                        </span>
                        <button
                          type="button"
                          data-testid="auto-switch-en-tts-btn"
                          onClick={onSelectRecommendedEnglishTts}
                          className="px-2 py-0.5 rounded bg-[#FB923C] hover:bg-[#FDBA74] text-stone-950 font-semibold shrink-0 cursor-pointer"
                        >
                          Đổi ngay
                        </button>
                      </div>
                    )}

                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="flex justify-between text-xs text-stone-600 dark:text-stone-400 tabular-nums">
                        <span>Tốc độ ({speedLabel})</span>
                        <span className="text-orange-700 dark:text-orange-300 font-mono font-semibold">
                          {ttsRate.toFixed(2)}x
                        </span>
                      </span>
                      <input
                        type="range"
                        min={0.8}
                        max={1.2}
                        step={0.01}
                        value={ttsRate}
                        onChange={(e) => onTtsRateChange(Number(e.target.value))}
                        className="cursor-pointer"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="flex justify-between text-xs text-stone-600 dark:text-stone-400 tabular-nums">
                        <span>Cao độ</span>
                        <span className="font-mono text-stone-700 dark:text-stone-300">{ttsPitch.toFixed(2)}</span>
                      </span>
                      <input
                        type="range"
                        min={0.75}
                        max={1.25}
                        step={0.05}
                        value={ttsPitch}
                        onChange={(e) => onTtsPitchChange(Number(e.target.value))}
                        className="cursor-pointer"
                      />
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400 pt-1">
                    <span>Chỉ phát loa nghe thử · Để xuất có giọng, chọn:</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onVoiceModeChange('piper-onnx')}
                        className="text-orange-700 dark:text-orange-300 hover:underline font-medium underline-offset-2 cursor-pointer"
                      >
                        Model .ONNX ({piperModels.length})
                      </button>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() => onVoiceModeChange('single-audio')}
                        className="text-stone-700 dark:text-stone-200 hover:underline font-medium underline-offset-2 cursor-pointer"
                      >
                        1 File giọng ({storedVoices.length})
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {(voiceMode === 'single-audio' || voiceMode === 'multi-audio') && (
                <div className="flex flex-col gap-3 pt-1">
                  <input
                    ref={voiceFileInputRef}
                    type="file"
                    accept="audio/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) onUploadVoiceFiles(e.target.files);
                      e.target.value = '';
                    }}
                  />
                  <input
                    ref={voiceFolderInputRef}
                    type="file"
                    accept="audio/*"
                    multiple
                    // @ts-expect-error webkitdirectory supported
                    webkitdirectory=""
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) onUploadVoiceFiles(e.target.files);
                      e.target.value = '';
                    }}
                  />

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-stone-700 dark:text-stone-300">
                      Kho giọng ({storedVoices.length} file)
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => voiceFileInputRef.current?.click()}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-stone-100 dark:bg-white/[0.06] hover:bg-stone-200/80 dark:hover:bg-white/[0.12] text-stone-800 dark:text-stone-200 rounded-lg transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Thêm file</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => voiceFolderInputRef.current?.click()}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-stone-100 dark:bg-white/[0.06] hover:bg-stone-200/80 dark:hover:bg-white/[0.12] text-stone-800 dark:text-stone-200 rounded-lg transition-colors cursor-pointer"
                      >
                        <FolderUp className="w-3.5 h-3.5" />
                        <span>Thư mục</span>
                      </button>
                    </div>
                  </div>

                  {voiceMode === 'single-audio' ? (
                    <div className="flex items-center gap-1.5">
                      <select
                        aria-label="Chọn file giọng đọc nguyên bài trong kho"
                        value={selectedSingleVoiceId}
                        onChange={(e) => onSelectSingleVoiceId(e.target.value)}
                        className={INPUT_BASE_CLASS}
                      >
                        {storedVoices.length === 0 ? (
                          <option value="">Kho giọng trống — hãy thêm file giọng</option>
                        ) : (
                          storedVoices.map((v) => (
                            <option key={v.id} value={v.id}>
                              {v.folderName !== 'Kho chính' ? `[${v.folderName}] ` : ''}
                              {v.name} ({v.duration.toFixed(1)}s)
                            </option>
                          ))
                        )}
                      </select>
                      {selectedSingleVoiceId && (
                        <>
                          <button
                            type="button"
                            aria-label="Nghe thử file giọng đã chọn"
                            onClick={() => onPreviewStoredVoice(selectedSingleVoiceId)}
                            className="p-2 bg-orange-100 dark:bg-white/[0.06] hover:bg-orange-200/80 dark:hover:bg-white/[0.12] text-orange-700 dark:text-orange-300 rounded-lg cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="Xóa file giọng khỏi kho"
                            onClick={() => onDeleteVoice(selectedSingleVoiceId)}
                            className="p-2 bg-stone-100 dark:bg-white/[0.06] hover:bg-rose-100 dark:hover:bg-rose-900/60 text-stone-500 dark:text-stone-400 hover:text-rose-700 dark:hover:text-rose-300 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <select
                        aria-label="Chọn bộ thư mục giọng rời trong kho"
                        value={selectedVoiceFolder}
                        onChange={(e) => onSelectVoiceFolder(e.target.value)}
                        className={INPUT_BASE_CLASS}
                      >
                        {folderGroups.length === 0 ? (
                          <option value="">Chưa có bộ giọng nào — hãy nhập thư mục</option>
                        ) : (
                          folderGroups.map(([folderName, list]) => (
                            <option key={folderName} value={folderName}>
                              {folderName} ({list.length} file giọng)
                            </option>
                          ))
                        )}
                      </select>
                      {selectedVoiceFolder && folderGroups.length > 0 && (
                        <button
                          type="button"
                          aria-label={`Xóa thư mục giọng ${selectedVoiceFolder}`}
                          onClick={() => onDeleteVoiceFolder(selectedVoiceFolder)}
                          className="p-2 bg-stone-100 dark:bg-white/[0.06] hover:bg-rose-100 dark:hover:bg-rose-900/60 text-stone-500 dark:text-stone-400 hover:text-rose-700 dark:hover:text-rose-300 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}

                  {/* Audio Normalization Control */}
                  <div className="pt-2.5 border-t border-stone-200/80 dark:border-white/[0.07] flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="flex items-center gap-2 text-xs font-medium text-stone-700 dark:text-stone-200 cursor-pointer">
                        <input
                          type="checkbox"
                          aria-label="Chuẩn hóa âm lượng file tải lên và thu âm"
                          checked={normalizeVoiceEnabled}
                          onChange={(e) => onToggleNormalizeVoice(e.target.checked)}
                          className="w-3.5 h-3.5 cursor-pointer"
                        />
                        <span>Chuẩn hóa âm lượng</span>
                      </label>

                      <select
                        aria-label="Mức chuẩn hóa âm lượng giọng"
                        value={normalizeVoiceTargetDb}
                        disabled={!normalizeVoiceEnabled}
                        onChange={(e) =>
                          onChangeNormalizeTargetDb(Number(e.target.value) as VoiceNormTargetDb)
                        }
                        className="rounded-md bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] px-2 py-1 text-[11px] text-orange-700 dark:text-orange-300 focus:outline-none focus:border-orange-400 disabled:opacity-45"
                      >
                        {VOICE_NORM_TARGETS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {(() => {
                      if (voiceMode === 'single-audio' && selectedSingleVoiceId) {
                        const stat = voiceLoudnessStats.get(selectedSingleVoiceId);
                        if (!stat || stat.isSilent) return null;
                        const gainPrefix = stat.appliedGainDb > 0 ? '+' : '';
                        return (
                          <p
                            data-testid="voice-norm-summary"
                            className="text-[11px] text-stone-500 dark:text-stone-400 leading-snug tabular-nums"
                          >
                            {normalizeVoiceEnabled ? (
                              <>
                                Gốc{' '}
                                <span className="font-mono text-stone-700 dark:text-stone-300">
                                  {stat.activeDb.toFixed(1)} dB
                                </span>{' '}
                                · Cân bằng{' '}
                                <span className="font-mono text-emerald-700 dark:text-emerald-400">
                                  {gainPrefix}
                                  {stat.appliedGainDb.toFixed(1)} dB
                                </span>{' '}
                                →{' '}
                                <span className="font-mono text-orange-700 dark:text-orange-300">
                                  {normalizeVoiceTargetDb} dBFS
                                </span>
                              </>
                            ) : (
                              <>
                                Đang giữ âm lượng gốc{' '}
                                <span className="font-mono text-stone-700 dark:text-stone-300">
                                  {stat.activeDb.toFixed(1)} dBFS
                                </span>
                              </>
                            )}
                          </p>
                        );
                      }

                      if (voiceMode === 'multi-audio' && selectedVoiceFolder) {
                        const activeGroup =
                          folderGroups.find(([name]) => name === selectedVoiceFolder)?.[1] ?? [];
                        const statsList = activeGroup
                          .map((v) => voiceLoudnessStats.get(v.id))
                          .filter((s): s is VoiceLoudnessStats => Boolean(s));
                        const summary = summarizeVoiceBankLoudness(statsList);
                        if (summary.count === 0) return null;
                        return (
                          <p
                            data-testid="voice-norm-summary"
                            className="text-[11px] text-stone-500 dark:text-stone-400 leading-snug tabular-nums"
                          >
                            {normalizeVoiceEnabled ? (
                              <>
                                {summary.count} đoạn (chênh lệch gốc{' '}
                                <span className="font-mono text-stone-700 dark:text-stone-300">
                                  {summary.spreadDb.toFixed(1)} dB
                                </span>
                                ) →{' '}
                                <span className="font-mono text-emerald-700 dark:text-emerald-400">
                                  Đồng đều {normalizeVoiceTargetDb} dBFS
                                </span>
                              </>
                            ) : (
                              <>
                                {summary.count} đoạn chênh lệch{' '}
                                <span className="font-mono text-orange-700 dark:text-orange-300">
                                  {summary.spreadDb.toFixed(1)} dB
                                </span>
                              </>
                            )}
                          </p>
                        );
                      }

                      return (
                        <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-snug">
                          Tự động cân bằng âm lượng giữa các đoạn thoại trước khi xuất.
                        </p>
                      );
                    })()}
                  </div>
                </div>
              )}
            </section>

            <div className="h-px bg-stone-200/80 dark:bg-white/[0.07]" />

            {/* BGM SECTION */}
            <section id="section-bgm" className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-stone-900 dark:text-stone-100">Nhạc nền</h2>
                <div className="flex items-center gap-1.5">
                  <input
                    ref={bgmInputRef}
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) onUploadBgm(e.target.files);
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    onClick={onOpenTrendingTab}
                    className="px-2.5 py-1 text-xs font-medium bg-orange-100 dark:bg-orange-400/15 hover:bg-orange-200/80 dark:hover:bg-orange-400/25 text-orange-800 dark:text-orange-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Nhạc Trend
                  </button>
                  <button
                    type="button"
                    onClick={() => bgmInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-stone-100 dark:bg-white/[0.06] hover:bg-stone-200/80 dark:hover:bg-white/[0.12] text-stone-800 dark:text-stone-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Music className="w-3.5 h-3.5" />
                    <span>Chọn file...</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <select
                  aria-label="Chọn nhạc nền"
                  value={selectedBgmId}
                  onChange={(e) => onSelectBgmId(e.target.value)}
                  className={INPUT_BASE_CLASS}
                >
                  <option value="none">(Không dùng nhạc nền)</option>
                  {bgmItems.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.duration.toFixed(0)}s)
                    </option>
                  ))}
                </select>
                {selectedBgmId !== 'none' &&
                  bgmItems.find((b) => b.id === selectedBgmId && !b.isBuiltin) && (
                    <button
                      type="button"
                      aria-label="Xóa nhạc nền này"
                      onClick={() => onDeleteBgm(selectedBgmId)}
                      className="p-2 bg-stone-100 dark:bg-white/[0.06] hover:bg-rose-100 dark:hover:bg-rose-900/60 text-stone-500 dark:text-stone-400 hover:text-rose-700 dark:hover:text-rose-300 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
              </div>

              <label className="flex flex-col gap-1">
                <span className="flex justify-between text-xs text-stone-600 dark:text-stone-300 tabular-nums">
                  <span>Âm lượng nhạc nền</span>
                  <span className="font-mono text-orange-700 dark:text-orange-300 font-semibold">
                    {Math.round(bgmVolume * 100)}%
                  </span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={bgmVolume}
                  onChange={(e) => onBgmVolumeChange(Number(e.target.value))}
                  className="cursor-pointer"
                />
              </label>

              {selectedBgmId !== 'none' && (() => {
                const activeBgm = bgmItems.find((b) => b.id === selectedBgmId);
                const totalDur = activeBgm?.duration ?? 0;
                if (totalDur <= 1.5) return null;
                const maxStart = Math.max(0.5, Number((totalDur - 0.5).toFixed(1)));
                const safeOffset = Math.max(0, Math.min(maxStart, bgmStartOffset));
                return (
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-stone-600 dark:text-stone-300 tabular-nums">
                      <label htmlFor="bgm-offset-slider" className="text-stone-500 dark:text-stone-400">
                        Đoạn bắt đầu (Điệp khúc)
                      </label>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-orange-700 dark:text-orange-300">
                          {formatTimeDisplay(safeOffset)} / {formatTimeDisplay(totalDur)}
                        </span>
                        <button
                          type="button"
                          onClick={onPreviewBgmAtOffset}
                          aria-label={isPreviewingBgmOffset ? 'Dừng nghe thử đoạn nhạc' : 'Nghe thử từ đoạn đã chọn'}
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            isPreviewingBgmOffset
                              ? 'bg-rose-600 text-white'
                              : 'bg-orange-100 dark:bg-white/[0.08] hover:bg-orange-200/80 dark:hover:bg-white/[0.14] text-orange-800 dark:text-orange-300'
                          }`}
                        >
                          {isPreviewingBgmOffset ? 'Dừng' : 'Nghe đoạn'}
                        </button>
                      </div>
                    </div>
                    <input
                      id="bgm-offset-slider"
                      type="range"
                      aria-label="Điểm bắt đầu đoạn nhạc nền"
                      min={0}
                      max={maxStart}
                      step={0.5}
                      value={safeOffset}
                      onChange={(e) => onBgmStartOffsetChange(Number(e.target.value))}
                      className="cursor-pointer"
                    />
                  </div>
                );
              })()}
            </section>

            <div className="h-px bg-stone-200/80 dark:bg-white/[0.07]" />

            {/* TOGGLEABLE OFFLINE AMBIENT TEXTURE MIXER */}
            <section className="flex flex-col gap-2.5 pb-1">
              <label className="flex items-center justify-between gap-2 text-xs font-semibold text-stone-800 dark:text-stone-200 cursor-pointer">
                <span>Âm thanh không gian (Tự tạo 0đ)</span>
                <input
                  type="checkbox"
                  aria-label="Bật âm thanh không gian offline"
                  checked={ambientSoundEnabled}
                  onChange={(e) => onToggleAmbientSound(e.target.checked)}
                  className="w-4 h-4 cursor-pointer"
                />
              </label>

              {ambientSoundEnabled && (
                <div className="flex flex-col gap-2.5 pt-0.5">
                  <div className="grid grid-cols-3 gap-1.5">
                    {AMBIENT_SOUND_OPTIONS.map((opt) => {
                      const active = ambientSoundType === opt.key;
                      const shortName =
                        opt.key === 'rain' ? 'Mưa rơi' : opt.key === 'vinyl' ? 'Đĩa than' : 'Sóng biển';
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          aria-pressed={active}
                          onClick={() => onChangeAmbientSoundType(opt.key)}
                          className={`py-1.5 px-2 rounded-lg border text-xs transition-colors cursor-pointer whitespace-nowrap ${
                            active ? CHIP_ACTIVE_CLASS : CHIP_IDLE_CLASS
                          }`}
                        >
                          {shortName}
                        </button>
                      );
                    })}
                  </div>

                  <label className="flex flex-col gap-1">
                    <span className="flex justify-between text-xs text-stone-600 dark:text-stone-300 tabular-nums">
                      <span>Âm lượng tiếng nền</span>
                      <span className="font-mono text-orange-700 dark:text-orange-300 font-semibold">
                        {Math.round(ambientSoundVolume * 100)}%
                      </span>
                    </span>
                    <input
                      type="range"
                      aria-label="Âm lượng âm thanh không gian"
                      min={0.04}
                      max={0.45}
                      step={0.02}
                      value={ambientSoundVolume}
                      onChange={(e) => onChangeAmbientSoundVolume(Number(e.target.value))}
                      className="cursor-pointer"
                    />
                  </label>
                </div>
              )}
            </section>
          </div>
        )}

        {/* STEP 4: KHO ẢNH & VIDEO NỀN */}
        {activeTab === 'media' && (
          <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-stone-900 dark:text-stone-100">
                  {isPhotoMode ? `Kho nền bài đăng (${images.length})` : `Ảnh / Video nền (${images.length})`}
                </h2>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                  {isPhotoMode
                    ? 'Bấm vào ảnh bên dưới để chọn làm nền cho bài đăng'
                    : 'Tự động gán tuần tự cho từng câu kịch bản'}
                </p>
              </div>
              <button
                type="button"
                onClick={onRestoreDefaultImages}
                aria-label="Khôi phục ảnh mẫu"
                title="Khôi phục ảnh mẫu"
                className="p-2 text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 bg-stone-100 dark:bg-white/[0.05] hover:bg-stone-200 dark:hover:bg-white/[0.1] rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*,video/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.length) onUploadImages(e.target.files);
                  e.target.value = '';
                }}
              />
              <input
                ref={imageFolderInputRef}
                type="file"
                accept="image/*,video/*"
                multiple
                // @ts-expect-error webkitdirectory supported in Chromium/Firefox/Safari
                webkitdirectory=""
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.length) onUploadImages(e.target.files);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-stone-950 bg-[#FB923C] hover:bg-[#FDBA74] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <ImagePlus className="w-4 h-4" />
                <span>{isPhotoMode ? 'Thêm ảnh nền' : 'Thêm ảnh / video'}</span>
              </button>
              <button
                type="button"
                onClick={() => imageFolderInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-stone-700 dark:text-stone-200 bg-stone-100 dark:bg-white/[0.06] hover:bg-stone-200 dark:hover:bg-white/[0.12] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <FolderUp className="w-4 h-4" />
                <span>Cả thư mục</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {images.map((item, idx) => {
                const isSelectedBg = isPhotoMode && activePhotoBackgroundId === item.id;
                return (
                  <div
                    key={item.id}
                    data-testid={`media-gallery-item-${idx}`}
                    role={isPhotoMode ? 'button' : undefined}
                    tabIndex={isPhotoMode ? 0 : undefined}
                    onClick={() => {
                      if (isPhotoMode) {
                        onSelectPhotoBackground?.(item);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (isPhotoMode && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        onSelectPhotoBackground?.(item);
                      }
                    }}
                    className={`group relative aspect-[3/4] rounded-xl overflow-hidden bg-stone-200 dark:bg-stone-900 border transition-all ${
                      isPhotoMode ? 'cursor-pointer hover:border-orange-400' : ''
                    } ${
                      isSelectedBg
                        ? 'border-orange-500 ring-2 ring-orange-400/70 shadow-sm'
                        : 'border-stone-200 dark:border-white/[0.08]'
                    }`}
                  >
                    {isSelectedBg && (
                      <span className="absolute top-1.5 left-1.5 z-10 px-1.5 py-0.5 rounded bg-[#FB923C] text-stone-950 text-[10px] font-bold shadow-xs">
                        Đang dùng
                      </span>
                    )}
                    {item.kind === 'video' && !item.thumbUrl ? (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-stone-100 dark:bg-stone-900 text-stone-500 dark:text-stone-400 p-1.5 text-center">
                        <Film className="w-5 h-5 text-orange-600 dark:text-orange-300 mb-1" />
                        <span className="text-[11px] truncate max-w-full">{item.name}</span>
                      </div>
                    ) : (
                      <img
                        src={item.kind === 'video' ? item.thumbUrl : item.url}
                        alt={`Nền ${idx + 1}: ${item.name}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-2 py-1.5 flex items-center justify-between">
                      <span className="text-[11px] font-medium text-stone-100 tabular-nums">
                        {idx + 1} · {item.kind === 'video' ? 'MP4' : 'Ảnh'}
                      </span>
                      {images.length > 1 && (
                        <button
                          type="button"
                          aria-label={`Xóa ${item.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemoveImage(item.id);
                          }}
                          className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 text-rose-300 hover:text-rose-200 transition-opacity cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="h-px bg-stone-200/80 dark:bg-white/[0.07]" />

            <div className="flex flex-col gap-2">
              <label className="flex items-center justify-between gap-2 text-xs font-medium text-stone-800 dark:text-stone-200 cursor-pointer">
                <span>Phóng cắt ẩn Watermark Google Flow</span>
                <input
                  type="checkbox"
                  checked={hideFlowWatermark}
                  onChange={(e) => onToggleHideFlowWatermark(e.target.checked)}
                  className="w-4 h-4 cursor-pointer"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="flex justify-between text-xs text-stone-600 dark:text-stone-400 tabular-nums">
                  <span>Mức phóng cắt góc dưới phải</span>
                  <span className="font-mono text-orange-700 dark:text-orange-300 font-semibold">
                    {Math.round(hideFlowWatermarkPct * 100)}%
                  </span>
                </span>
                <input
                  type="range"
                  min={0.05}
                  max={0.3}
                  step={0.01}
                  disabled={!hideFlowWatermark}
                  value={hideFlowWatermarkPct}
                  onChange={(e) => onChangeHideFlowWatermarkPct(Number(e.target.value))}
                  className="cursor-pointer disabled:opacity-45"
                />
              </label>
            </div>
          </section>
        )}
      </div>
    </aside>
  );
};
