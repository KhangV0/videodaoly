import React, { useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Film,
  GripVertical,
  Image as ImageIcon,
  LayoutGrid,
  ListTree,
  Mic,
  Move,
  MoveVertical,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Scan,
  SkipBack,
  SkipForward,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ASPECT_RATIOS,
  type PhotoExportFormat,
  type SceneItem,
  type ScenePartGroup,
  type StudioMode,
  type ViralSettings,
  type VoiceMode,
  type WatermarkPositionKey,
} from '../types/studio';
import {
  clampSubtitleY,
  clampWatermarkX,
  clampWatermarkY,
  computeWatermarkPlacement,
  formatTimeDisplay,
  resolveExportDimensions,
} from '../utils/sceneEngine';

export interface ExportedArtifact {
  label: string;
  filename: string;
  url: string;
}

export type StageViewMode = 'canvas' | 'timeline';

interface PreviewStageProps {
  studioMode?: StudioMode;
  activePhotoIndex?: number;
  onSelectPhotoIndex?: (idx: number) => void;
  photoExportFormat?: PhotoExportFormat;
  onExportCurrentPhoto?: () => void;
  onExportAllPhotos?: () => void;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  stageViewMode: StageViewMode;
  onStageViewModeChange: (mode: StageViewMode) => void;
  settings: ViralSettings;
  onSubtitleYChange: (nextY: number) => void;
  onWatermarkChange?: (patch: {
    watermarkPosition: WatermarkPositionKey;
    watermarkX: number;
    watermarkY: number;
  }) => void;
  scenes: SceneItem[];
  allScenes: SceneItem[];
  seriesParts: ScenePartGroup[];
  activePartIndex: number;
  onSelectPartIndex: (idx: number) => void;
  currentTime: number;
  totalDuration: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onRestart: () => void;
  onSeek: (time: number) => void;
  onJumpToScene: (globalStartTime: number) => void;
  activeSceneIndex: number;
  globalActiveSceneIndex: number;
  isCustomSceneOrder: boolean;
  onReorderScenes: (fromIndex: number, toIndex: number) => void;
  onResetSceneOrder: () => void;
  voiceMode: VoiceMode;
  selectedBgmName: string | null;
  isExporting: boolean;
  exportProgress: number;
  exportStatus: string;
  exportedArtifacts: ExportedArtifact[];
}

const VOICE_MODE_SHORT_LABEL: Record<VoiceMode, string> = {
  'piper-onnx': '.ONNX',
  'builtin-tts': 'TTS',
  'single-audio': '1 File',
  'multi-audio': 'Bộ file',
};

export const PreviewStage: React.FC<PreviewStageProps> = ({
  studioMode = 'video',
  activePhotoIndex = 0,
  onSelectPhotoIndex,
  photoExportFormat = 'png',
  onExportCurrentPhoto,
  onExportAllPhotos,
  canvasRef,
  stageViewMode,
  onStageViewModeChange,
  settings,
  onSubtitleYChange,
  onWatermarkChange,
  scenes,
  allScenes,
  seriesParts,
  activePartIndex,
  onSelectPartIndex,
  currentTime,
  totalDuration,
  isPlaying,
  onTogglePlay,
  onRestart,
  onSeek,
  onJumpToScene,
  activeSceneIndex,
  globalActiveSceneIndex,
  isCustomSceneOrder,
  onReorderScenes,
  onResetSceneOrder,
  voiceMode,
  selectedBgmName,
  isExporting,
  exportProgress,
  exportStatus,
  exportedArtifacts,
}) => {
  const isPhotoMode = studioMode === 'photo';
  const effectiveStageViewMode: StageViewMode = isPhotoMode ? 'canvas' : stageViewMode;
  const safePhotoIdx =
    scenes.length > 0 ? Math.max(0, Math.min(scenes.length - 1, activePhotoIndex)) : 0;
  const ratio = ASPECT_RATIOS[settings.aspectRatio];
  const exportDim = isPhotoMode
    ? { width: ratio.width, height: ratio.height }
    : resolveExportDimensions(settings.aspectRatio, settings.exportQuality || '1080p');
  const isLandscape = settings.aspectRatio === '16:9';
  const isSquare = settings.aspectRatio === '1:1';
  const viewportBoxRef = useRef<HTMLDivElement | null>(null);
  const [isDraggingSub, setIsDraggingSub] = useState(false);
  const [isDraggingWm, setIsDraggingWm] = useState(false);
  const [showSafeZone, setShowSafeZone] = useState(false);
  const [pxPerSec, setPxPerSec] = useState<number>(16);
  const [dragFromIdx, setDragFromIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  const safeSubY = clampSubtitleY(settings.subtitleY);
  const subYPct = Math.round(safeSubY * 100);

  const wmPlacement = computeWatermarkPlacement(
    ratio.width,
    ratio.height,
    settings.watermarkPosition || 'bottom-center',
    settings.aspectRatio,
    settings.letterboxEnabled,
    settings.watermarkX,
    settings.watermarkY
  );
  const wmLeftPct = Number(((wmPlacement.x / ratio.width) * 100).toFixed(1));
  const wmTopPct = Number(((wmPlacement.y / ratio.height) * 100).toFixed(1));
  const wmTransformX =
    wmPlacement.textAlign === 'left'
      ? 'translate(0, -50%)'
      : wmPlacement.textAlign === 'right'
      ? 'translate(-100%, -50%)'
      : 'translate(-50%, -50%)';

  const updateYFromClientY = (clientY: number) => {
    const box = viewportBoxRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    if (rect.height <= 0) return;
    const rel = (clientY - rect.top) / rect.height;
    onSubtitleYChange(clampSubtitleY(rel));
  };

  const updateWatermarkFromPointer = (clientX: number, clientY: number) => {
    if (!onWatermarkChange) return;
    const box = viewportBoxRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const relX = clampWatermarkX((clientX - rect.left) / rect.width);
    const relY = clampWatermarkY((clientY - rect.top) / rect.height);
    onWatermarkChange({
      watermarkPosition: 'custom',
      watermarkX: relX,
      watermarkY: relY,
    });
  };

  const timelineTrackLayout = useMemo(() => {
    let cursorPx = 0;
    const items = allScenes.map((sc) => {
      const widthPx = Math.max(138, Math.round(sc.duration * pxPerSec));
      const leftPx = cursorPx;
      cursorPx += widthPx;
      return {
        scene: sc,
        leftPx,
        widthPx,
      };
    });
    const fullDur =
      allScenes.length > 0 ? allScenes[allScenes.length - 1].endTime : 0;
    return { items, totalWidthPx: Math.max(cursorPx, 320), fullDur };
  }, [allScenes, pxPerSec]);

  const activeGlobalTime = useMemo(() => {
    if (allScenes.length === 0) return 0;
    const localScene = scenes[activeSceneIndex];
    const globalScene = allScenes[globalActiveSceneIndex];
    if (localScene && globalScene) {
      const localOffset = Math.max(0, currentTime - localScene.startTime);
      return Math.min(
        timelineTrackLayout.fullDur,
        globalScene.startTime + localOffset
      );
    }
    return Math.min(timelineTrackLayout.fullDur, currentTime);
  }, [
    allScenes,
    scenes,
    activeSceneIndex,
    globalActiveSceneIndex,
    currentTime,
    timelineTrackLayout.fullDur,
  ]);

  const playheadPx = useMemo(() => {
    const { items } = timelineTrackLayout;
    if (items.length === 0) return 0;
    for (const item of items) {
      if (
        activeGlobalTime >= item.scene.startTime &&
        activeGlobalTime <= item.scene.endTime
      ) {
        const frac =
          item.scene.duration > 0
            ? (activeGlobalTime - item.scene.startTime) / item.scene.duration
            : 0;
        return Math.round(item.leftPx + frac * item.widthPx);
      }
    }
    return timelineTrackLayout.totalWidthPx;
  }, [timelineTrackLayout, activeGlobalTime]);

  const handleRulerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = Math.max(0, e.clientX - rect.left);
    const { items, fullDur } = timelineTrackLayout;
    if (items.length === 0) return;
    for (const item of items) {
      if (clickX >= item.leftPx && clickX <= item.leftPx + item.widthPx) {
        const frac = item.widthPx > 0 ? (clickX - item.leftPx) / item.widthPx : 0;
        const targetTime = item.scene.startTime + frac * item.scene.duration;
        if (seriesParts.length <= 1) {
          onSeek(targetTime);
        } else {
          onJumpToScene(item.scene.startTime);
        }
        return;
      }
    }
    if (seriesParts.length <= 1) {
      onSeek(fullDur);
    }
  };

  const activeGlobalScene = allScenes[globalActiveSceneIndex] ?? null;

  return (
    <main className="flex flex-col bg-white dark:bg-[#151821] border border-stone-200 dark:border-white/[0.08] rounded-xl p-3.5 sm:p-4 lg:h-full min-h-[380px] lg:min-h-0 min-w-0 shadow-xs dark:shadow-none transition-colors">
      {/* Stage Top Toolbar: Cleanly wraps on narrow mobile without horizontal clipping */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200/90 dark:border-white/[0.07]">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5 min-w-0">
          {isPhotoMode ? (
            <div
              data-testid="photo-stage-badge"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.08] text-[11px] sm:text-xs font-semibold text-orange-700 dark:text-orange-300 whitespace-nowrap shrink-0"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Ảnh bài đăng</span>
            </div>
          ) : (
            <div
              role="tablist"
              aria-label="Chế độ xem Preview Stage"
              className="inline-flex items-center bg-[#FAF6F2] dark:bg-[#0E1015] p-0.5 rounded-lg border border-stone-200 dark:border-white/[0.08]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={effectiveStageViewMode === 'canvas'}
                onClick={() => onStageViewModeChange('canvas')}
                className={`inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 text-[11px] sm:text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  effectiveStageViewMode === 'canvas'
                    ? 'bg-orange-400 text-stone-950 font-semibold shadow-xs'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Khung hình</span>
              </button>
              <button
                type="button"
                role="tab"
                data-testid="stage-timeline-tab"
                aria-selected={effectiveStageViewMode === 'timeline'}
                onClick={() => onStageViewModeChange('timeline')}
                className={`inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 text-[11px] sm:text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  effectiveStageViewMode === 'timeline'
                    ? 'bg-orange-400 text-stone-950 font-semibold shadow-xs'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                <ListTree className="w-3.5 h-3.5" />
                <span>Timeline chi tiết</span>
              </button>
            </div>
          )}
          {effectiveStageViewMode === 'canvas' && (
            <button
              type="button"
              aria-pressed={showSafeZone}
              onClick={() => setShowSafeZone((v) => !v)}
              title={
                isPhotoMode
                  ? 'Bật/tắt khung Vùng An Toàn bài đăng FB / YouTube Cộng đồng'
                  : 'Bật/tắt khung Vùng An Toàn TikTok / Reels / Shorts (chỉ xem trước)'
              }
              className={`inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 text-[11px] sm:text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showSafeZone
                  ? 'bg-sky-100 dark:bg-sky-500/20 border-sky-500 dark:border-sky-400 text-sky-800 dark:text-sky-300 font-semibold'
                  : 'bg-[#FAF6F2] dark:bg-[#0E1015] border-stone-200 dark:border-white/[0.08] text-stone-700 dark:text-stone-300 hover:border-orange-300 dark:hover:border-white/25'
              }`}
            >
              <Scan className="w-3.5 h-3.5" />
              <span>Vùng an toàn</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5 text-xs text-stone-500 dark:text-stone-400 tabular-nums">
          {!isPhotoMode && seriesParts.length > 1 && (
            <div className="flex items-center gap-1 bg-[#FAF6F2] dark:bg-[#0E1015] p-0.5 rounded-md border border-stone-200 dark:border-white/[0.08]">
              {seriesParts.map((part, idx) => (
                <button
                  key={part.partNumber}
                  type="button"
                  onClick={() => onSelectPartIndex(idx)}
                  className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                    idx === activePartIndex
                      ? 'bg-orange-400 text-stone-950 font-semibold'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                  }`}
                >
                  Phần {part.partNumber}
                </button>
              ))}
            </div>
          )}
          <span className="hidden sm:inline font-mono text-[11px] text-stone-500 dark:text-stone-400 whitespace-nowrap">
            {exportDim.width}×{exportDim.height}
          </span>
          <span aria-hidden="true" className="hidden sm:inline text-stone-300 dark:text-stone-700">
            ·
          </span>
          <span className="text-stone-800 dark:text-stone-200 font-medium whitespace-nowrap">
            {isPhotoMode
              ? scenes.length === 1
                ? '1 ảnh bài đăng'
                : scenes.length > 1
                ? `Ảnh ${safePhotoIdx + 1} / ${scenes.length}`
                : '0 ảnh'
              : scenes.length > 0
              ? `Cảnh ${activeSceneIndex + 1} / ${scenes.length}`
              : '0 cảnh'}
          </span>
        </div>
      </div>

      {/* Stage Workspace: Either Full Canvas Preview OR Mini-Monitor + Multi-Track Timeline */}
      {effectiveStageViewMode === 'canvas' ? (
        <div className="flex-1 flex items-center justify-center py-2.5 sm:py-4 min-h-0 overflow-hidden bg-[#FAF6F2]/70 dark:bg-[#0E1015]/50 rounded-lg my-2">
          <div
            ref={viewportBoxRef}
            className={`group/canvas relative rounded-xl overflow-hidden bg-[#090B0F] border border-stone-300 dark:border-white/[0.1] shadow-xl flex items-center justify-center ${
              isLandscape
                ? 'w-full max-w-[660px]'
                : isSquare
                ? 'h-full max-h-[430px] sm:max-h-[480px] max-w-full'
                : 'h-full max-h-[430px] sm:max-h-[540px] max-w-full'
            }`}
            style={{
              aspectRatio: `${ratio.width} / ${ratio.height}`,
            }}
          >
            <canvas
              ref={canvasRef}
              width={ratio.width}
              height={ratio.height}
              data-testid="studio-preview-canvas"
              onClick={() => {
                if (!isPhotoMode && scenes.length > 0 && !isExporting) {
                  onTogglePlay();
                }
              }}
              title={
                !isPhotoMode && scenes.length > 0 && !isExporting
                  ? isPlaying
                    ? 'Bấm để tạm dừng xem trước'
                    : 'Bấm để phát xem trước'
                  : undefined
              }
              className={`w-full h-full object-contain block ${
                !isPhotoMode && scenes.length > 0 && !isExporting ? 'cursor-pointer' : ''
              }`}
            />
            {!isPhotoMode && scenes.length > 0 && !isExporting && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 group-hover/canvas:opacity-100 transition-opacity"
              >
                <div className="w-11 h-11 rounded-full bg-black/55 border border-white/20 text-white flex items-center justify-center shadow-lg">
                  {isPlaying ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  )}
                </div>
              </div>
            )}
            {showSafeZone && (
              <div
                data-testid="safe-zone-overlay"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 select-none"
              >
                {isPhotoMode || isSquare ? (
                  <>
                    <div className="absolute top-[6%] bottom-[6%] left-[6%] right-[6%] border border-dashed border-sky-400/80 rounded-sm">
                      <span className="absolute top-1 left-1.5 text-[9px] font-mono text-sky-300 bg-[#0B0F17]/75 px-1 rounded">
                        Vùng an toàn ảnh {settings.aspectRatio} (FB / YT Cộng đồng)
                      </span>
                    </div>
                  </>
                ) : isLandscape ? (
                  <>
                    <div className="absolute inset-x-0 top-0 h-[8%] bg-rose-500/15 border-b border-rose-400/50 flex items-center justify-center">
                      <span className="text-[9px] font-mono text-rose-200">Lề trên YouTube</span>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 h-[14%] bg-rose-500/15 border-t border-rose-400/50 flex items-center justify-center">
                      <span className="text-[9px] font-mono text-rose-200">Thanh tua YouTube</span>
                    </div>
                    <div className="absolute top-[8%] bottom-[14%] left-[5%] right-[5%] border border-dashed border-sky-400/75 rounded-sm">
                      <span className="absolute top-1 left-1.5 text-[9px] font-mono text-sky-300 bg-[#0B0F17]/75 px-1 rounded">
                        Vùng an toàn 16:9
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="absolute inset-x-0 top-0 h-[11%] bg-rose-500/15 border-b border-rose-400/50 flex items-end justify-center pb-0.5">
                      <span className="text-[9px] font-mono text-rose-200">
                        Thanh tìm kiếm &amp; Follow
                      </span>
                    </div>
                    <div className="absolute top-[42%] bottom-[20%] right-0 w-[16%] bg-rose-500/18 border-l border-t border-rose-400/50 flex flex-col items-center justify-center gap-2 text-[9px] font-mono text-rose-200">
                      <span>Avatar</span>
                      <span>Tim</span>
                      <span>CMT</span>
                      <span>Share</span>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 h-[20%] bg-rose-500/18 border-t border-rose-400/50 flex items-center justify-center">
                      <span className="text-[9px] font-mono text-rose-200">
                        Vùng Caption &amp; Tên nhạc đáy
                      </span>
                    </div>
                    <div className="absolute top-[11%] bottom-[20%] left-[4%] right-[16%] border border-dashed border-sky-400/80 rounded-sm">
                      <span className="absolute top-1 left-1.5 text-[9px] font-mono text-sky-300 bg-[#0B0F17]/75 px-1 rounded">
                        Vùng an toàn chữ
                      </span>
                    </div>
                  </>
                )}
              </div>
            )}
            {scenes.length > 0 && !isExporting && (
              <div
                role="slider"
                tabIndex={0}
                aria-label="Kéo thả vị trí dọc Y của phụ đề"
                aria-valuemin={15}
                aria-valuemax={90}
                aria-valuenow={subYPct}
                title="Kéo lên/xuống để căn chỉnh vị trí phụ đề (Nháy đúp để về 72%)"
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setIsDraggingSub(true);
                  updateYFromClientY(e.clientY);
                }}
                onClick={(e) => e.stopPropagation()}
                onPointerMove={(e) => {
                  if (!isDraggingSub) return;
                  updateYFromClientY(e.clientY);
                }}
                onPointerUp={(e) => {
                  e.stopPropagation();
                  if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                    e.currentTarget.releasePointerCapture(e.pointerId);
                  }
                  setIsDraggingSub(false);
                }}
                onPointerCancel={() => setIsDraggingSub(false)}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  onSubtitleYChange(0.72);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    onSubtitleYChange(clampSubtitleY(safeSubY - 0.02));
                  } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    onSubtitleYChange(clampSubtitleY(safeSubY + 0.02));
                  }
                }}
                style={{ top: `${subYPct}%` }}
                className={`subtitle-overlay z-10 group absolute left-3 right-3 -translate-y-1/2 h-16 rounded-lg border border-dashed cursor-ns-resize touch-none select-none transition-colors focus:outline-none ${
                  isDraggingSub
                    ? 'border-orange-400 bg-orange-400/15'
                    : 'border-orange-400/30 hover:border-orange-400/85 hover:bg-orange-400/10 focus:border-orange-400'
                }`}
              >
                <span
                  className={`absolute -top-5 right-0 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono tabular-nums shadow-sm transition-opacity pointer-events-none ${
                    isDraggingSub
                      ? 'bg-orange-400 text-stone-950 font-semibold opacity-100'
                      : 'bg-[#0B0F17]/95 text-orange-300 border border-orange-400/50 opacity-0 group-hover:opacity-100 group-focus:opacity-100'
                  }`}
                >
                  <MoveVertical className="w-2.5 h-2.5" />
                  <span>Y: {subYPct}%</span>
                </span>
              </div>
            )}
            {scenes.length > 0 &&
              !isExporting &&
              settings.watermarkText.trim().length > 0 &&
              onWatermarkChange && (
                <div
                  role="button"
                  tabIndex={0}
                  data-testid="watermark-drag-handle"
                  aria-label="Kéo thả vị trí Watermark trên video"
                  title="Kéo thả để đổi vị trí Watermark (Nháy đúp để đặt lại giữa đáy)"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setIsDraggingWm(true);
                    updateWatermarkFromPointer(e.clientX, e.clientY);
                  }}
                  onClick={(e) => e.stopPropagation()}
                  onPointerMove={(e) => {
                    if (!isDraggingWm) return;
                    updateWatermarkFromPointer(e.clientX, e.clientY);
                  }}
                  onPointerUp={(e) => {
                    e.stopPropagation();
                    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                      e.currentTarget.releasePointerCapture(e.pointerId);
                    }
                    setIsDraggingWm(false);
                  }}
                  onPointerCancel={() => setIsDraggingWm(false)}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    onWatermarkChange({
                      watermarkPosition: 'bottom-center',
                      watermarkX: 0.5,
                      watermarkY: 0.95,
                    });
                  }}
                  onKeyDown={(e) => {
                    const step = 0.02;
                    const curX = clampWatermarkX(wmPlacement.x / ratio.width);
                    const curY = clampWatermarkY(wmPlacement.y / ratio.height);
                    if (e.key === 'ArrowLeft') {
                      e.preventDefault();
                      onWatermarkChange({
                        watermarkPosition: 'custom',
                        watermarkX: clampWatermarkX(curX - step),
                        watermarkY: curY,
                      });
                    } else if (e.key === 'ArrowRight') {
                      e.preventDefault();
                      onWatermarkChange({
                        watermarkPosition: 'custom',
                        watermarkX: clampWatermarkX(curX + step),
                        watermarkY: curY,
                      });
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      onWatermarkChange({
                        watermarkPosition: 'custom',
                        watermarkX: curX,
                        watermarkY: clampWatermarkY(curY - step),
                      });
                    } else if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      onWatermarkChange({
                        watermarkPosition: 'custom',
                        watermarkX: curX,
                        watermarkY: clampWatermarkY(curY + step),
                      });
                    }
                  }}
                  style={{
                    left: `${wmLeftPct}%`,
                    top: `${wmTopPct}%`,
                    transform: wmTransformX,
                  }}
                  className={`group/wm z-20 absolute min-w-[116px] max-w-[72%] h-7 px-2.5 rounded-md border border-dashed flex items-center justify-center cursor-move touch-none select-none transition-colors focus:outline-none ${
                    isDraggingWm
                      ? 'border-sky-400 bg-sky-400/20 shadow-sm'
                      : 'border-sky-300/35 hover:border-sky-400/90 hover:bg-sky-400/15 focus:border-sky-400'
                  }`}
                >
                  <span
                    className={`absolute -top-5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono tabular-nums whitespace-nowrap shadow-sm transition-opacity pointer-events-none ${
                      isDraggingWm
                        ? 'bg-sky-400 text-stone-950 font-semibold opacity-100'
                        : 'bg-[#0B0F17]/95 text-sky-300 border border-sky-400/50 opacity-0 group-hover/wm:opacity-100 group-focus/wm:opacity-100'
                    }`}
                  >
                    <Move className="w-2.5 h-2.5" />
                    <span>
                      WM: {Math.round(wmLeftPct)}% · {Math.round(wmTopPct)}%
                    </span>
                  </span>
                </div>
              )}
            {scenes.length === 0 && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#070A10]/85">
                <p className="text-sm font-medium text-slate-200">
                  {isPhotoMode ? 'Chưa có nội dung thẻ ảnh' : 'Chưa có nội dung cảnh quay'}
                </p>
                <p className="text-xs text-slate-400 mt-1 max-w-xs">
                  {isPhotoMode
                    ? 'Hãy nhập kịch bản vào cột trái để ghép chữ vào ảnh đăng Facebook / YouTube Cộng đồng.'
                    : 'Hãy dán ít nhất 1 câu đạo lý vào ô kịch bản bên trái để xem trước video.'}
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div
          data-testid="detailed-timeline-panel"
          className="flex-1 flex flex-col gap-2.5 py-2.5 min-h-0 overflow-hidden"
        >
          {/* Top Compact Monitor + Timeline Controls */}
          <div className="flex items-stretch gap-3 bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.08] rounded-lg p-2.5 shrink-0">
            <div
              ref={viewportBoxRef}
              className="relative h-28 sm:h-32 rounded-md overflow-hidden bg-[#090B0F] border border-stone-300 dark:border-white/[0.1] shrink-0 flex items-center justify-center"
              style={{ aspectRatio: `${ratio.width} / ${ratio.height}` }}
            >
              <canvas
                ref={canvasRef}
                width={ratio.width}
                height={ratio.height}
                data-testid="studio-preview-canvas"
                className="w-full h-full object-contain block"
              />
            </div>

            <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-900 dark:text-stone-100">
                    <span>
                      {activeGlobalScene
                        ? `Đang chọn: Cảnh ${activeGlobalScene.index + 1}/${allScenes.length}`
                        : 'Timeline chi tiết'}
                    </span>
                    {activeGlobalScene &&
                      activeGlobalScene.sourceIndex !== undefined &&
                      activeGlobalScene.sourceIndex !== activeGlobalScene.index && (
                        <span className="text-[10px] font-mono text-sky-700 dark:text-sky-300 bg-sky-100 dark:bg-sky-500/15 border border-sky-300 dark:border-sky-500/30 px-1.5 py-0.5 rounded">
                          Dòng gốc #{activeGlobalScene.sourceIndex + 1}
                        </span>
                      )}
                  </div>
                  <p className="text-[11px] text-stone-600 dark:text-stone-400 line-clamp-2 mt-0.5">
                    {activeGlobalScene?.text ||
                      'Kéo thả các thẻ cảnh bên dưới để đổi thứ tự nhanh chóng mà không sửa ô kịch bản.'}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label="Thu nhỏ timeline"
                    onClick={() => setPxPerSec((z) => Math.max(12, z - 4))}
                    className="p-1.5 rounded bg-white dark:bg-[#1B1F2B] hover:bg-stone-100 dark:hover:bg-white/[0.1] text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-white/[0.1] cursor-pointer"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-[10px] font-mono text-stone-600 dark:text-stone-400 tabular-nums w-10 text-center">
                    {pxPerSec}px/s
                  </span>
                  <button
                    type="button"
                    aria-label="Phóng to timeline"
                    onClick={() => setPxPerSec((z) => Math.min(48, z + 4))}
                    className="p-1.5 rounded bg-white dark:bg-[#1B1F2B] hover:bg-stone-100 dark:hover:bg-white/[0.1] text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-white/[0.1] cursor-pointer"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  {isCustomSceneOrder && (
                    <button
                      type="button"
                      onClick={onResetSceneOrder}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded bg-orange-100 dark:bg-orange-400/15 hover:bg-orange-200 dark:hover:bg-orange-400/25 text-orange-800 dark:text-orange-200 border border-orange-300 dark:border-orange-400/40 cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Đặt lại thứ tự</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500 dark:text-stone-400 border-t border-stone-200/80 dark:border-white/[0.06] pt-1.5">
                <span>
                  Kéo thả thẻ cảnh (hoặc bấm nút mũi tên trái/phải) để đổi thứ tự phát &amp; xuất video.
                </span>
                <span className="font-mono text-stone-700 dark:text-stone-300 tabular-nums">
                  Tổng: {allScenes.length} cảnh · {formatTimeDisplay(timelineTrackLayout.fullDur)}
                </span>
              </div>
            </div>
          </div>

          {/* Multi-Track Scrollable Timeline Workspace */}
          {allScenes.length === 0 ? (
            <div className="flex-1 rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.08] flex flex-col items-center justify-center p-6 text-center">
              <p className="text-sm font-medium text-stone-800 dark:text-stone-200">
                Chưa có cảnh nào trên Timeline
              </p>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 max-w-xs">
                Hãy nhập kịch bản hoặc dùng nút Gợi ý Kịch bản ở cột trái để dựng các track cảnh.
              </p>
            </div>
          ) : (
            <div className="flex-1 min-h-0 rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.08] overflow-auto p-2.5">
              <div
                className="relative flex flex-col gap-2.5"
                style={{ width: `${timelineTrackLayout.totalWidthPx}px`, minWidth: '100%' }}
              >
                {/* Playhead Vertical Needle */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0 z-20 w-0.5 bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.65)]"
                  style={{ left: `${Math.max(2, playheadPx)}px` }}
                >
                  <div className="w-2 h-2 -ml-[3px] bg-orange-400 rotate-45 rounded-[1px]" />
                </div>

                {/* Time Ruler */}
                <div
                  role="button"
                  tabIndex={0}
                  aria-label="Thước thời gian timeline — bấm để tua tới vị trí"
                  onClick={handleRulerClick}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight') {
                      e.preventDefault();
                      onSeek(Math.min(totalDuration, currentTime + 1));
                    } else if (e.key === 'ArrowLeft') {
                      e.preventDefault();
                      onSeek(Math.max(0, currentTime - 1));
                    }
                  }}
                  className="relative h-6 border-b border-stone-200 dark:border-white/[0.08] select-none cursor-pointer flex items-end"
                >
                  {timelineTrackLayout.items.map((item) => (
                    <div
                      key={`tick-${item.scene.index}`}
                      style={{ width: `${item.widthPx}px` }}
                      className="shrink-0 h-full border-l border-stone-300 dark:border-white/[0.1] pl-2.5 flex items-center justify-between pr-1.5 text-[10px] font-mono text-stone-500 dark:text-stone-400 tabular-nums"
                    >
                      <span>{item.scene.startTime.toFixed(1)}s</span>
                      <span className="text-stone-400 dark:text-stone-500">{item.scene.duration.toFixed(1)}s</span>
                    </div>
                  ))}
                </div>

                {/* Track 1: Reorderable Scene Cards (Media + Script Line) */}
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-wider font-semibold text-stone-500 dark:text-stone-400 px-0.5">
                    <span className="inline-flex items-center gap-1">
                      <Film className="w-3 h-3 text-orange-600 dark:text-orange-300" />
                      <span>Track 1 · Cảnh &amp; Hình ảnh (Kéo thả đổi thứ tự)</span>
                    </span>
                    {isCustomSceneOrder && (
                      <span className="text-sky-700 dark:text-sky-300 normal-case font-normal">
                        Đã tùy chỉnh thứ tự
                      </span>
                    )}
                  </div>

                  <div
                    role="list"
                    aria-label="Danh sách cảnh trên Timeline chi tiết"
                    className="flex items-stretch gap-0"
                  >
                    {timelineTrackLayout.items.map(({ scene: sc, widthPx }, idx) => {
                      const isActive = idx === globalActiveSceneIndex;
                      const isDragging = dragFromIdx === idx;
                      const isDropTarget =
                        dragOverIdx === idx && dragFromIdx !== null && dragFromIdx !== idx;
                      const origIdx = sc.sourceIndex ?? sc.index;
                      const isMoved = origIdx !== sc.index;

                      return (
                        <div
                          key={`tl-scene-${origIdx}-${idx}`}
                          role="listitem"
                          data-testid="timeline-scene-card"
                          data-scene-index={idx}
                          data-source-index={origIdx}
                          draggable={!isExporting}
                          tabIndex={0}
                          aria-label={`Cảnh ${idx + 1}${isMoved ? ` (Gốc #${origIdx + 1})` : ''}: ${sc.text || 'Cảnh không chữ'}`}
                          onDragStart={(e) => {
                            if (isExporting) return;
                            setDragFromIdx(idx);
                            setDragOverIdx(idx);
                            e.dataTransfer.effectAllowed = 'move';
                            e.dataTransfer.setData('text/plain', String(idx));
                          }}
                          onDragOver={(e) => {
                            if (isExporting) return;
                            e.preventDefault();
                            e.dataTransfer.dropEffect = 'move';
                            if (dragOverIdx !== idx) setDragOverIdx(idx);
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            if (isExporting) return;
                            const rawFrom = e.dataTransfer.getData('text/plain');
                            const parsedFrom =
                              dragFromIdx !== null
                                ? dragFromIdx
                                : rawFrom !== ''
                                ? Number(rawFrom)
                                : -1;
                            if (
                              Number.isInteger(parsedFrom) &&
                              parsedFrom >= 0 &&
                              parsedFrom < allScenes.length &&
                              parsedFrom !== idx
                            ) {
                              onReorderScenes(parsedFrom, idx);
                            }
                            setDragFromIdx(null);
                            setDragOverIdx(null);
                          }}
                          onDragEnd={() => {
                            setDragFromIdx(null);
                            setDragOverIdx(null);
                          }}
                          onKeyDown={(e) => {
                            if (isExporting) return;
                            if (e.key === 'ArrowLeft' && idx > 0) {
                              e.preventDefault();
                              onReorderScenes(idx, idx - 1);
                            } else if (e.key === 'ArrowRight' && idx < allScenes.length - 1) {
                              e.preventDefault();
                              onReorderScenes(idx, idx + 1);
                            }
                          }}
                          onClick={() => onJumpToScene(sc.startTime)}
                          style={{ width: `${widthPx}px` }}
                          className={`group shrink-0 pr-1.5 focus:outline-none cursor-grab active:cursor-grabbing ${
                            isDragging ? 'opacity-45' : ''
                          }`}
                        >
                          <div
                            className={`h-full rounded-lg border p-2 flex flex-col gap-1.5 transition-all select-none ${
                              isDropTarget
                                ? 'border-orange-400 ring-2 ring-orange-400/60 bg-orange-100 dark:bg-orange-400/20'
                                : isActive
                                ? 'border-orange-400 bg-orange-50 dark:bg-orange-400/12'
                                : 'border-stone-200 dark:border-white/[0.08] bg-white dark:bg-[#151821] hover:border-orange-300 dark:hover:border-white/25'
                            }`}
                          >
                            {/* Card Header: Grip + Index + Move Left/Right */}
                            <div className="flex items-center justify-between gap-1 text-[10px] tabular-nums">
                              <div className="flex items-center gap-1 min-w-0">
                                <GripVertical className="w-3 h-3 text-stone-400 dark:text-stone-500 group-hover:text-orange-500 shrink-0" />
                                <span
                                  className={`font-semibold truncate ${
                                    isActive
                                      ? 'text-orange-700 dark:text-orange-300'
                                      : 'text-stone-800 dark:text-stone-200'
                                  }`}
                                >
                                  Cảnh {idx + 1}
                                </span>
                                {isMoved && (
                                  <span className="font-mono text-sky-700 dark:text-sky-300 bg-sky-100 dark:bg-sky-500/15 px-1 rounded">
                                    #{origIdx + 1}
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-0.5 shrink-0">
                                <button
                                  type="button"
                                  disabled={idx === 0 || isExporting}
                                  aria-label={`Đẩy Cảnh ${idx + 1} lên trước`}
                                  title="Đẩy lên trước"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onReorderScenes(idx, idx - 1);
                                  }}
                                  className="p-0.5 rounded bg-stone-100 dark:bg-white/[0.08] hover:bg-stone-200 dark:hover:bg-white/[0.16] disabled:opacity-30 text-stone-700 dark:text-stone-300 cursor-pointer"
                                >
                                  <ChevronLeft className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === allScenes.length - 1 || isExporting}
                                  aria-label={`Đẩy Cảnh ${idx + 1} ra sau`}
                                  title="Đẩy ra sau"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onReorderScenes(idx, idx + 1);
                                  }}
                                  className="p-0.5 rounded bg-stone-100 dark:bg-white/[0.08] hover:bg-stone-200 dark:hover:bg-white/[0.16] disabled:opacity-30 text-stone-700 dark:text-stone-300 cursor-pointer"
                                >
                                  <ChevronRight className="w-3 h-3" />
                                </button>
                              </div>
                            </div>

                            {/* Card Thumbnail + Text Excerpt */}
                            <div className="flex items-start gap-2 min-w-0">
                              {sc.media.kind === 'video' && !sc.media.thumbUrl ? (
                                <div className="w-9 h-12 rounded bg-stone-200 dark:bg-[#090B0F] border border-stone-300 dark:border-white/[0.1] flex items-center justify-center shrink-0">
                                  <Film className="w-3.5 h-3.5 text-orange-600 dark:text-orange-300" />
                                </div>
                              ) : (
                                <img
                                  src={
                                    sc.media.kind === 'video'
                                      ? sc.media.thumbUrl
                                      : sc.media.url
                                  }
                                  alt={`Thumb cảnh ${idx + 1}`}
                                  referrerPolicy="no-referrer"
                                  draggable={false}
                                  className="w-9 h-12 rounded object-cover shrink-0 bg-stone-200 dark:bg-[#090B0F] border border-stone-300 dark:border-white/[0.1]"
                                />
                              )}
                              <div className="min-w-0 flex-1">
                                <p className="text-[11px] leading-snug text-stone-800 dark:text-stone-200 line-clamp-2">
                                  {sc.text || '(Không có chữ)'}
                                </p>
                                <span className="text-[9px] font-mono text-stone-500 dark:text-stone-400 mt-1 block">
                                  {sc.startTime.toFixed(1)}s–{sc.endTime.toFixed(1)}s
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Track 2: Voice & Subtitle Timing Lane */}
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-wider font-semibold text-stone-500 dark:text-stone-400 px-0.5">
                    <span className="inline-flex items-center gap-1">
                      <Mic className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                      <span>
                        Track 2 · Giọng đọc ({VOICE_MODE_SHORT_LABEL[voiceMode]}
                        {settings.normalizeVoiceEnabled
                          ? ` · Chuẩn hóa ${settings.normalizeVoiceTargetDb} dBFS`
                          : ''}
                        )
                      </span>
                    </span>
                  </div>

                  <div className="flex items-stretch gap-0">
                    {timelineTrackLayout.items.map(({ scene: sc, widthPx }, idx) => {
                      const speechRatio =
                        sc.duration > 0
                          ? Math.max(0.25, Math.min(1, sc.audioDuration / sc.duration))
                          : 0.85;
                      const hasPauseTail = speechRatio < 0.94;
                      return (
                        <div
                          key={`tl-voice-${idx}`}
                          style={{ width: `${widthPx}px` }}
                          className="shrink-0 pr-1.5"
                        >
                          <button
                            type="button"
                            onClick={() => onJumpToScene(sc.startTime)}
                            className="w-full h-9 rounded-md border border-emerald-300 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/35 hover:border-emerald-500 dark:hover:border-emerald-400/60 overflow-hidden flex items-stretch text-left cursor-pointer"
                          >
                            <div
                              style={{ width: `${Math.round(speechRatio * 100)}%` }}
                              className="h-full bg-emerald-100/90 dark:bg-emerald-500/20 border-r border-emerald-300 dark:border-emerald-500/30 px-2 flex items-center justify-between gap-1 min-w-0"
                            >
                              <span className="text-[10px] font-medium text-emerald-900 dark:text-emerald-200 truncate">
                                {sc.audioName ||
                                  `${VOICE_MODE_SHORT_LABEL[voiceMode]} · ${sc.words.length} từ`}
                              </span>
                              <span className="text-[9px] font-mono text-emerald-700 dark:text-emerald-300/80 shrink-0">
                                {sc.audioDuration.toFixed(1)}s
                              </span>
                            </div>
                            {hasPauseTail && (
                              <div className="flex-1 bg-white/80 dark:bg-stone-900/70 flex items-center justify-center text-[9px] font-mono text-stone-500 dark:text-stone-400 px-1 truncate">
                                nghỉ
                              </div>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Track 3: Hook, BGM & CTA Bed */}
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-wider font-semibold text-stone-500 dark:text-stone-400 px-0.5">
                    <span className="inline-flex items-center gap-1">
                      <Music2 className="w-3 h-3 text-sky-600 dark:text-sky-400" />
                      <span>Track 3 · Hook, Nhạc nền &amp; CTA</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 h-7 rounded-md bg-white dark:bg-[#151821] border border-stone-200 dark:border-white/[0.08] px-2 text-[10px] font-mono">
                    {settings.hookEnabled && (
                      <span className="px-1.5 py-0.5 rounded bg-orange-100 dark:bg-orange-400/20 border border-orange-300 dark:border-orange-400/40 text-orange-800 dark:text-orange-200 shrink-0 truncate max-w-[200px]">
                        HOOK: {settings.hookAlwaysVisible ? 'Toàn video' : `${settings.hookDuration}s`}
                      </span>
                    )}
                    <span className="flex-1 truncate text-sky-800 dark:text-sky-300 bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/25 rounded px-2 py-0.5">
                      {selectedBgmName
                        ? `BGM: ${selectedBgmName} (${Math.round(settings.bgmVolume * 100)}% · từ ${settings.bgmStartOffset.toFixed(1)}s)`
                        : 'BGM: Không dùng nhạc nền'}
                    </span>
                    {settings.ctaEnabled && (
                      <span className="px-1.5 py-0.5 rounded bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/35 text-rose-700 dark:text-rose-300 shrink-0">
                        CTA +{settings.ctaDuration.toFixed(1)}s
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Transport & Scrubber Bar (Video) OR Photo Slide Pager & Quick Download (Photo) */}
      <div className="flex flex-col gap-2.5 pt-3 border-t border-stone-200/90 dark:border-white/[0.07] min-w-0">
        {isPhotoMode ? (
          <>
            <div
              data-testid="photo-slide-pager"
              className="flex flex-wrap items-center justify-between gap-2 min-w-0"
            >
              {scenes.length > 1 ? (
                <div className="flex items-center gap-1.5 min-w-0">
                  <button
                    type="button"
                    data-testid="photo-prev-btn"
                    disabled={safePhotoIdx <= 0 || isExporting}
                    onClick={() => onSelectPhotoIndex?.(Math.max(0, safePhotoIdx - 1))}
                    aria-label="Ảnh trước"
                    className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg bg-[#FAF6F2] dark:bg-white/[0.05] hover:bg-orange-100 dark:hover:bg-white/[0.1] border border-stone-200 dark:border-white/[0.08] disabled:opacity-35 text-xs font-medium text-stone-700 dark:text-stone-200 transition-colors shrink-0 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Ảnh trước</span>
                  </button>

                  {scenes.length <= 7 ? (
                    <div className="flex items-center gap-1 overflow-x-auto">
                      {scenes.map((_, idx) => (
                        <button
                          key={`photo-pill-${idx}`}
                          type="button"
                          data-testid={`photo-slide-btn-${idx}`}
                          onClick={() => onSelectPhotoIndex?.(idx)}
                          className={`min-w-[28px] h-8 px-2 rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer tabular-nums ${
                            idx === safePhotoIdx
                              ? 'bg-[#FB923C] text-stone-950 shadow-xs'
                              : 'bg-[#FAF6F2] dark:bg-white/[0.05] text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-white/[0.08] hover:border-orange-300'
                          }`}
                        >
                          {idx + 1}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <span className="px-2.5 h-8 inline-flex items-center rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.08] text-xs font-mono font-semibold text-stone-800 dark:text-stone-200 tabular-nums whitespace-nowrap">
                      {`${safePhotoIdx + 1} / ${scenes.length}`}
                    </span>
                  )}

                  <button
                    type="button"
                    data-testid="photo-next-btn"
                    disabled={safePhotoIdx >= scenes.length - 1 || isExporting}
                    onClick={() => onSelectPhotoIndex?.(Math.min(scenes.length - 1, safePhotoIdx + 1))}
                    aria-label="Ảnh tiếp theo"
                    className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg bg-[#FAF6F2] dark:bg-white/[0.05] hover:bg-orange-100 dark:hover:bg-white/[0.1] border border-stone-200 dark:border-white/[0.08] disabled:opacity-35 text-xs font-medium text-stone-700 dark:text-stone-200 transition-colors shrink-0 cursor-pointer"
                  >
                    <span className="hidden sm:inline">Ảnh tiếp</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 min-w-0 text-xs text-stone-600 dark:text-stone-300">
                  <span className="px-2.5 py-1 rounded-lg bg-[#FAF6F2] dark:bg-white/[0.05] border border-stone-200 dark:border-white/[0.08] font-medium text-stone-800 dark:text-stone-200 whitespace-nowrap">
                    {scenes.length === 1
                      ? '1 ảnh bài đăng · Đã gộp toàn bộ kịch bản'
                      : 'Chưa có nội dung ảnh'}
                  </span>
                </div>
              )}

              <div className="flex items-center gap-1.5 shrink-0">
                {onExportCurrentPhoto && (
                  <button
                    type="button"
                    data-testid="download-current-photo-btn"
                    disabled={scenes.length === 0 || isExporting}
                    onClick={onExportCurrentPhoto}
                    className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg bg-[#FB923C] hover:bg-[#FDBA74] disabled:opacity-45 text-stone-950 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>
                      {scenes.length > 1
                        ? `Tải ảnh #${safePhotoIdx + 1}`
                        : `Tải ảnh (.${photoExportFormat === 'jpeg' ? 'JPG' : 'PNG'})`}
                    </span>
                  </button>
                )}
                {scenes.length > 1 && onExportAllPhotos && (
                  <button
                    type="button"
                    data-testid="download-all-photos-btn"
                    disabled={isExporting}
                    onClick={onExportAllPhotos}
                    className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-45 text-stone-950 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Tải cả {scenes.length} ảnh (.ZIP)</span>
                  </button>
                )}
              </div>
            </div>

            <div className="hidden sm:flex items-center justify-between text-[10px] text-stone-500 dark:text-stone-400 px-0.5 select-none">
              <span>Mẹo: Kéo thả chữ phụ đề (Y) và Watermark trực tiếp trên ảnh xem trước</span>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
              <button
                type="button"
                disabled={scenes.length === 0 || isExporting}
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Tạm dừng xem trước' : 'Phát xem trước'}
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-orange-400 hover:bg-orange-300 disabled:opacity-45 text-stone-950 transition-colors shrink-0 cursor-pointer shadow-xs"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                )}
              </button>

              <button
                type="button"
                disabled={scenes.length === 0 || isExporting}
                onClick={onRestart}
                aria-label="Phát lại từ đầu"
                title="Về đầu (00:00)"
                className="inline-flex items-center justify-center w-8 h-9 rounded-lg bg-stone-100 dark:bg-white/[0.05] hover:bg-stone-200 dark:hover:bg-white/[0.1] disabled:opacity-45 text-stone-700 dark:text-stone-200 transition-colors shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                disabled={scenes.length <= 1 || activeSceneIndex <= 0 || isExporting}
                onClick={() => {
                  const prev = scenes[Math.max(0, activeSceneIndex - 1)];
                  if (prev) {
                    const transDur =
                      settings.transitionStyle === 'none'
                        ? 0
                        : Math.max(0.2, Math.min(1.2, settings.transitionDurationSec || 0.45));
                    const offset = !isPlaying && prev.index > 0 ? transDur : 0;
                    onSeek(Math.min(prev.endTime - 0.05, prev.startTime + offset));
                  }
                }}
                aria-label="Cảnh trước"
                title="Cảnh trước (← hoặc J)"
                className="hidden sm:inline-flex items-center justify-center w-8 h-9 rounded-lg bg-stone-100 dark:bg-white/[0.05] hover:bg-stone-200 dark:hover:bg-white/[0.1] disabled:opacity-35 text-stone-700 dark:text-stone-300 transition-colors shrink-0 cursor-pointer"
              >
                <SkipBack className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                disabled={scenes.length <= 1 || activeSceneIndex >= scenes.length - 1 || isExporting}
                onClick={() => {
                  const next = scenes[Math.min(scenes.length - 1, activeSceneIndex + 1)];
                  if (next) {
                    const transDur =
                      settings.transitionStyle === 'none'
                        ? 0
                        : Math.max(0.2, Math.min(1.2, settings.transitionDurationSec || 0.45));
                    const offset = !isPlaying ? transDur : 0;
                    onSeek(Math.min(next.endTime - 0.05, next.startTime + offset));
                  }
                }}
                aria-label="Cảnh tiếp theo"
                title="Cảnh tiếp theo (→ hoặc L)"
                className="hidden sm:inline-flex items-center justify-center w-8 h-9 rounded-lg bg-stone-100 dark:bg-white/[0.05] hover:bg-stone-200 dark:hover:bg-white/[0.1] disabled:opacity-35 text-stone-700 dark:text-stone-300 transition-colors shrink-0 cursor-pointer"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>

              <input
                type="range"
                aria-label="Thanh tua thời gian video"
                min={0}
                max={Math.max(0.1, totalDuration)}
                step={0.05}
                value={Math.min(currentTime, totalDuration)}
                disabled={scenes.length === 0 || isExporting}
                onChange={(e) => onSeek(Number(e.target.value))}
                className="flex-1 min-w-0 w-full accent-orange-400 cursor-pointer mx-1"
              />

              <div className="text-[11px] sm:text-xs font-mono text-stone-700 dark:text-stone-300 tabular-nums whitespace-nowrap shrink-0">
                {formatTimeDisplay(currentTime)} / {formatTimeDisplay(totalDuration)}
              </div>
            </div>

            <div
              data-testid="keyboard-shortcuts-hint"
              className="hidden sm:flex items-center justify-between text-[10px] text-stone-500 dark:text-stone-400 px-0.5 select-none"
            >
              <span>Phím tắt: Space Phát/Dừng · ← / → Đổi cảnh · R Về đầu · Ctrl+Z Hoàn tác</span>
            </div>
          </>
        )}

        {/* Export Progress & Multi-artifact Download Box */}
        {(isExporting || exportStatus || exportedArtifacts.length > 0) && (
          <div className="rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.08] px-3 py-2.5 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-stone-700 dark:text-stone-300 truncate">
                {exportStatus || (isPhotoMode ? 'Sẵn sàng xuất ảnh' : 'Sẵn sàng xuất video')}
              </span>
              {isExporting && (
                <span className="text-xs font-mono text-orange-700 dark:text-orange-300 tabular-nums shrink-0">
                  {Math.round(exportProgress * 100)}%
                </span>
              )}
            </div>
            {isExporting && (
              <div className="w-full h-1.5 bg-stone-200 dark:bg-white/[0.08] rounded-full overflow-hidden">
                <div
                  className="h-full bg-orange-400 transition-[width] duration-150"
                  style={{ width: `${Math.round(exportProgress * 100)}%` }}
                />
              </div>
            )}
            {!isExporting && exportedArtifacts.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {exportedArtifacts.map((art, idx) => (
                  <a
                    key={`${art.filename}-${idx}`}
                    href={art.url}
                    download={art.filename}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-stone-950 bg-emerald-400 hover:bg-emerald-300 rounded-md transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3 h-3" />
                    <span>{art.label}</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
};
