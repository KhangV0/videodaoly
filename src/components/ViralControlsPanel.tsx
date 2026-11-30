import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Pause,
  Play,
  RefreshCw,
  Save,
  Search,
  Shuffle,
  Trash2,
  Undo2,
  Upload,
} from 'lucide-react';
import {
  ASPECT_RATIOS,
  ATMOSPHERE_EFFECTS,
  COLOR_FILTERS,
  FILM_OVERLAY_FILTERS,
  HOOK_STYLES,
  INTRO_SFX_OPTIONS,
  PROGRESS_BAR_STYLES,
  PROMPT_STYLES,
  SERIES_DURATION_OPTIONS,
  SUBTITLE_ANIMATIONS,
  SUBTITLE_BOX_STYLES,
  SUBTITLE_PRESETS,
  TRANSITION_DURATIONS,
  TRANSITION_STYLES,
  TRENDING_MOODS,
  WATERMARK_POSITIONS,
  type AspectRatioKey,
  type ChannelPreset,
  type ColorMoodKey,
  type FilmOverlayFilterKey,
  type HookPositionKey,
  type PhotoExportFormat,
  type PromptStyleKey,
  type SecondAspectOption,
  type SeriesDurationSec,
  type StoredCustomFont,
  type StudioMode,
  type SubtitleBoxStyleKey,
  type SubtitlePresetKey,
  type TrendingMoodKey,
  type TrendingMusicItem,
  type VideoFontKey,
  type ViralSettings,
  type VisualizerStyleKey,
  type WatermarkPositionKey,
} from '../types/studio';
import {
  HOOK_FONT_PX_MAX,
  HOOK_FONT_PX_MIN,
  SUBTITLE_FONT_PX_MAX,
  SUBTITLE_FONT_PX_MIN,
  SUBTITLE_LINE_HEIGHT_PX_MAX,
  SUBTITLE_LINE_HEIGHT_PX_MIN,
  buildViralAiPrompt,
  clampHookFontPx,
  clampHookY,
  clampSubtitleFontPx,
  clampSubtitleLineHeightPx,
  clampSubtitleY,
  clampWatermarkX,
  clampWatermarkY,
  resolveHookFontPx,
  resolveSubtitleFontPx,
  resolveSubtitleLineHeightPx,
} from '../utils/sceneEngine';
import { disposeMediaElement } from '../utils/mediaMemoryManager';
import {
  OFFLINE_BUNDLED_FONT_KEYS,
  ensureAllCatalogFontsLoaded,
  getGroupedFontCatalog,
  getSlotSamplePreview,
  resolveElementFontSpec,
  toCustomFontKey,
  type VideoFontSlotKey,
} from '../utils/studioFonts';
import type {
  EnglishEndingStyleKey,
  EnglishHookStyleKey,
  EnglishToneKey,
  FirstPersonPronounKey,
  ScriptLanguageKey,
} from '../utils/scriptPerspective';

export type RightPanelTab = 'filters' | 'trending' | 'prompt';
export type FilterSubTab = 'frame' | 'text' | 'color' | 'optimize';

const COLOR_MOOD_SWATCH: Record<ColorMoodKey, { grad: string; short: string }> = {
  natural: { grad: 'from-slate-400 to-slate-200', short: 'Tự nhiên' },
  'vintage-amber': { grad: 'from-amber-700 to-amber-300', short: 'Trầm ấm' },
  'noir-bw': { grad: 'from-zinc-900 to-zinc-300', short: 'Đen trắng' },
  'moody-teal': { grad: 'from-teal-800 to-cyan-400', short: 'Lạnh lẽo' },
  'golden-sunset': { grad: 'from-orange-700 to-amber-300', short: 'Chiều tà' },
  'matte-film': { grad: 'from-stone-700 to-stone-400', short: 'Phim 35mm' },
  'sad-rainy-gray': { grad: 'from-slate-700 to-slate-400', short: 'Xám mưa buồn' },
  'deep-sad-blue': { grad: 'from-blue-950 to-indigo-500', short: 'Đêm cô đơn' },
  'old-sepia-fade': { grad: 'from-amber-900 to-stone-400', short: 'Phim cũ xưa' },
  'lofi-dream': { grad: 'from-rose-700 to-violet-400', short: 'Lo-fi mờ ảo' },
};

interface ViralControlsPanelProps {
  studioMode?: StudioMode;
  activeTab: RightPanelTab;
  onTabChange: (tab: RightPanelTab) => void;
  settings: ViralSettings;
  onChange: (patch: Partial<ViralSettings>) => void;
  // Channel Presets
  presets: ChannelPreset[];
  activePresetName: string;
  onSelectPreset: (name: string) => void;
  onSavePreset: (name: string) => void;
  onDeletePreset: (name: string) => void;
  // Smart Shuffle & JSON Preset Export/Import
  onShuffleStyle?: () => void;
  lastShuffleLabel?: string | null;
  onUndoShuffle?: () => void;
  onExportPresetJson?: () => void;
  onImportPresetJson?: (file: File) => void;
  // Trending Music
  trendingMood: TrendingMoodKey;
  onTrendingMoodChange: (mood: TrendingMoodKey) => void;
  trendingKeyword: string;
  onTrendingKeywordChange: (val: string) => void;
  onSearchTrendingKeyword: () => void;
  trendingOnline: boolean | null;
  trendingLoading: boolean;
  trendingItems: TrendingMusicItem[];
  onRefreshTrending: () => void;
  onImportTrendingPreviewToBgm: (item: TrendingMusicItem) => Promise<void>;
  // Custom offline fonts uploaded by user
  customFonts?: StoredCustomFont[];
  onUploadCustomFont?: (files: FileList) => void;
  onDeleteCustomFont?: (id: string) => void;
  // Script perspective hints for Prompt AI tab
  scriptLanguage?: ScriptLanguageKey;
  firstPersonEnabled?: boolean;
  firstPersonPronoun?: FirstPersonPronounKey;
  englishTone?: EnglishToneKey;
  englishHookStyle?: EnglishHookStyleKey;
  englishEndingStyle?: EnglishEndingStyleKey;
  // Clipboard notice
  onCopyNotice: (msg: string) => void;
}

export const ViralControlsPanel: React.FC<ViralControlsPanelProps> = ({
  studioMode = 'video',
  activeTab,
  onTabChange,
  settings,
  onChange,
  presets,
  activePresetName,
  onSelectPreset,
  onSavePreset,
  onDeletePreset,
  onShuffleStyle,
  lastShuffleLabel,
  onUndoShuffle,
  onExportPresetJson,
  onImportPresetJson,
  trendingMood,
  onTrendingMoodChange,
  trendingKeyword,
  onTrendingKeywordChange,
  onSearchTrendingKeyword,
  trendingOnline,
  trendingLoading,
  trendingItems,
  onRefreshTrending,
  onImportTrendingPreviewToBgm,
  customFonts = [],
  onUploadCustomFont,
  onDeleteCustomFont,
  scriptLanguage = 'vi',
  firstPersonEnabled = false,
  firstPersonPronoun = 'toi',
  englishTone = 'auto',
  englishHookStyle = 'auto',
  englishEndingStyle = 'none',
  onCopyNotice,
}) => {
  const isPhotoMode = studioMode === 'photo';
  const [filterSubTab, setFilterSubTab] = useState<FilterSubTab>('frame');
  const effectiveSubTab: FilterSubTab =
    isPhotoMode && filterSubTab === 'optimize' ? 'frame' : filterSubTab;
  const effectiveRightTab: RightPanelTab =
    isPhotoMode && activeTab === 'trending' ? 'filters' : activeTab;

  // Channel Preset inline save state
  const [showPresetForm, setShowPresetForm] = useState(false);
  const [presetInput, setPresetInput] = useState('');
  const presetJsonInputRef = useRef<HTMLInputElement | null>(null);
  const customFontInputRef = useRef<HTMLInputElement | null>(null);

  // Prompt AI state
  const [promptStyle, setPromptStyle] = useState<PromptStyleKey>('healing');
  const [promptTopic, setPromptTopic] = useState(
    'Cách giữ im lặng khi bị hiểu lầm và áp lực tuổi 25'
  );
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // Trending music preview player
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
  const [importingTrackId, setImportingTrackId] = useState<string | null>(null);
  const currentSubtitlePx = resolveSubtitleFontPx(settings);
  const currentSubtitleLineHeightPx = resolveSubtitleLineHeightPx(settings);
  const hasCustomLineHeight =
    typeof settings.subtitleLineHeightPx === 'number' &&
    Number.isFinite(settings.subtitleLineHeightPx);
  const currentHookPx = resolveHookFontPx(settings);

  const [subYDraft, setSubYDraft] = useState<string>(
    String(Math.round(clampSubtitleY(settings.subtitleY) * 100))
  );
  const [subPxDraft, setSubPxDraft] = useState<string>(String(currentSubtitlePx));
  const [subLhPxDraft, setSubLhPxDraft] = useState<string>(
    String(currentSubtitleLineHeightPx)
  );
  const [hookPxDraft, setHookPxDraft] = useState<string>(String(currentHookPx));
  const [showFontGallery, setShowFontGallery] = useState<boolean>(false);
  const [gallerySlot, setGallerySlot] = useState<VideoFontSlotKey>('subtitle');
  const groupedFonts = useMemo(() => getGroupedFontCatalog(), []);

  useEffect(() => {
    setSubYDraft(String(Math.round(clampSubtitleY(settings.subtitleY) * 100)));
  }, [settings.subtitleY]);

  useEffect(() => {
    setSubPxDraft(String(currentSubtitlePx));
  }, [currentSubtitlePx]);

  useEffect(() => {
    setSubLhPxDraft(String(currentSubtitleLineHeightPx));
  }, [currentSubtitleLineHeightPx]);

  useEffect(() => {
    setHookPxDraft(String(currentHookPx));
  }, [currentHookPx]);

  useEffect(() => {
    return () => {
      if (previewAudioRef.current) {
        disposeMediaElement(previewAudioRef.current);
        previewAudioRef.current = null;
      }
    };
  }, []);

  const generatedPrompt = useMemo(
    () =>
      buildViralAiPrompt(promptStyle, promptTopic, settings.infiniteLoopEnabled, {
        scriptLanguage,
        firstPersonEnabled,
        firstPersonPronoun,
        englishTone,
        englishHookStyle,
        englishEndingStyle,
      }),
    [
      promptStyle,
      promptTopic,
      settings.infiniteLoopEnabled,
      scriptLanguage,
      firstPersonEnabled,
      firstPersonPronoun,
      englishTone,
      englishHookStyle,
      englishEndingStyle,
    ]
  );

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
    } catch {
      // ignore
    }
    setCopiedPrompt(true);
    onCopyNotice('Đã copy Prompt AI! Hãy dán vào ChatGPT hoặc Gemini rồi dán kịch bản về đây.');
    window.setTimeout(() => setCopiedPrompt(false), 2000);
  };

  const handleTogglePreviewTrack = (item: TrendingMusicItem) => {
    if (!item.previewUrl) return;
    if (playingTrackId === item.id) {
      previewAudioRef.current?.pause();
      setPlayingTrackId(null);
      return;
    }
    if (!previewAudioRef.current) {
      previewAudioRef.current = new Audio();
      previewAudioRef.current.onended = () => setPlayingTrackId(null);
    }
    previewAudioRef.current.src = item.previewUrl;
    previewAudioRef.current.play().catch(() => {});
    setPlayingTrackId(item.id);
  };

  const handleOpenTikTokSearch = () => {
    const moodObj = TRENDING_MOODS.find((m) => m.key === trendingMood);
    const q = encodeURIComponent(moodObj?.label || 'nhạc nền nói đạo lý tiktok');
    const a = document.createElement('a');
    a.href = `https://www.tiktok.com/search?q=${q}`;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.click();
  };

  return (
    <aside
      id="section-viral"
      className="flex flex-col bg-white dark:bg-[#151821] border border-stone-200 dark:border-white/[0.08] rounded-xl overflow-hidden lg:h-full shadow-xs dark:shadow-none transition-colors"
    >
      {/* Channel Preset Bar */}
      <div className="px-3.5 py-2.5 border-b border-stone-200/90 dark:border-white/[0.07] bg-[#FAF6F2] dark:bg-[#0E1015] flex flex-col gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <label htmlFor="channel-preset-select" className="text-xs font-medium text-stone-600 dark:text-stone-400 shrink-0">
            Hồ sơ kênh
          </label>
          <select
            id="channel-preset-select"
            value={activePresetName}
            onChange={(e) => onSelectPreset(e.target.value)}
            className="flex-1 min-w-0 rounded-lg bg-white dark:bg-[#151821] border border-stone-200 dark:border-white/[0.1] px-2.5 py-1.5 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-orange-400"
          >
            <option value="">Cấu hình mặc định</option>
            {presets.map((p) => (
              <option key={p.name} value={p.name}>
                {p.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              setPresetInput(activePresetName || 'TramCamXuc');
              setShowPresetForm((v) => !v);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-white dark:bg-white/[0.07] hover:bg-stone-100 dark:hover:bg-white/[0.14] border border-stone-200 dark:border-white/[0.08] text-stone-800 dark:text-stone-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
            <span>Lưu</span>
          </button>
          {activePresetName && (
            <button
              type="button"
              aria-label={`Xóa cấu hình kênh ${activePresetName}`}
              onClick={() => onDeletePreset(activePresetName)}
              className="p-1.5 bg-white dark:bg-white/[0.05] hover:bg-rose-50 dark:hover:bg-rose-900/60 border border-stone-200 dark:border-white/[0.06] text-stone-500 dark:text-stone-400 hover:text-rose-600 dark:hover:text-rose-200 rounded-lg transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {showPresetForm && (
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={presetInput}
              onChange={(e) => setPresetInput(e.target.value)}
              placeholder="Tên hồ sơ kênh..."
              aria-label="Tên hồ sơ kênh"
              className="flex-1 min-w-0 rounded-lg bg-white dark:bg-[#151821] border border-stone-300 dark:border-white/[0.12] px-2.5 py-1.5 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-orange-400"
            />
            <button
              type="button"
              onClick={() => {
                if (presetInput.trim()) {
                  onSavePreset(presetInput.trim());
                  setShowPresetForm(false);
                }
              }}
              className="px-3 py-1.5 text-xs font-semibold bg-orange-400 hover:bg-orange-300 text-stone-950 rounded-lg whitespace-nowrap cursor-pointer"
            >
              Xác nhận
            </button>
            <button
              type="button"
              onClick={() => setShowPresetForm(false)}
              className="px-2 py-1.5 text-xs text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 cursor-pointer"
            >
              Hủy
            </button>
          </div>
        )}

        {/* Smart Style Shuffle & Channel JSON Export/Import */}
        <div className="flex flex-wrap items-center gap-1.5">
          {onShuffleStyle && (
            <button
              type="button"
              onClick={onShuffleStyle}
              title="Phối nhanh bộ màu, khung hình và kiểu chữ đồng bộ chỉ với 1 lần bấm"
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-orange-100 dark:bg-orange-400/15 hover:bg-orange-200 dark:hover:bg-orange-400/25 border border-orange-300 dark:border-orange-400/35 text-orange-800 dark:text-orange-200 rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              <Shuffle className="w-3 h-3" />
              <span>Phối nhanh</span>
            </button>
          )}
          {lastShuffleLabel && onUndoShuffle && (
            <button
              type="button"
              onClick={onUndoShuffle}
              title={`Hoàn tác phối màu "${lastShuffleLabel}"`}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-white dark:bg-white/[0.06] hover:bg-stone-100 dark:hover:bg-white/[0.12] border border-stone-200 dark:border-white/[0.06] text-stone-700 dark:text-stone-200 rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              <Undo2 className="w-3 h-3 text-stone-600 dark:text-stone-300" />
              <span>Hoàn tác</span>
            </button>
          )}
          <div className="ml-auto flex items-center gap-1">
            {onExportPresetJson && (
              <button
                type="button"
                onClick={onExportPresetJson}
                title="Xuất cấu hình kênh hiện tại ra tệp .JSON để sao lưu hoặc chia sẻ"
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-white dark:bg-white/[0.05] hover:bg-stone-100 dark:hover:bg-white/[0.12] border border-stone-200 dark:border-white/[0.06] text-stone-700 dark:text-stone-300 rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                <span>Xuất JSON</span>
              </button>
            )}
            {onImportPresetJson && (
              <>
                <input
                  ref={presetJsonInputRef}
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      onImportPresetJson(file);
                    }
                    e.currentTarget.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => presetJsonInputRef.current?.click()}
                  title="Nhập cấu hình kênh từ tệp .JSON"
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-white dark:bg-white/[0.05] hover:bg-stone-100 dark:hover:bg-white/[0.12] border border-stone-200 dark:border-white/[0.06] text-stone-700 dark:text-stone-300 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Upload className="w-3 h-3 text-sky-600 dark:text-sky-400" />
                  <span>Nhập JSON</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Inspector Tabs */}
      <div
        role="tablist"
        aria-label="Bảng công cụ bên phải"
        className={`grid ${isPhotoMode ? 'grid-cols-2' : 'grid-cols-3'} gap-1 p-1.5 bg-[#FAF6F2]/70 dark:bg-[#0E1015] border-b border-stone-200/90 dark:border-white/[0.07] shrink-0`}
      >
        <button
          type="button"
          role="tab"
          aria-selected={effectiveRightTab === 'filters'}
          onClick={() => onTabChange('filters')}
          className={`px-2 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
            effectiveRightTab === 'filters'
              ? 'bg-orange-400 text-stone-950 font-semibold shadow-xs'
              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-200/60 dark:hover:bg-white/[0.04]'
          }`}
        >
          Tùy chỉnh
        </button>
        {!isPhotoMode && (
          <button
            type="button"
            role="tab"
            data-testid="right-tab-trending"
            aria-selected={effectiveRightTab === 'trending'}
            onClick={() => onTabChange('trending')}
            className={`px-2 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              effectiveRightTab === 'trending'
                ? 'bg-orange-400 text-stone-950 font-semibold shadow-xs'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-200/60 dark:hover:bg-white/[0.04]'
            }`}
          >
            Nhạc Trend
          </button>
        )}
        <button
          type="button"
          role="tab"
          aria-selected={effectiveRightTab === 'prompt'}
          onClick={() => onTabChange('prompt')}
          className={`px-2 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
            effectiveRightTab === 'prompt'
              ? 'bg-orange-400 text-stone-950 font-semibold shadow-xs'
              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-200/60 dark:hover:bg-white/[0.04]'
          }`}
        >
          Prompt AI
        </button>
      </div>

      {/* Sub-Category Navigation inside Tùy chỉnh */}
      {effectiveRightTab === 'filters' && (
        <div
          role="tablist"
          aria-label={isPhotoMode ? 'Nhóm tùy chỉnh ảnh' : 'Nhóm tùy chỉnh video'}
          className={`grid ${isPhotoMode ? 'grid-cols-3' : 'grid-cols-4'} gap-1 px-2.5 py-2 bg-orange-50/40 dark:bg-[#11141D] border-b border-stone-200/80 dark:border-white/[0.06] shrink-0`}
        >
          {(isPhotoMode
            ? [
                { id: 'frame' as const, label: 'Khung' },
                { id: 'text' as const, label: 'Hook & Chữ' },
                { id: 'color' as const, label: 'Màu sắc' },
              ]
            : [
                { id: 'frame' as const, label: 'Khung' },
                { id: 'text' as const, label: 'Hook & Chữ' },
                { id: 'color' as const, label: 'Màu sắc' },
                { id: 'optimize' as const, label: 'Tối ưu' },
              ]
          ).map((sub) => (
            <button
              key={sub.id}
              type="button"
              role="tab"
              aria-selected={effectiveSubTab === sub.id}
              onClick={() => setFilterSubTab(sub.id)}
              className={`px-1.5 py-1.5 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                effectiveSubTab === sub.id
                  ? 'bg-orange-100 dark:bg-orange-400/20 text-orange-800 dark:text-orange-200 font-semibold border border-orange-300 dark:border-orange-400/40'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-white/80 dark:hover:bg-white/[0.04]'
              }`}
            >
              {sub.label}
            </button>
          ))}
        </div>
      )}

      {/* Tab Content Area */}
      <div className="flex-1 overflow-y-auto p-4">
        {effectiveRightTab === 'filters' && effectiveSubTab === 'frame' && (
          <div className="flex flex-col gap-4">
            {/* Visual Aspect Ratio Picker */}
            <section className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                {isPhotoMode ? 'Khung hình bài đăng' : 'Khung hình chính'}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {(
                  [
                    {
                      key: '1:1' as const,
                      title: '1:1',
                      sub: isPhotoMode ? 'YT · FB Vuông' : 'Vuông 1:1',
                      boxClass: 'w-5 h-5',
                    },
                    {
                      key: '4:5' as const,
                      title: '4:5',
                      sub: 'FB Feed',
                      boxClass: 'w-4 h-5',
                    },
                    {
                      key: '9:16' as const,
                      title: '9:16',
                      sub: isPhotoMode ? 'Story · Reels' : 'TikTok · Reels',
                      boxClass: 'w-3.5 h-6',
                    },
                    {
                      key: '16:9' as const,
                      title: '16:9',
                      sub: 'YouTube',
                      boxClass: 'w-6 h-3.5',
                    },
                  ]
                ).map((item) => {
                  const selected = settings.aspectRatio === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      data-testid={`aspect-ratio-${item.key}`}
                      aria-pressed={selected}
                      onClick={() => onChange({ aspectRatio: item.key })}
                      className={`flex flex-col items-center justify-center gap-1 py-2 px-1.5 rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-orange-100/90 dark:bg-orange-400/15 border-orange-400 text-orange-800 dark:text-orange-200'
                          : 'bg-[#FAF6F2] dark:bg-[#0E1015] border-stone-200 dark:border-white/[0.08] text-stone-700 dark:text-stone-300 hover:border-orange-300 dark:hover:border-white/25'
                      }`}
                    >
                      <div className="h-6 flex items-center justify-center">
                        <span
                          aria-hidden="true"
                          className={`rounded-[2px] border-2 ${item.boxClass} ${
                            selected
                              ? 'border-orange-500 dark:border-orange-400 bg-orange-400/20'
                              : 'border-stone-400 dark:border-stone-500'
                          }`}
                        />
                      </div>
                      <span className="text-xs font-bold tabular-nums leading-none">
                        {item.title}
                      </span>
                      <span className="text-[10px] text-stone-500 dark:text-stone-400 leading-none whitespace-nowrap">
                        {item.sub}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <div className="h-px bg-stone-200 dark:bg-white/[0.07]" />

            {isPhotoMode && (
              <>
                <section className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                      Định dạng tệp ảnh xuất ra
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          {
                            key: 'png' as PhotoExportFormat,
                            label: 'PNG · Nét chữ tối đa',
                          },
                          {
                            key: 'jpeg' as PhotoExportFormat,
                            label: 'JPG · Gọn nhẹ đăng nhanh',
                          },
                        ]
                      ).map((fmtOpt) => {
                        const selected = (settings.photoExportFormat || 'png') === fmtOpt.key;
                        return (
                          <button
                            key={fmtOpt.key}
                            type="button"
                            data-testid={`photo-format-${fmtOpt.key}`}
                            aria-pressed={selected}
                            onClick={() => onChange({ photoExportFormat: fmtOpt.key })}
                            className={`py-2 px-2 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                              selected
                                ? 'bg-orange-100/90 dark:bg-orange-400/15 border-orange-400 text-orange-800 dark:text-orange-200 font-semibold'
                                : 'bg-[#FAF6F2] dark:bg-[#0E1015] border-stone-200 dark:border-white/[0.08] text-stone-700 dark:text-stone-300 hover:border-orange-300 dark:hover:border-white/25'
                            }`}
                          >
                            {fmtOpt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </section>
                <div className="h-px bg-stone-200 dark:bg-white/[0.07]" />
              </>
            )}

            {/* Export Quality & Layout Toggle */}
            <section className="flex flex-col gap-3">
              {!isPhotoMode && (
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                    Chất lượng xuất video
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      aria-pressed={(settings.exportQuality || '1080p') === '1080p'}
                      onClick={() => onChange({ exportQuality: '1080p' })}
                      className={`py-2 px-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        (settings.exportQuality || '1080p') === '1080p'
                          ? 'bg-orange-100/90 dark:bg-orange-400/15 border-orange-400 text-orange-800 dark:text-orange-200 font-semibold'
                          : 'bg-[#FAF6F2] dark:bg-[#0E1015] border-stone-200 dark:border-white/[0.08] text-stone-700 dark:text-stone-300 hover:border-orange-300 dark:hover:border-white/25'
                      }`}
                    >
                      1080p Sắc nét
                    </button>
                    <button
                      type="button"
                      aria-pressed={settings.exportQuality === '720p'}
                      onClick={() => onChange({ exportQuality: '720p' })}
                      className={`py-2 px-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        settings.exportQuality === '720p'
                          ? 'bg-orange-100/90 dark:bg-orange-400/15 border-orange-400 text-orange-800 dark:text-orange-200 font-semibold'
                          : 'bg-[#FAF6F2] dark:bg-[#0E1015] border-stone-200 dark:border-white/[0.08] text-stone-700 dark:text-stone-300 hover:border-orange-300 dark:hover:border-white/25'
                      }`}
                    >
                      720p Siêu nhanh
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                  {isPhotoMode ? 'Bố cục nền & khung ảnh' : 'Bố cục khung ảnh / video'}
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    aria-pressed={settings.layoutMode === 'fullscreen'}
                    onClick={() => onChange({ layoutMode: 'fullscreen' })}
                    className={`py-2 px-1.5 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      settings.layoutMode === 'fullscreen'
                        ? 'bg-orange-100/90 dark:bg-orange-400/15 border-orange-400 text-orange-800 dark:text-orange-200 font-semibold'
                        : 'bg-[#FAF6F2] dark:bg-[#0E1015] border-stone-200 dark:border-white/[0.08] text-stone-700 dark:text-stone-300 hover:border-orange-300 dark:hover:border-white/25'
                    }`}
                  >
                    Toàn màn hình
                  </button>
                  <button
                    type="button"
                    aria-pressed={settings.layoutMode === 'blur-frame'}
                    onClick={() => onChange({ layoutMode: 'blur-frame' })}
                    className={`py-2 px-1.5 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      settings.layoutMode === 'blur-frame'
                        ? 'bg-orange-100/90 dark:bg-orange-400/15 border-orange-400 text-orange-800 dark:text-orange-200 font-semibold'
                        : 'bg-[#FAF6F2] dark:bg-[#0E1015] border-stone-200 dark:border-white/[0.08] text-stone-700 dark:text-stone-300 hover:border-orange-300 dark:hover:border-white/25'
                    }`}
                  >
                    Khung nền mờ
                  </button>
                  <button
                    type="button"
                    aria-pressed={settings.layoutMode === 'quote-card'}
                    onClick={() => onChange({ layoutMode: 'quote-card' })}
                    className={`py-2 px-1.5 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      settings.layoutMode === 'quote-card'
                        ? 'bg-orange-100/90 dark:bg-orange-400/15 border-orange-400 text-orange-800 dark:text-orange-200 font-semibold'
                        : 'bg-[#FAF6F2] dark:bg-[#0E1015] border-stone-200 dark:border-white/[0.08] text-stone-700 dark:text-stone-300 hover:border-orange-300 dark:hover:border-white/25'
                    }`}
                  >
                    Thẻ tạp chí
                  </button>
                </div>
              </div>
            </section>

            {!isPhotoMode && (
              <>
                <div className="h-px bg-stone-200 dark:bg-white/[0.07]" />

                <section className="flex flex-col gap-3">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium text-stone-700 dark:text-stone-300">
                      Xuất kèm định dạng thứ 2 (1 lần bấm)
                    </span>
                    <select
                      value={settings.secondAspectRatio}
                      onChange={(e) =>
                        onChange({
                          secondAspectRatio: e.target.value as SecondAspectOption,
                        })
                      }
                      className="w-full rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] px-2.5 py-2 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-orange-400"
                    >
                      <option value="none">Không (Chỉ xuất 1 file)</option>
                      {(Object.keys(ASPECT_RATIOS) as AspectRatioKey[]).map((key) => (
                        <option key={key} value={key}>
                          {ASPECT_RATIOS[key].optionLabel}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex items-center justify-between gap-2 text-xs text-stone-800 dark:text-stone-200 cursor-pointer py-1">
                    <span>Tự xuất kèm Ảnh Bìa (_Thumbnail.jpg)</span>
                    <input
                      type="checkbox"
                      checked={settings.exportThumbnail}
                      onChange={(e) => onChange({ exportThumbnail: e.target.checked })}
                      className="w-4 h-4 accent-orange-400 cursor-pointer"
                    />
                  </label>
                </section>
              </>
            )}
          </div>
        )}

        {effectiveRightTab === 'filters' && effectiveSubTab === 'text' && (
          <div className="flex flex-col gap-4">
            {/* Subtitles Section First (Most tweaked) */}
            <section className="flex flex-col gap-2.5">
              <span className="text-xs font-semibold text-orange-700 dark:text-orange-300">
                {isPhotoMode ? 'Chữ trên ảnh & Vị trí' : 'Phụ đề & Vị trí chữ'}
              </span>

              {isPhotoMode ? (
                <label className="flex items-center justify-between text-xs text-stone-800 dark:text-stone-200 cursor-pointer py-0.5">
                  <span>Hiển thị Song Ngữ (Việt | Anh)</span>
                  <input
                    type="checkbox"
                    checked={settings.bilingualEnabled}
                    onChange={(e) => onChange({ bilingualEnabled: e.target.checked })}
                    className="w-4 h-4 accent-orange-400 cursor-pointer"
                  />
                </label>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      aria-pressed={settings.captionMode === 'karaoke'}
                      onClick={() => onChange({ captionMode: 'karaoke' })}
                      className={`py-2 px-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        settings.captionMode === 'karaoke'
                          ? 'bg-orange-100/90 dark:bg-orange-400/15 border-orange-400 text-orange-800 dark:text-orange-200 font-semibold'
                          : 'bg-[#FAF6F2] dark:bg-[#0E1015] border-stone-200 dark:border-white/[0.08] text-stone-700 dark:text-stone-300 hover:border-orange-300 dark:hover:border-white/25'
                      }`}
                    >
                      Karaoke từng chữ
                    </button>
                    <button
                      type="button"
                      aria-pressed={settings.captionMode === 'static'}
                      onClick={() => onChange({ captionMode: 'static' })}
                      className={`py-2 px-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        settings.captionMode === 'static'
                          ? 'bg-orange-100/90 dark:bg-orange-400/15 border-orange-400 text-orange-800 dark:text-orange-200 font-semibold'
                          : 'bg-[#FAF6F2] dark:bg-[#0E1015] border-stone-200 dark:border-white/[0.08] text-stone-700 dark:text-stone-300 hover:border-orange-300 dark:hover:border-white/25'
                      }`}
                    >
                      Tĩnh nguyên câu
                    </button>
                  </div>
                </>
              )}

              {!isPhotoMode && (
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-stone-500 dark:text-stone-400">Hiệu ứng chữ (Giữ chân 3s đầu)</span>
                    <span className="text-[11px] text-orange-700 dark:text-orange-300 font-medium">
                      {SUBTITLE_ANIMATIONS.find((a) => a.key === (settings.subtitleAnimation || 'none'))
                        ?.shortLabel ?? 'Mặc định'}
                    </span>
                  </div>
                  <div
                    role="group"
                    aria-label="Hiệu ứng chữ phụ đề"
                    className="grid grid-cols-2 sm:grid-cols-4 gap-1.5"
                  >
                    {SUBTITLE_ANIMATIONS.map((anim) => {
                      const selected = (settings.subtitleAnimation || 'none') === anim.key;
                      return (
                        <button
                          key={anim.key}
                          type="button"
                          title={anim.description}
                          aria-pressed={selected}
                          onClick={() => onChange({ subtitleAnimation: anim.key })}
                          className={`py-1.5 px-1.5 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            selected
                              ? 'bg-orange-100/90 dark:bg-orange-400/15 border-orange-400 text-orange-800 dark:text-orange-200 font-semibold'
                              : 'bg-[#FAF6F2] dark:bg-[#0E1015] border-stone-200 dark:border-white/[0.08] text-stone-700 dark:text-stone-300 hover:border-orange-300 dark:hover:border-white/25'
                          }`}
                        >
                          {anim.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {(() => {
                const activePreset =
                  SUBTITLE_PRESETS[settings.subtitlePreset] ?? SUBTITLE_PRESETS['gold-serif'];
                const activeSubFont = resolveElementFontSpec({
                  slot: 'subtitle',
                  settings,
                  preferBold: activePreset.bold,
                  preferItalic: false,
                });
                const leadWord = activePreset.uppercase ? 'TÂM' : 'Tâm';
                const highlightWord = activePreset.uppercase ? 'BÌNH AN' : 'bình an';
                return (
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-stone-500 dark:text-stone-400">Bộ màu &amp; Kiểu chữ phụ đề</span>
                    <div className="flex items-center gap-2">
                      <select
                        aria-label="Màu sắc và Font chữ phụ đề"
                        value={settings.subtitlePreset}
                        onChange={(e) =>
                          onChange({
                            subtitlePreset: e.target.value as SubtitlePresetKey,
                          })
                        }
                        className="flex-1 min-w-0 rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] px-2.5 py-2 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-orange-400"
                      >
                        {(Object.keys(SUBTITLE_PRESETS) as SubtitlePresetKey[]).map((key) => (
                          <option key={key} value={key}>
                            {SUBTITLE_PRESETS[key].label}
                          </option>
                        ))}
                      </select>
                      <div
                        data-testid="subtitle-preset-sample"
                        title="Chữ mẫu hiển thị thực tế trên video"
                        className={`shrink-0 px-2.5 py-1.5 rounded-lg border text-xs leading-tight whitespace-nowrap select-none ${
                          settings.subtitleBoxStyle === 'gold-outline'
                            ? 'bg-[#0B0F17] border-orange-400/80'
                            : settings.subtitleBoxStyle === 'frost-glass'
                            ? 'bg-stone-900/90 border-white/25'
                            : settings.subtitleBoxStyle === 'dark-pill'
                            ? 'bg-black/85 border-white/10'
                            : 'bg-[#090D14] border-stone-300 dark:border-white/[0.12]'
                        }`}
                        style={{
                          fontFamily: activeSubFont.fontFamily,
                          fontWeight: activeSubFont.weight,
                          textShadow: '0 1px 2px rgba(0,0,0,0.95)',
                        }}
                      >
                        <span style={{ color: activePreset.baseColor }}>{leadWord} </span>
                        <span style={{ color: activePreset.keywordColor }}>{highlightWord}</span>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Per-Element Vietnamese & English Font Customization */}
              <div
                data-testid="video-fonts-section"
                className="flex flex-col gap-2 pt-2 border-t border-stone-200 dark:border-white/[0.06]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-stone-800 dark:text-stone-200 whitespace-nowrap">
                    Font từng phần
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      aria-expanded={showFontGallery}
                      onClick={() => {
                        const next = !showFontGallery;
                        setShowFontGallery(next);
                        if (next) {
                          void ensureAllCatalogFontsLoaded();
                        }
                      }}
                      className={`px-2 py-0.5 rounded text-[11px] font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                        showFontGallery
                          ? 'bg-orange-100 dark:bg-orange-400/20 border-orange-400 text-orange-800 dark:text-orange-200'
                          : 'bg-[#FAF6F2] dark:bg-white/[0.05] border-stone-200 dark:border-white/[0.1] text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
                      }`}
                    >
                      {showFontGallery ? 'Ẩn chữ mẫu' : 'Bảng chữ mẫu'}
                    </button>
                    {(settings.subtitleFont !== 'auto' ||
                      settings.englishFont !== 'auto' ||
                      settings.hookFont !== 'auto' ||
                      settings.authorFont !== 'auto' ||
                      settings.chromeFont !== 'auto') && (
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            subtitleFont: 'auto',
                            englishFont: 'auto',
                            hookFont: 'auto',
                            authorFont: 'auto',
                            chromeFont: 'auto',
                          })
                        }
                        className="text-[11px] font-medium text-orange-700 dark:text-orange-300 hover:underline underline-offset-2 whitespace-nowrap cursor-pointer"
                      >
                        Đặt lại mẫu
                      </button>
                    )}
                  </div>
                </div>

                {showFontGallery && (
                  <div
                    data-testid="font-sample-gallery"
                    className="flex flex-col gap-2 p-2.5 rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1]"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] text-stone-500 dark:text-stone-400">Áp dụng cho:</span>
                      <div className="flex items-center gap-1 flex-wrap justify-end">
                        {(
                          [
                            { slot: 'subtitle' as const, label: 'Việt' },
                            { slot: 'english' as const, label: 'Anh' },
                            { slot: 'hook' as const, label: 'Hook' },
                            { slot: 'author' as const, label: 'Tác giả' },
                            { slot: 'chrome' as const, label: 'Kênh' },
                          ] as const
                        ).map((t) => (
                          <button
                            key={t.slot}
                            type="button"
                            onClick={() => setGallerySlot(t.slot)}
                            className={`px-1.5 py-0.5 rounded text-[11px] font-medium border cursor-pointer transition-colors ${
                              gallerySlot === t.slot
                                ? 'bg-orange-100 dark:bg-orange-400/20 border-orange-400 text-orange-800 dark:text-orange-200'
                                : 'bg-white dark:bg-[#151821] border-stone-200 dark:border-white/[0.08] text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="max-h-48 overflow-y-auto flex flex-col gap-1 pr-0.5">
                      {customFonts.length > 0 && (
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400 px-1 pt-1">
                            Font cá nhân trong máy (Offline 100%)
                          </span>
                          {customFonts.map((cf) => {
                            const fieldMap = {
                              subtitle: 'subtitleFont',
                              english: 'englishFont',
                              hook: 'hookFont',
                              author: 'authorFont',
                              chrome: 'chromeFont',
                            } as const;
                            const targetField = fieldMap[gallerySlot];
                            const cfKey = toCustomFontKey(cf.id);
                            const isSelected = (settings[targetField] || 'auto') === cfKey;
                            const preview = getSlotSamplePreview(gallerySlot);
                            return (
                              <button
                                key={cf.id}
                                type="button"
                                onClick={() => onChange({ [targetField]: cfKey })}
                                className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-md border text-left transition-colors cursor-pointer ${
                                  isSelected
                                    ? 'bg-orange-100 dark:bg-orange-400/15 border-orange-400 text-orange-900 dark:text-orange-200'
                                    : 'bg-white dark:bg-[#151821] border-stone-200 dark:border-white/[0.06] text-stone-800 dark:text-stone-200 hover:border-orange-300 dark:hover:border-white/25'
                                }`}
                              >
                                <span className="text-[11px] text-emerald-700 dark:text-emerald-300 truncate max-w-[115px] shrink-0">
                                  {cf.displayName}
                                </span>
                                <span
                                  className="text-xs text-stone-900 dark:text-stone-100 truncate"
                                  style={{
                                    fontFamily: `"${cf.familyName}", "Plus Jakarta Sans", sans-serif`,
                                    fontWeight: '700',
                                  }}
                                >
                                  {preview.bilingualText}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                      {groupedFonts.map((grp) => (
                        <div key={grp.category} className="flex flex-col gap-1">
                          <span className="text-[10px] font-semibold uppercase tracking-wide text-stone-500 px-1 pt-1">
                            {grp.label}
                          </span>
                          {grp.fonts.map((font) => {
                            const fieldMap = {
                              subtitle: 'subtitleFont',
                              english: 'englishFont',
                              hook: 'hookFont',
                              author: 'authorFont',
                              chrome: 'chromeFont',
                            } as const;
                            const targetField = fieldMap[gallerySlot];
                            const currentKey = settings[targetField] || 'auto';
                            const isSelected = currentKey === font.key;
                            const fontName = font.label.split(' — ')[0];
                            const preview = getSlotSamplePreview(gallerySlot);
                            const isOfflineBundled = OFFLINE_BUNDLED_FONT_KEYS.has(font.key);
                            return (
                              <button
                                key={font.key}
                                type="button"
                                onClick={() => onChange({ [targetField]: font.key })}
                                className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-md border text-left transition-colors cursor-pointer ${
                                  isSelected
                                    ? 'bg-orange-100 dark:bg-orange-400/15 border-orange-400 text-orange-900 dark:text-orange-200'
                                    : 'bg-white dark:bg-[#151821] border-stone-200 dark:border-white/[0.06] text-stone-800 dark:text-stone-200 hover:border-orange-300 dark:hover:border-white/25'
                                }`}
                              >
                                <span className="inline-flex items-center gap-1 min-w-0 max-w-[130px] shrink-0">
                                  <span className="text-[11px] text-stone-600 dark:text-stone-400 truncate">
                                    {fontName}
                                  </span>
                                  {isOfflineBundled && (
                                    <span className="text-[9px] text-emerald-700 dark:text-emerald-400 font-medium shrink-0">
                                      · Offline
                                    </span>
                                  )}
                                </span>
                                <span
                                  className="text-xs text-stone-900 dark:text-stone-100 truncate"
                                  style={{
                                    fontFamily: font.cssFamily,
                                    fontWeight: font.boldWeight,
                                    fontStyle:
                                      (gallerySlot === 'english' || gallerySlot === 'author') &&
                                      font.supportsItalic
                                        ? 'italic'
                                        : 'normal',
                                  }}
                                >
                                  {preview.bilingualText}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {onUploadCustomFont && (
                  <div className="flex flex-col gap-1.5 rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.07] px-2.5 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-stone-700 dark:text-stone-300">
                        Font Offline từ máy (.ttf / .otf / .woff2)
                      </span>
                      <input
                        ref={customFontInputRef}
                        type="file"
                        multiple
                        accept=".ttf,.otf,.woff,.woff2"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files && e.target.files.length > 0) {
                            onUploadCustomFont(e.target.files);
                          }
                          e.currentTarget.value = '';
                        }}
                      />
                      <button
                        type="button"
                        data-testid="upload-custom-font-btn"
                        onClick={() => customFontInputRef.current?.click()}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-emerald-50 dark:bg-white/[0.06] hover:bg-emerald-100 dark:hover:bg-white/[0.14] text-emerald-800 dark:text-emerald-300 rounded border border-emerald-300 dark:border-emerald-500/30 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Upload className="w-3 h-3" />
                        <span>Nạp font</span>
                      </button>
                    </div>
                    {customFonts.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {customFonts.map((cf) => (
                          <div
                            key={cf.id}
                            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-white dark:bg-[#151821] border border-stone-200 dark:border-white/[0.1] text-[11px] text-stone-800 dark:text-stone-200"
                          >
                            <span
                              className="truncate max-w-[120px]"
                              style={{
                                fontFamily: `"${cf.familyName}", sans-serif`,
                              }}
                            >
                              {cf.displayName}
                            </span>
                            {onDeleteCustomFont && (
                              <button
                                type="button"
                                aria-label={`Xóa font ${cf.displayName}`}
                                onClick={() => onDeleteCustomFont(cf.id)}
                                className="text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2">
                  {(
                    [
                      {
                        slot: 'subtitle' as const,
                        field: 'subtitleFont' as const,
                        label: 'Phụ đề Tiếng Việt (Chính)',
                        ariaLabel: 'Font chữ phụ đề Tiếng Việt',
                        value: settings.subtitleFont || 'auto',
                      },
                      {
                        slot: 'english' as const,
                        field: 'englishFont' as const,
                        label: 'Phụ đề Tiếng Anh (Song ngữ)',
                        ariaLabel: 'Font chữ phụ đề Tiếng Anh',
                        value: settings.englishFont || 'auto',
                      },
                      {
                        slot: 'hook' as const,
                        field: 'hookFont' as const,
                        label: 'Tiêu đề Hook đầu video',
                        ariaLabel: 'Font chữ tiêu đề Hook',
                        value: settings.hookFont || 'auto',
                      },
                      {
                        slot: 'author' as const,
                        field: 'authorFont' as const,
                        label: 'Nguồn tác giả dưới phụ đề',
                        ariaLabel: 'Font chữ nguồn tác giả',
                        value: settings.authorFont || 'auto',
                      },
                      {
                        slot: 'chrome' as const,
                        field: 'chromeFont' as const,
                        label: 'Watermark, Series & Đoạn kết CTA',
                        ariaLabel: 'Font chữ Watermark và CTA',
                        value: settings.chromeFont || 'auto',
                      },
                    ] as const
                  ).map((item) => {
                    const resolvedFont = resolveElementFontSpec({
                      slot: item.slot,
                      settings,
                    });
                    const sample = getSlotSamplePreview(item.slot);
                    return (
                      <div key={item.field} className="flex flex-col gap-1">
                        <span className="text-[11px] text-stone-500 dark:text-stone-400">{item.label}</span>
                        <div className="flex items-center gap-2">
                          <select
                            aria-label={item.ariaLabel}
                            value={item.value}
                            onChange={(e) =>
                              onChange({
                                [item.field]: e.target.value as VideoFontKey,
                              })
                            }
                            className="flex-1 min-w-0 rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] px-2 py-1.5 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-orange-400"
                          >
                            <option value="auto">Mặc định theo mẫu đang chọn</option>
                            {customFonts.length > 0 && (
                              <optgroup label="Font cá nhân trong máy (Offline)">
                                {customFonts.map((cf) => (
                                  <option key={cf.id} value={toCustomFontKey(cf.id)}>
                                    {cf.displayName} (Offline)
                                  </option>
                                ))}
                              </optgroup>
                            )}
                            {groupedFonts.map((grp) => (
                              <optgroup key={grp.category} label={grp.label}>
                                {grp.fonts.map((font) => (
                                  <option key={font.key} value={font.key}>
                                    {font.label}
                                  </option>
                                ))}
                              </optgroup>
                            ))}
                          </select>
                          <div
                            data-testid={`font-sample-${item.field}`}
                            title={`Chữ mẫu: ${sample.bilingualText}`}
                            className="shrink-0 w-[110px] px-2 py-1.5 rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] text-center text-xs leading-tight text-orange-800 dark:text-orange-200 truncate select-none"
                            style={{
                              fontFamily: resolvedFont.fontFamily,
                              fontWeight: resolvedFont.weight,
                              fontStyle: resolvedFont.style,
                            }}
                          >
                            {sample.shortText}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1">
                  <span className="text-xs text-stone-500 dark:text-stone-400">Hộp nền chữ</span>
                  <select
                    aria-label="Kiểu hộp nền phụ đề"
                    value={settings.subtitleBoxStyle || 'none'}
                    onChange={(e) =>
                      onChange({
                        subtitleBoxStyle: e.target.value as SubtitleBoxStyleKey,
                      })
                    }
                    className="w-full rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] px-2 py-1.5 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-orange-400"
                  >
                    {SUBTITLE_BOX_STYLES.map((sb) => (
                      <option key={sb.key} value={sb.key}>
                        {sb.label}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-1 text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                    <label htmlFor="subtitle-px-input">Cỡ chữ (px)</label>
                    <div className="flex items-center gap-1">
                      <input
                        id="subtitle-px-input"
                        data-testid="subtitle-font-px-input"
                        type="number"
                        min={SUBTITLE_FONT_PX_MIN}
                        max={SUBTITLE_FONT_PX_MAX}
                        step={1}
                        aria-label="Cỡ chữ phụ đề (px)"
                        value={subPxDraft}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setSubPxDraft(raw);
                          const num = Number.parseFloat(raw);
                          if (
                            Number.isFinite(num) &&
                            num >= SUBTITLE_FONT_PX_MIN &&
                            num <= SUBTITLE_FONT_PX_MAX
                          ) {
                            const nextPx = clampSubtitleFontPx(num, currentSubtitlePx);
                            const baseRatio =
                              SUBTITLE_PRESETS[settings.subtitlePreset]?.fontSizeRatio ?? 54;
                            onChange({
                              subtitleFontSizePx: nextPx,
                              subtitleScale: Number((nextPx / baseRatio).toFixed(3)),
                            });
                          }
                        }}
                        onBlur={() => {
                          const num = Number.parseFloat(subPxDraft);
                          const committed = Number.isFinite(num)
                            ? clampSubtitleFontPx(num, currentSubtitlePx)
                            : currentSubtitlePx;
                          const baseRatio =
                            SUBTITLE_PRESETS[settings.subtitlePreset]?.fontSizeRatio ?? 54;
                          onChange({
                            subtitleFontSizePx: committed,
                            subtitleScale: Number((committed / baseRatio).toFixed(3)),
                          });
                          setSubPxDraft(String(committed));
                        }}
                        className="w-12 rounded-md bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.12] px-1 py-0.5 text-right text-xs font-mono text-orange-700 dark:text-orange-300 tabular-nums focus:outline-none focus:border-orange-400"
                      />
                      <span className="text-[11px] font-mono text-stone-500 dark:text-stone-400">px</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    data-testid="subtitle-font-px-slider"
                    aria-label="Thanh kéo cỡ chữ phụ đề (px)"
                    min={SUBTITLE_FONT_PX_MIN}
                    max={SUBTITLE_FONT_PX_MAX}
                    step={1}
                    value={currentSubtitlePx}
                    onChange={(e) => {
                      const nextPx = clampSubtitleFontPx(Number(e.target.value), currentSubtitlePx);
                      const baseRatio =
                        SUBTITLE_PRESETS[settings.subtitlePreset]?.fontSizeRatio ?? 54;
                      onChange({
                        subtitleFontSizePx: nextPx,
                        subtitleScale: Number((nextPx / baseRatio).toFixed(3)),
                      });
                    }}
                    className="accent-orange-400 cursor-pointer mt-1.5"
                  />
                </div>
              </div>

              {isPhotoMode && (
                <div className="flex flex-col gap-1.5 pt-1">
                  <div className="flex items-center justify-between gap-2 text-xs text-stone-600 dark:text-stone-300 tabular-nums">
                    <div className="flex items-center gap-1.5">
                      <label htmlFor="subtitle-line-height-px-input" className="font-medium text-stone-800 dark:text-stone-200">
                        Giãn dòng phụ đề (px)
                      </label>
                      {hasCustomLineHeight && (
                        <button
                          type="button"
                          data-testid="subtitle-line-height-auto-btn"
                          onClick={() => onChange({ subtitleLineHeightPx: undefined })}
                          className="px-1.5 py-0.5 rounded border border-stone-200 dark:border-white/[0.1] bg-[#FAF6F2] dark:bg-[#0E1015] text-[10px] font-medium text-stone-600 dark:text-stone-300 hover:text-orange-700 dark:hover:text-orange-300 hover:border-orange-300 cursor-pointer transition-colors"
                        >
                          Mặc định
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <input
                        id="subtitle-line-height-px-input"
                        data-testid="subtitle-line-height-px-input"
                        type="number"
                        min={SUBTITLE_LINE_HEIGHT_PX_MIN}
                        max={SUBTITLE_LINE_HEIGHT_PX_MAX}
                        step={1}
                        aria-label="Giãn dòng phụ đề (px)"
                        value={subLhPxDraft}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setSubLhPxDraft(raw);
                          const num = Number.parseFloat(raw);
                          if (
                            Number.isFinite(num) &&
                            num >= SUBTITLE_LINE_HEIGHT_PX_MIN &&
                            num <= SUBTITLE_LINE_HEIGHT_PX_MAX
                          ) {
                            onChange({
                              subtitleLineHeightPx: clampSubtitleLineHeightPx(
                                num,
                                currentSubtitleLineHeightPx
                              ),
                            });
                          }
                        }}
                        onBlur={() => {
                          const num = Number.parseFloat(subLhPxDraft);
                          const committed = Number.isFinite(num)
                            ? clampSubtitleLineHeightPx(num, currentSubtitleLineHeightPx)
                            : currentSubtitleLineHeightPx;
                          onChange({ subtitleLineHeightPx: committed });
                          setSubLhPxDraft(String(committed));
                        }}
                        className="w-14 rounded-md bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.12] px-1.5 py-1 text-right text-xs font-mono text-orange-700 dark:text-orange-300 tabular-nums focus:outline-none focus:border-orange-400"
                      />
                      <span className="text-xs font-mono text-stone-500 dark:text-stone-400">px</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    data-testid="subtitle-line-height-px-slider"
                    aria-label="Thanh kéo giãn dòng phụ đề (px)"
                    min={SUBTITLE_LINE_HEIGHT_PX_MIN}
                    max={SUBTITLE_LINE_HEIGHT_PX_MAX}
                    step={1}
                    value={currentSubtitleLineHeightPx}
                    onChange={(e) =>
                      onChange({
                        subtitleLineHeightPx: clampSubtitleLineHeightPx(
                          Number(e.target.value),
                          currentSubtitleLineHeightPx
                        ),
                      })
                    }
                    className="accent-orange-400 cursor-pointer"
                  />
                </div>
              )}

              {/* Subtitle Y Coordinate */}
              <div className="flex flex-col gap-1.5 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="subtitle-y-number" className="text-xs font-medium text-stone-800 dark:text-stone-200">
                    Vị trí phụ đề (Tọa độ Y)
                  </label>
                  <div className="flex items-center gap-1">
                    <input
                      id="subtitle-y-number"
                      type="number"
                      min={15}
                      max={90}
                      step={1}
                      aria-label="Tọa độ Y phụ đề (%)"
                      value={subYDraft}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setSubYDraft(raw);
                        const num = Number.parseFloat(raw);
                        if (Number.isFinite(num) && num >= 15 && num <= 90) {
                          onChange({ subtitleY: clampSubtitleY(num / 100) });
                        }
                      }}
                      onBlur={() => {
                        const num = Number.parseFloat(subYDraft);
                        const committed = Number.isFinite(num)
                          ? clampSubtitleY(num / 100)
                          : clampSubtitleY(settings.subtitleY);
                        onChange({ subtitleY: committed });
                        setSubYDraft(String(Math.round(committed * 100)));
                      }}
                      className="w-14 rounded-md bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.12] px-1.5 py-1 text-right text-xs font-mono text-orange-700 dark:text-orange-300 tabular-nums focus:outline-none focus:border-orange-400"
                    />
                    <span className="text-xs text-stone-500 dark:text-stone-400">%</span>
                  </div>
                </div>
                <input
                  type="range"
                  aria-label="Thanh kéo tọa độ Y phụ đề"
                  min={15}
                  max={90}
                  step={1}
                  value={Math.round(clampSubtitleY(settings.subtitleY) * 100)}
                  onChange={(e) =>
                    onChange({ subtitleY: clampSubtitleY(Number(e.target.value) / 100) })
                  }
                  className="accent-orange-400 cursor-pointer"
                />
                <div className="grid grid-cols-4 gap-1">
                  {[
                    { label: 'Trên 25%', y: 0.25 },
                    { label: 'Giữa 50%', y: 0.5 },
                    { label: 'Chuẩn 72%', y: 0.72 },
                    { label: 'Thấp 82%', y: 0.82 },
                  ].map((presetY) => {
                    const active = Math.abs(clampSubtitleY(settings.subtitleY) - presetY.y) < 0.015;
                    return (
                      <button
                        key={presetY.y}
                        type="button"
                        onClick={() => onChange({ subtitleY: presetY.y })}
                        className={`px-1 py-1 rounded text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-orange-100/90 dark:bg-orange-400/20 border-orange-400 text-orange-800 dark:text-orange-200 font-semibold'
                            : 'bg-[#FAF6F2] dark:bg-[#0E1015] border-stone-200 dark:border-white/[0.08] text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                        }`}
                      >
                        {presetY.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            <div className="h-px bg-stone-200 dark:bg-white/[0.07]" />

            {/* Hook Section */}
            <section className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="hook-input" className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                  {isPhotoMode
                    ? 'Tiêu đề Hook trên ảnh'
                    : settings.hookAlwaysVisible
                    ? 'Tiêu đề Hook (Tĩnh suốt video)'
                    : `Tiêu đề Hook (${settings.hookDuration.toFixed(1)}s đầu)`}
                </label>
                <input
                  type="checkbox"
                  aria-label="Bật câu Hook đầu video"
                  checked={settings.hookEnabled}
                  onChange={(e) => onChange({ hookEnabled: e.target.checked })}
                  className="w-4 h-4 accent-orange-400 cursor-pointer"
                />
              </div>

              <input
                id="hook-input"
                type="text"
                value={settings.hookText}
                disabled={!settings.hookEnabled}
                onChange={(e) => onChange({ hookText: e.target.value })}
                placeholder="VD: ĐỪNG BỎ QUA NẾU BẠN ĐANG MỆT MỎI..."
                className="w-full rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] px-2.5 py-2 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-orange-400 disabled:opacity-45"
              />

              <div className="grid grid-cols-2 gap-1.5">
                {HOOK_STYLES.map((hs) => {
                  const selected = settings.hookStyle === hs.key;
                  return (
                    <button
                      key={hs.key}
                      type="button"
                      disabled={!settings.hookEnabled}
                      aria-pressed={selected}
                      onClick={() => onChange({ hookStyle: hs.key })}
                      className={`flex flex-col items-center justify-center gap-1 rounded-lg border px-2 py-2 text-center transition-colors cursor-pointer disabled:opacity-45 ${
                        selected
                          ? 'bg-orange-100/90 dark:bg-orange-400/15 border-orange-400'
                          : 'bg-[#FAF6F2] dark:bg-[#0E1015] border-stone-200 dark:border-white/[0.07] hover:border-orange-300 dark:hover:border-white/25'
                      }`}
                    >
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-extrabold border leading-tight ${hs.badgeBg} ${hs.badgeText} ${hs.badgeBorder}`}
                      >
                        TIÊU ĐỀ HOOK
                      </span>
                      <span className="text-[11px] text-stone-700 dark:text-stone-300 leading-tight">
                        {hs.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-1 text-[11px] text-stone-500 dark:text-stone-400 tabular-nums">
                    <label htmlFor="hook-px-input">Cỡ chữ Hook</label>
                    <div className="flex items-center gap-0.5">
                      <input
                        id="hook-px-input"
                        data-testid="hook-font-px-input"
                        type="number"
                        min={HOOK_FONT_PX_MIN}
                        max={HOOK_FONT_PX_MAX}
                        step={1}
                        disabled={!settings.hookEnabled}
                        aria-label="Cỡ chữ tiêu đề Hook (px)"
                        value={hookPxDraft}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setHookPxDraft(raw);
                          const num = Number.parseFloat(raw);
                          if (
                            Number.isFinite(num) &&
                            num >= HOOK_FONT_PX_MIN &&
                            num <= HOOK_FONT_PX_MAX
                          ) {
                            const nextPx = clampHookFontPx(num, currentHookPx);
                            onChange({
                              hookFontSizePx: nextPx,
                              hookScale: Number((nextPx / 44).toFixed(3)),
                            });
                          }
                        }}
                        onBlur={() => {
                          const num = Number.parseFloat(hookPxDraft);
                          const committed = Number.isFinite(num)
                            ? clampHookFontPx(num, currentHookPx)
                            : currentHookPx;
                          onChange({
                            hookFontSizePx: committed,
                            hookScale: Number((committed / 44).toFixed(3)),
                          });
                          setHookPxDraft(String(committed));
                        }}
                        className="w-11 rounded-md bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.12] px-1 py-0.5 text-right text-[11px] font-mono text-orange-700 dark:text-orange-300 tabular-nums focus:outline-none focus:border-orange-400 disabled:opacity-45"
                      />
                      <span className="text-[10px] font-mono text-stone-500 dark:text-stone-400">px</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    data-testid="hook-font-px-slider"
                    aria-label="Thanh kéo cỡ chữ Hook (px)"
                    min={HOOK_FONT_PX_MIN}
                    max={HOOK_FONT_PX_MAX}
                    step={1}
                    disabled={!settings.hookEnabled}
                    value={currentHookPx}
                    onChange={(e) => {
                      const nextPx = clampHookFontPx(Number(e.target.value), currentHookPx);
                      onChange({
                        hookFontSizePx: nextPx,
                        hookScale: Number((nextPx / 44).toFixed(3)),
                      });
                    }}
                    className="accent-orange-400 cursor-pointer disabled:opacity-45 mt-0.5"
                  />
                </div>

                <label className="flex flex-col gap-1">
                  <span className="flex justify-between text-[11px] text-stone-500 dark:text-stone-400 tabular-nums">
                    <span>Vị trí Hook (Y)</span>
                    <span className="text-orange-700 dark:text-orange-300 font-mono">
                      {Math.round(clampHookY(settings.hookY) * 100)}%
                    </span>
                  </span>
                  <input
                    type="range"
                    aria-label="Tọa độ dọc Hook (Y)"
                    min={6}
                    max={85}
                    step={1}
                    disabled={!settings.hookEnabled}
                    value={Math.round(clampHookY(settings.hookY) * 100)}
                    onChange={(e) =>
                      onChange({ hookY: clampHookY(Number(e.target.value) / 100) })
                    }
                    className="accent-orange-400 cursor-pointer disabled:opacity-45"
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-1">
                {(
                  [
                    { key: 'top', label: 'Trên 11%', y: 0.11 },
                    { key: 'upper-mid', label: '1/3 22%', y: 0.22 },
                    { key: 'center', label: 'Giữa 44%', y: 0.44 },
                  ] as Array<{ key: HookPositionKey; label: string; y: number }>
                ).map((presetHook) => {
                  const active = Math.abs(clampHookY(settings.hookY) - presetHook.y) < 0.015;
                  return (
                    <button
                      key={presetHook.key}
                      type="button"
                      disabled={!settings.hookEnabled}
                      onClick={() =>
                        onChange({
                          hookPosition: presetHook.key,
                          hookY: presetHook.y,
                        })
                      }
                      className={`px-1.5 py-1 rounded text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap disabled:opacity-45 ${
                        active
                          ? 'bg-orange-100/90 dark:bg-orange-400/20 border-orange-400 text-orange-800 dark:text-orange-200 font-semibold'
                          : 'bg-[#FAF6F2] dark:bg-[#0E1015] border-stone-200 dark:border-white/[0.08] text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                      }`}
                    >
                      {presetHook.label}
                    </button>
                  );
                })}
              </div>

              {!isPhotoMode && (
                <label className="flex items-center justify-between gap-2 text-xs text-stone-700 dark:text-stone-300 cursor-pointer">
                  <span>Cố định Tiêu đề Hook suốt video</span>
                  <input
                    type="checkbox"
                    aria-label="Cố định Tiêu đề Hook tĩnh suốt video"
                    disabled={!settings.hookEnabled}
                    checked={settings.hookAlwaysVisible}
                    onChange={(e) => onChange({ hookAlwaysVisible: e.target.checked })}
                    className="w-4 h-4 accent-orange-400 cursor-pointer disabled:opacity-45"
                  />
                </label>
              )}

              {/* Author Attribution Toggle & Input */}
              <div className="pt-1 border-t border-stone-200 dark:border-white/[0.06] flex flex-col gap-1.5">
                <label className="flex items-center justify-between gap-2 text-xs font-medium text-stone-800 dark:text-stone-200 cursor-pointer">
                  <span>Hiện nguồn tác giả dưới phụ đề</span>
                  <input
                    type="checkbox"
                    aria-label="Hiện nguồn tác giả"
                    checked={settings.authorAttributionEnabled}
                    onChange={(e) =>
                      onChange({ authorAttributionEnabled: e.target.checked })
                    }
                    className="w-4 h-4 accent-orange-400 cursor-pointer"
                  />
                </label>
                <input
                  type="text"
                  aria-label="Tên tác giả hoặc nguồn trích dẫn"
                  value={settings.authorText}
                  disabled={!settings.authorAttributionEnabled}
                  onChange={(e) => onChange({ authorText: e.target.value })}
                  placeholder="— Cổ nhân"
                  className="w-full rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] px-2.5 py-1.5 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-orange-400 disabled:opacity-45"
                />
              </div>
            </section>

            <div className="h-px bg-stone-200 dark:bg-white/[0.07]" />

            {/* Watermark & CTA Outro */}
            <section className="flex flex-col gap-2.5 pb-2">
              <div className="flex flex-col gap-1.5">
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex flex-col gap-1">
                    <span className="text-xs text-stone-500 dark:text-stone-400">Watermark kênh</span>
                    <input
                      type="text"
                      value={settings.watermarkText}
                      onChange={(e) => onChange({ watermarkText: e.target.value })}
                      placeholder="@TenKenh"
                      className="w-full rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] px-2.5 py-1.5 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-orange-400"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-xs text-stone-500 dark:text-stone-400">Vị trí Watermark</span>
                    <select
                      aria-label="Vị trí Watermark"
                      disabled={!settings.watermarkText.trim()}
                      value={settings.watermarkPosition}
                      onChange={(e) => {
                        const nextPos = e.target.value as WatermarkPositionKey;
                        if (nextPos === 'custom') {
                          onChange({
                            watermarkPosition: 'custom',
                            watermarkX: clampWatermarkX(settings.watermarkX, 0.5),
                            watermarkY: clampWatermarkY(settings.watermarkY, 0.95),
                          });
                        } else {
                          onChange({ watermarkPosition: nextPos });
                        }
                      }}
                      className="w-full rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] px-2 py-1.5 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-orange-400 disabled:opacity-45"
                    >
                      {WATERMARK_POSITIONS.map((wp) => (
                        <option key={wp.key} value={wp.key}>
                          {wp.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {settings.watermarkText.trim() && (
                  <div className="flex items-center justify-between gap-2 text-[11px] text-stone-500 dark:text-stone-400 px-0.5">
                    {settings.watermarkPosition === 'custom' ? (
                      <>
                        <span data-testid="watermark-custom-coords" className="font-mono text-sky-700 dark:text-sky-300 tabular-nums">
                          Vị trí kéo thả: X {Math.round(clampWatermarkX(settings.watermarkX) * 100)}% · Y{' '}
                          {Math.round(clampWatermarkY(settings.watermarkY) * 100)}%
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onChange({
                              watermarkPosition: 'bottom-center',
                              watermarkX: 0.5,
                              watermarkY: 0.95,
                            })
                          }
                          className="text-orange-700 dark:text-orange-300 hover:underline font-medium cursor-pointer whitespace-nowrap"
                        >
                          Đặt lại mặc định
                        </button>
                      </>
                    ) : (
                      <span>Mẹo: Kéo thả trực tiếp Watermark trên video xem trước.</span>
                    )}
                  </div>
                )}
              </div>

              {!isPhotoMode && (
                <>
                  <label className="flex items-center justify-between gap-2 text-xs font-medium text-stone-800 dark:text-stone-200 pt-1 cursor-pointer">
                    <span>Đoạn kết kêu gọi Follow / Lưu (2.7s cuối)</span>
                    <input
                      type="checkbox"
                      checked={settings.ctaEnabled}
                      onChange={(e) => onChange({ ctaEnabled: e.target.checked })}
                      className="w-4 h-4 accent-orange-400 cursor-pointer"
                    />
                  </label>
                  <textarea
                    rows={2}
                    aria-label="Nội dung đoạn kết CTA"
                    value={settings.ctaText}
                    disabled={!settings.ctaEnabled}
                    onChange={(e) => onChange({ ctaText: e.target.value })}
                    className="w-full rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] px-2.5 py-2 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-orange-400 disabled:opacity-45 resize-none"
                  />
                </>
              )}
            </section>
          </div>
        )}

        {effectiveRightTab === 'filters' && effectiveSubTab === 'color' && (
          <div className="flex flex-col gap-4">
            {/* Visual Color Mood Grid */}
            <section className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                Bộ màu tâm trạng
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {COLOR_FILTERS.map((cf) => {
                  const selected = settings.colorMood === cf.key;
                  const sw = COLOR_MOOD_SWATCH[cf.key];
                  return (
                    <button
                      key={cf.key}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onChange({ colorMood: cf.key })}
                      className={`flex items-center gap-2 p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                        selected
                          ? 'bg-orange-100/90 dark:bg-orange-400/15 border-orange-400 text-orange-900 dark:text-orange-200 font-semibold'
                          : 'bg-[#FAF6F2] dark:bg-[#0E1015] border-stone-200 dark:border-white/[0.08] text-stone-700 dark:text-stone-300 hover:border-orange-300 dark:hover:border-white/25'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`w-4 h-4 rounded bg-gradient-to-br ${sw.grad} shrink-0 border border-black/10 dark:border-white/20`}
                      />
                      <span className="text-xs truncate">{sw.short}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Atmosphere Picker (7 Sad & Cinematic Atmospheric Particles) */}
            <section className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                Hiệu ứng khí quyển &amp; Buồn
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {ATMOSPHERE_EFFECTS.map((atm) => {
                  const selected = settings.atmosphereEffect === atm.key;
                  return (
                    <button
                      key={atm.key}
                      type="button"
                      title={atm.label}
                      aria-pressed={selected}
                      onClick={() => onChange({ atmosphereEffect: atm.key })}
                      className={`py-2 px-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap truncate ${
                        selected
                          ? 'bg-orange-100/90 dark:bg-orange-400/15 border-orange-400 text-orange-800 dark:text-orange-200 font-semibold'
                          : 'bg-[#FAF6F2] dark:bg-[#0E1015] border-stone-200 dark:border-white/[0.08] text-stone-700 dark:text-stone-300 hover:border-orange-300 dark:hover:border-white/25'
                      }`}
                    >
                      {atm.shortLabel}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Film & Trending Filter Overlay Gallery */}
            <section className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                  Lớp phủ Filter (Film / Old / VHS / Trend)
                </span>
              </div>
              <div
                role="group"
                aria-label="Lớp phủ Filter video"
                className="grid grid-cols-2 gap-1.5"
              >
                {FILM_OVERLAY_FILTERS.map((fl) => {
                  const activeOverlay: FilmOverlayFilterKey =
                    settings.filmOverlayFilter ?? (settings.filmGrainEnabled ? 'film-grain' : 'none');
                  const selected = activeOverlay === fl.key;
                  return (
                    <button
                      key={fl.key}
                      type="button"
                      title={fl.description}
                      aria-pressed={selected}
                      onClick={() => {
                        if (fl.key === 'none') {
                          onChange({ filmOverlayFilter: 'none', filmGrainEnabled: false });
                        } else if (fl.key === 'film-grain') {
                          onChange({ filmOverlayFilter: 'film-grain', filmGrainEnabled: true });
                        } else {
                          onChange({ filmOverlayFilter: fl.key });
                        }
                      }}
                      className={`py-2 px-2 rounded-lg border text-xs text-left transition-colors cursor-pointer truncate ${
                        selected
                          ? 'bg-orange-100/90 dark:bg-orange-400/15 border-orange-400 text-orange-900 dark:text-orange-200 font-semibold'
                          : 'bg-[#FAF6F2] dark:bg-[#0E1015] border-stone-200 dark:border-white/[0.08] text-stone-700 dark:text-stone-300 hover:border-orange-300 dark:hover:border-white/25'
                      }`}
                    >
                      {fl.shortLabel}
                    </button>
                  );
                })}
              </div>
            </section>

            <div className="h-px bg-stone-200 dark:bg-white/[0.07]" />

            <section className="flex flex-col gap-3">
              {!isPhotoMode && (
                <>
                  <div className="grid grid-cols-1 gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-stone-700 dark:text-stone-300">
                        Chuyển cảnh giữa các câu
                      </span>
                      <select
                        aria-label="Kiểu chuyển cảnh giữa các phân cảnh"
                        value={settings.transitionStyle}
                        onChange={(e) =>
                          onChange({
                            transitionStyle: e.target.value as ViralSettings['transitionStyle'],
                          })
                        }
                        className="w-full rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] px-2.5 py-2 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-orange-400"
                      >
                        {TRANSITION_STYLES.map((tr) => (
                          <option key={tr.key} value={tr.key}>
                            {tr.label}
                          </option>
                        ))}
                      </select>
                    </label>

                    {settings.transitionStyle !== 'none' && (
                      <label className="flex items-center justify-between gap-2">
                        <span className="text-xs text-stone-500 dark:text-stone-400">Thời lượng chuyển cảnh</span>
                        <select
                          aria-label="Thời lượng chuyển cảnh"
                          value={settings.transitionDurationSec || 0.45}
                          onChange={(e) =>
                            onChange({
                              transitionDurationSec: Number(e.target.value),
                            })
                          }
                          className="w-36 rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] px-2 py-1.5 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-orange-400"
                        >
                          {TRANSITION_DURATIONS.map((td) => (
                            <option key={td.value} value={td.value}>
                              {td.label}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                  </div>

                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-stone-700 dark:text-stone-300">
                      Thanh tiến trình giữ chân
                    </span>
                    <select
                      value={settings.progressBarStyle}
                      onChange={(e) =>
                        onChange({
                          progressBarStyle: e.target.value as ViralSettings['progressBarStyle'],
                        })
                      }
                      className="w-full rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] px-2.5 py-2 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-orange-400"
                    >
                      {PROGRESS_BAR_STYLES.map((pb) => (
                        <option key={pb.key} value={pb.key}>
                          {pb.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </>
              )}

              <label className="flex flex-col gap-1">
                <span className="flex justify-between text-xs text-stone-700 dark:text-stone-300 tabular-nums">
                  <span>Độ tối nền làm nổi chữ</span>
                  <span className="font-mono text-orange-700 dark:text-orange-300">
                    {Math.round(settings.darkOverlay * 100)}%
                  </span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={0.7}
                  step={0.05}
                  value={settings.darkOverlay}
                  onChange={(e) => onChange({ darkOverlay: Number(e.target.value) })}
                  className="accent-orange-400 cursor-pointer"
                />
              </label>
            </section>

            <div className="h-px bg-stone-200 dark:bg-white/[0.07]" />

            <section className="flex flex-col gap-2.5">
              <label className="flex items-center justify-between text-xs text-stone-700 dark:text-stone-300 cursor-pointer">
                <span>Cộng thêm hạt Film Grain</span>
                <input
                  type="checkbox"
                  checked={settings.filmGrainEnabled}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    const curOverlay =
                      settings.filmOverlayFilter ?? (settings.filmGrainEnabled ? 'film-grain' : 'none');
                    if (checked && curOverlay === 'none') {
                      onChange({ filmGrainEnabled: true, filmOverlayFilter: 'film-grain' });
                    } else if (!checked && curOverlay === 'film-grain') {
                      onChange({ filmGrainEnabled: false, filmOverlayFilter: 'none' });
                    } else {
                      onChange({ filmGrainEnabled: checked });
                    }
                  }}
                  className="w-4 h-4 accent-orange-400 cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between text-xs text-stone-700 dark:text-stone-300 cursor-pointer">
                <span>Viền đen rạp phim (Letterbox)</span>
                <input
                  type="checkbox"
                  checked={settings.letterboxEnabled}
                  onChange={(e) => onChange({ letterboxEnabled: e.target.checked })}
                  className="w-4 h-4 accent-orange-400 cursor-pointer"
                />
              </label>
              {!isPhotoMode && (
                <>
                  <label className="flex items-center justify-between text-xs text-stone-700 dark:text-stone-300 cursor-pointer">
                    <span>Ảnh động điện ảnh (Ken Burns)</span>
                    <input
                      type="checkbox"
                      checked={settings.kenBurnsEnabled}
                      onChange={(e) => onChange({ kenBurnsEnabled: e.target.checked })}
                      className="w-4 h-4 accent-orange-400 cursor-pointer"
                    />
                  </label>

                  {/* Audio Visualizer Strip Toggle & Style */}
                  <div className="pt-2 border-t border-stone-200 dark:border-white/[0.06] flex flex-col gap-2">
                    <label className="flex items-center justify-between text-xs font-medium text-stone-800 dark:text-stone-200 cursor-pointer">
                      <span>Sóng nhạc theo nhịp (Visualizer)</span>
                      <input
                        type="checkbox"
                        aria-label="Sóng nhạc theo nhịp (Visualizer)"
                        checked={settings.visualizerEnabled}
                        onChange={(e) => onChange({ visualizerEnabled: e.target.checked })}
                        className="w-4 h-4 accent-orange-400 cursor-pointer"
                      />
                    </label>
                    {settings.visualizerEnabled && (
                      <div className="grid grid-cols-2 gap-1.5">
                        {(
                          [
                            { key: 'bars', label: 'Cột nhịp' },
                            { key: 'wave', label: 'Sóng mượt' },
                          ] as Array<{ key: VisualizerStyleKey; label: string }>
                        ).map((vs) => {
                          const active = (settings.visualizerStyle || 'bars') === vs.key;
                          return (
                            <button
                              key={vs.key}
                              type="button"
                              aria-pressed={active}
                              onClick={() => onChange({ visualizerStyle: vs.key })}
                              className={`py-1.5 px-2 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                                active
                                  ? 'bg-orange-100/90 dark:bg-orange-400/15 border-orange-400 text-orange-800 dark:text-orange-200 font-semibold'
                                  : 'bg-[#FAF6F2] dark:bg-[#0E1015] border-stone-200 dark:border-white/[0.08] text-stone-700 dark:text-stone-300 hover:border-orange-300 dark:hover:border-white/25'
                              }`}
                            >
                              {vs.label}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </>
              )}
            </section>
          </div>
        )}

        {effectiveRightTab === 'filters' && effectiveSubTab === 'optimize' && (
          <div className="flex flex-col gap-4">
            <section className="flex flex-col gap-2.5">
              <span className="text-xs font-semibold text-orange-700 dark:text-orange-300">
                Tối ưu giữ chân &amp; Series
              </span>

              <label className="flex items-center justify-between text-xs text-stone-800 dark:text-stone-200 cursor-pointer">
                <span>Phụ đề Song Ngữ (Việt | Anh)</span>
                <input
                  type="checkbox"
                  checked={settings.bilingualEnabled}
                  onChange={(e) => onChange({ bilingualEnabled: e.target.checked })}
                  className="w-4 h-4 accent-orange-400 cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between text-xs text-stone-800 dark:text-stone-200 cursor-pointer">
                <span>Vòng Lặp Vô Cực (Xem lại &gt;100%)</span>
                <input
                  type="checkbox"
                  checked={settings.infiniteLoopEnabled}
                  onChange={(e) => onChange({ infiniteLoopEnabled: e.target.checked })}
                  className="w-4 h-4 accent-orange-400 cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between text-xs text-stone-800 dark:text-stone-200 cursor-pointer">
                <span>Chống Bóp Tương Tác (Đổi Hash)</span>
                <input
                  type="checkbox"
                  checked={settings.antiShadowbanEnabled}
                  onChange={(e) => onChange({ antiShadowbanEnabled: e.target.checked })}
                  className="w-4 h-4 accent-orange-400 cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between text-xs text-stone-800 dark:text-stone-200 cursor-pointer">
                <span>Chẻ Series [PHẦN 1/N] kịch bản dài</span>
                <input
                  type="checkbox"
                  checked={settings.seriesSplitEnabled}
                  onChange={(e) => onChange({ seriesSplitEnabled: e.target.checked })}
                  className="w-4 h-4 accent-orange-400 cursor-pointer"
                />
              </label>
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="text-xs text-stone-500 dark:text-stone-400">Thời lượng tối đa mỗi phần</span>
                <select
                  aria-label="Thời lượng tối đa mỗi phần Series"
                  disabled={!settings.seriesSplitEnabled}
                  value={settings.seriesMaxDurationSec}
                  onChange={(e) =>
                    onChange({
                      seriesMaxDurationSec: Number(e.target.value) as SeriesDurationSec,
                    })
                  }
                  className="rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] px-2.5 py-1.5 text-xs text-stone-900 dark:text-stone-100 disabled:opacity-45"
                >
                  {SERIES_DURATION_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </section>

            <div className="h-px bg-stone-200 dark:bg-white/[0.07]" />

            <section className="flex flex-col gap-3">
              <span className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                Nhịp đọc &amp; Xử lý âm thanh
              </span>

              <label className="flex flex-col gap-1">
                <span className="text-xs text-stone-500 dark:text-stone-400">Âm thanh Hook mở đầu (0.0s)</span>
                <select
                  value={settings.introSfx}
                  onChange={(e) =>
                    onChange({
                      introSfx: e.target.value as ViralSettings['introSfx'],
                    })
                  }
                  className="w-full rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] px-2.5 py-2 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-orange-400"
                >
                  {INTRO_SFX_OPTIONS.map((sfx) => (
                    <option key={sfx.key} value={sfx.key}>
                      {sfx.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="flex justify-between text-xs text-stone-700 dark:text-stone-300 tabular-nums">
                  <span>Khoảng nghỉ ngấm câu</span>
                  <span className="font-mono text-orange-700 dark:text-orange-300">
                    {settings.pauseBetweenScenes.toFixed(1)}s
                  </span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={1.5}
                  step={0.1}
                  value={settings.pauseBetweenScenes}
                  onChange={(e) =>
                    onChange({ pauseBetweenScenes: Number(e.target.value) })
                  }
                  className="accent-orange-400 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between text-xs text-stone-700 dark:text-stone-300 cursor-pointer">
                <span>Khử tạp âm file giọng mẫu</span>
                <input
                  type="checkbox"
                  checked={settings.denoiseVoiceEnabled}
                  onChange={(e) => onChange({ denoiseVoiceEnabled: e.target.checked })}
                  className="w-4 h-4 accent-orange-400 cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between text-xs text-stone-700 dark:text-stone-300 cursor-pointer">
                <span>
                  Chuẩn hóa âm lượng ({settings.normalizeVoiceTargetDb} dBFS)
                </span>
                <input
                  type="checkbox"
                  aria-label="Chuẩn hóa âm lượng file giọng (Audio Normalization)"
                  checked={settings.normalizeVoiceEnabled}
                  onChange={(e) =>
                    onChange({ normalizeVoiceEnabled: e.target.checked })
                  }
                  className="w-4 h-4 accent-orange-400 cursor-pointer"
                />
              </label>
            </section>
          </div>
        )}

        {!isPhotoMode && effectiveRightTab === 'trending' && (
          <div className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-2.5 pb-3 border-b border-stone-200 dark:border-white/[0.07]">
              <div className="text-xs font-medium">
                {trendingLoading ? (
                  <span className="text-orange-700 dark:text-orange-300">Đang tìm nhạc trending...</span>
                ) : trendingOnline ? (
                  <span className="text-emerald-700 dark:text-emerald-400">
                    Đang Online · {trendingItems.length} gợi ý nhạc nền
                  </span>
                ) : (
                  <span className="text-stone-500 dark:text-stone-400">
                    Chưa kết nối kho nhạc trực tuyến
                  </span>
                )}
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-xs text-stone-500 dark:text-stone-400">Chủ đề nhạc</span>
                <select
                  value={trendingMood}
                  onChange={(e) =>
                    onTrendingMoodChange(e.target.value as TrendingMoodKey)
                  }
                  className="w-full rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] px-2.5 py-2 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-orange-400"
                >
                  {TRENDING_MOODS.map((m) => (
                    <option key={m.key} value={m.key}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </label>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onSearchTrendingKeyword();
                }}
                className="flex items-center gap-1.5"
              >
                <input
                  type="text"
                  value={trendingKeyword}
                  onChange={(e) => onTrendingKeywordChange(e.target.value)}
                  placeholder="Tìm từ khóa (VD: piano, cổ tranh...)"
                  aria-label="Tìm nhạc theo từ khóa tự do"
                  className="flex-1 min-w-0 rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] px-2.5 py-1.5 text-xs text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:border-orange-400"
                />
                <button
                  type="submit"
                  aria-label="Tìm theo từ khóa"
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-stone-100 dark:bg-white/[0.1] hover:bg-stone-200 dark:hover:bg-white/[0.18] border border-stone-200 dark:border-white/[0.08] text-stone-800 dark:text-stone-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Tìm</span>
                </button>
              </form>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onRefreshTrending}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-orange-400 hover:bg-orange-300 text-stone-950 rounded-lg transition-colors whitespace-nowrap cursor-pointer shadow-xs"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Tìm Trend Mới</span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenTikTokSearch}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#FAF6F2] dark:bg-white/[0.06] hover:bg-stone-200/70 dark:hover:bg-white/[0.12] border border-stone-200 dark:border-white/[0.08] text-stone-700 dark:text-stone-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Xem trên TikTok</span>
                </button>
              </div>
            </div>

            {!trendingLoading && !trendingOnline && (
              <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed py-4 text-center">
                Đang ở chế độ Offline. Bạn vẫn có thể chọn 2 bản nhạc nền có sẵn hoặc tải file MP3/WAV ở tab 3. Giọng.
              </p>
            )}

            {trendingOnline && trendingItems.length > 0 && (
              <div className="flex flex-col divide-y divide-stone-200 dark:divide-white/[0.06]">
                {trendingItems.map((it, idx) => (
                  <div key={it.id} className="py-3 flex flex-col gap-2">
                    <div>
                      <p className="text-xs font-semibold text-stone-900 dark:text-stone-100 leading-snug">
                        {idx + 1}. {it.title}
                      </p>
                      <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5 tabular-nums">
                        {it.channel} · {it.views}
                        {it.duration ? ` · ${it.duration}` : ''}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {it.previewUrl && (
                        <button
                          type="button"
                          onClick={() => handleTogglePreviewTrack(it)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-orange-100 dark:bg-white/[0.06] hover:bg-orange-200 dark:hover:bg-white/[0.12] text-orange-800 dark:text-orange-300 rounded-md cursor-pointer"
                        >
                          {playingTrackId === it.id ? (
                            <Pause className="w-3 h-3" />
                          ) : (
                            <Play className="w-3 h-3" />
                          )}
                          <span>{playingTrackId === it.id ? 'Dừng' : 'Nghe'}</span>
                        </button>
                      )}
                      {it.previewUrl && (
                        <button
                          type="button"
                          disabled={importingTrackId === it.id}
                          onClick={async () => {
                            setImportingTrackId(it.id);
                            try {
                              await onImportTrendingPreviewToBgm(it);
                            } finally {
                              setImportingTrackId(null);
                            }
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-md cursor-pointer disabled:opacity-50"
                        >
                          <Download className="w-3 h-3" />
                          <span>
                            {importingTrackId === it.id ? 'Đang lưu...' : 'Thêm vào Kho'}
                          </span>
                        </button>
                      )}
                      <a
                        href={it.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-sky-50 dark:bg-white/[0.06] hover:bg-sky-100 dark:hover:bg-white/[0.12] text-sky-700 dark:text-sky-300 rounded-md"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Mở Link</span>
                      </a>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(it.url);
                          } catch {
                            // ignore
                          }
                          onCopyNotice(`Đã copy link: ${it.title}`);
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] bg-stone-100 dark:bg-white/[0.05] hover:bg-stone-200 dark:hover:bg-white/[0.1] text-stone-700 dark:text-stone-300 rounded-md cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {effectiveRightTab === 'prompt' && (
          <div className="flex flex-col gap-3.5 h-full">
            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-semibold text-orange-700 dark:text-orange-300">
                Tạo Prompt viết kịch bản Viral
              </span>

              <label className="flex flex-col gap-1">
                <span className="text-xs text-stone-500 dark:text-stone-400">Phong cách kịch bản</span>
                <select
                  value={promptStyle}
                  onChange={(e) => setPromptStyle(e.target.value as PromptStyleKey)}
                  className="w-full rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] px-2.5 py-2 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-orange-400"
                >
                  {PROMPT_STYLES.map((st) => (
                    <option key={st.key} value={st.key}>
                      {st.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs text-stone-500 dark:text-stone-400">Chủ đề / nỗi đau người xem</span>
                <input
                  type="text"
                  value={promptTopic}
                  onChange={(e) => setPromptTopic(e.target.value)}
                  className="w-full rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] px-2.5 py-2 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-orange-400"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5 flex-1">
              <span className="text-xs text-stone-500 dark:text-stone-400">
                Sao chép Prompt dán vào AI:
              </span>
              <textarea
                readOnly
                value={generatedPrompt}
                rows={12}
                className="w-full flex-1 rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] p-3 text-xs text-stone-800 dark:text-stone-200 leading-relaxed focus:outline-none resize-none"
              />
            </label>

            <button
              type="button"
              onClick={handleCopyPrompt}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-stone-950 bg-orange-400 hover:bg-orange-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer shadow-xs"
            >
              {copiedPrompt ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>
                {copiedPrompt
                  ? 'Đã copy Prompt AI!'
                  : 'Copy Prompt (Dán vào ChatGPT / Gemini)'}
              </span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
