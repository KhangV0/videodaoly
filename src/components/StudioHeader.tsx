import React from 'react';
import {
  Clock,
  Download,
  Film,
  Image as ImageIcon,
  Loader2,
  Moon,
  Redo2,
  Square,
  Sun,
  Undo2,
} from 'lucide-react';
import type { StudioMode } from '../types/studio';
import type { ExportDurationEstimate } from '../utils/sceneEngine';
import type { StudioThemeMode } from '../utils/studioTheme';
import { PWAInstallButton } from './PWAInstallButton';

export type ActiveMobileTab = 'input' | 'preview' | 'viral';

interface StudioHeaderProps {
  studioMode: StudioMode;
  onStudioModeChange: (mode: StudioMode) => void;
  theme: StudioThemeMode;
  onToggleTheme: () => void;
  onNavigateWorkspace: (target: 'script' | 'scenes' | 'audio' | 'media' | 'filters') => void;
  onOpenCaption: () => void;
  onOpenBatch: () => void;
  onOpenTracker: () => void;
  trackerCount: number;
  onOpenSystemRequirements: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  isExporting: boolean;
  canExport: boolean;
  estimatedExport: ExportDurationEstimate;
  photoSlideCount?: number;
  photoAspectRatioLabel?: string;
  onExportClick: () => void;
  onCancelExport: () => void;
}

export const StudioHeader: React.FC<StudioHeaderProps> = ({
  studioMode,
  onStudioModeChange,
  theme,
  onToggleTheme,
  onNavigateWorkspace,
  onOpenCaption,
  onOpenBatch,
  onOpenTracker,
  trackerCount,
  onOpenSystemRequirements,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  isExporting,
  canExport,
  estimatedExport,
  photoSlideCount = 0,
  photoAspectRatioLabel = '1:1',
  onExportClick,
  onCancelExport,
}) => {
  const isPhotoMode = studioMode === 'photo';
  const speedSuffix = estimatedExport.usesSpeechSpeed
    ? `${estimatedExport.voiceSpeed.toFixed(2)}x`
    : null;
  const partSuffix =
    estimatedExport.partCount > 1 ? `${estimatedExport.partCount} phần` : null;
  const detailParts = [partSuffix, speedSuffix].filter(Boolean);
  const detailText = detailParts.length > 0 ? ` (${detailParts.join(' · ')})` : '';

  return (
    <header className="h-14 shrink-0 border-b border-stone-200/90 dark:border-white/[0.08] bg-white/90 dark:bg-[#13161E]/95 backdrop-blur-md px-2.5 sm:px-5 lg:px-6 flex items-center justify-between gap-1.5 sm:gap-2.5 lg:gap-4 transition-colors overflow-x-clip">
      {/* Zone 1: Clean single-element Brand Wordmark */}
      <a
        href="#top"
        onClick={(e) => {
          e.preventDefault();
          onNavigateWorkspace('script');
        }}
        className="text-sm sm:text-base lg:text-lg font-bold tracking-tight text-stone-900 dark:text-stone-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 rounded"
      >
        Đạo Lý <span className="text-orange-600 dark:text-orange-300">Studio</span>
      </a>

      {/* Zone 2: Primary Studio Mode Switcher (Video | Ảnh) + Deduplicated Tool Links */}
      <nav
        aria-label="Điều hướng công cụ"
        className="flex items-center gap-2 sm:gap-3 lg:gap-5 text-[13px] font-medium text-stone-600 dark:text-stone-300 min-w-0 shrink-0"
      >
        <div
          role="tablist"
          aria-label="Chế độ tạo nội dung"
          className="inline-flex items-center p-0.5 rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.08] shrink-0"
        >
          <button
            type="button"
            role="tab"
            data-testid="studio-mode-video-tab"
            aria-selected={studioMode === 'video'}
            onClick={() => onStudioModeChange('video')}
            className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 text-[11px] sm:text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              studioMode === 'video'
                ? 'bg-[#FB923C] text-stone-950 shadow-xs'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
            }`}
          >
            <Film className="w-3.5 h-3.5 shrink-0" />
            <span>Video</span>
          </button>
          <button
            type="button"
            role="tab"
            data-testid="studio-mode-photo-tab"
            aria-selected={studioMode === 'photo'}
            onClick={() => onStudioModeChange('photo')}
            className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 text-[11px] sm:text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              studioMode === 'photo'
                ? 'bg-[#FB923C] text-stone-950 shadow-xs'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5 shrink-0" />
            <span>Ảnh</span>
          </button>
        </div>

        <span
          aria-hidden="true"
          className="hidden md:inline-block h-4 w-px bg-stone-200 dark:bg-white/[0.1] shrink-0"
        />

        <div className="hidden md:flex items-center gap-4 lg:gap-5">
          <button
            type="button"
            onClick={onOpenCaption}
            className="hover:text-orange-600 dark:hover:text-orange-300 hover:underline underline-offset-4 decoration-orange-400/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 rounded py-1"
          >
            Caption
          </button>
          {!isPhotoMode && (
            <button
              type="button"
              data-testid="open-batch-nav-btn"
              onClick={onOpenBatch}
              className="hover:text-orange-600 dark:hover:text-orange-300 hover:underline underline-offset-4 decoration-orange-400/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 rounded py-1"
            >
              Hàng loạt
            </button>
          )}
          <button
            type="button"
            data-testid="open-content-tracker-nav-btn"
            onClick={onOpenTracker}
            className="inline-flex items-center gap-1 hover:text-orange-600 dark:hover:text-orange-300 hover:underline underline-offset-4 decoration-orange-400/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 rounded py-1"
          >
            <span>Sổ nội dung</span>
            {trackerCount > 0 && (
              <span className="text-[11px] font-mono font-semibold text-orange-600 dark:text-orange-300 tabular-nums">
                ({trackerCount})
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={onOpenSystemRequirements}
            className="hidden xl:inline-flex hover:text-orange-600 dark:hover:text-orange-300 hover:underline underline-offset-4 decoration-orange-400/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 rounded py-1"
          >
            Hệ thống
          </button>
        </div>
      </nav>

      {/* Zone 3: Theme Switch, History Controls, Install & Primary Export CTA */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        <button
          type="button"
          data-testid="theme-toggle-btn"
          aria-label={theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
          aria-pressed={theme === 'dark'}
          title={theme === 'dark' ? 'Đang ở chế độ Tối — bấm để chuyển chế độ Sáng' : 'Đang ở chế độ Sáng — bấm để chuyển chế độ Tối'}
          onClick={onToggleTheme}
          className="inline-flex items-center gap-1.5 h-8 px-2 sm:px-2.5 rounded-lg border border-stone-200 dark:border-white/[0.1] bg-[#FAF6F2] dark:bg-[#1B1F2A] hover:border-orange-300 dark:hover:border-orange-400/45 text-stone-700 dark:text-stone-200 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-3.5 h-3.5 text-orange-300 shrink-0" />
              <span className="hidden sm:inline">Sáng</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-orange-600 shrink-0" />
              <span className="hidden sm:inline">Tối</span>
            </>
          )}
        </button>

        <div
          className="hidden sm:inline-flex items-center rounded-lg border border-stone-200 dark:border-white/[0.1] bg-[#FAF6F2] dark:bg-[#1B1F2A] p-0.5 shrink-0"
          role="group"
          aria-label="Lịch sử chỉnh sửa"
        >
          <button
            type="button"
            data-testid="studio-undo-btn"
            aria-label="Hoàn tác (Ctrl+Z)"
            title="Hoàn tác thay đổi trước đó (Ctrl+Z)"
            disabled={!canUndo}
            onClick={onUndo}
            className="inline-flex items-center justify-center w-7 h-7 rounded-md text-stone-700 dark:text-stone-200 hover:bg-orange-100/70 dark:hover:bg-white/[0.08] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            data-testid="studio-redo-btn"
            aria-label="Làm lại (Ctrl+Y)"
            title="Làm lại thay đổi đã hoàn tác (Ctrl+Y hoặc Ctrl+Shift+Z)"
            disabled={!canRedo}
            onClick={onRedo}
            className="inline-flex items-center justify-center w-7 h-7 rounded-md text-stone-700 dark:text-stone-200 hover:bg-orange-100/70 dark:hover:bg-white/[0.08] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="hidden sm:inline-flex">
          <PWAInstallButton />
        </div>

        <div className="flex items-center gap-2 shrink-0 sm:pl-1.5 sm:border-l border-stone-200 dark:border-white/[0.08]">
          {isPhotoMode ? (
            <div
              data-testid="photo-export-summary"
              aria-label={`Số ảnh sẽ xuất ${photoSlideCount} ảnh tỷ lệ ${photoAspectRatioLabel}`}
              className="hidden sm:flex flex-col items-end justify-center leading-tight tabular-nums whitespace-nowrap"
            >
              <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-orange-700 dark:text-orange-300">
                <ImageIcon className="w-3 h-3 text-orange-500 dark:text-orange-300 shrink-0" />
                <span>{photoSlideCount} ảnh</span>
              </span>
              <span className="text-[10px] text-stone-500 dark:text-stone-400">
                Tỷ lệ {photoAspectRatioLabel}
              </span>
            </div>
          ) : (
            <div
              data-testid="export-estimated-duration"
              aria-label={`Thời lượng video dự kiến ${estimatedExport.formattedDuration}${detailText}`}
              className="hidden sm:flex flex-col items-end justify-center leading-tight tabular-nums whitespace-nowrap"
            >
              <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-orange-700 dark:text-orange-300">
                <Clock className="w-3 h-3 text-orange-500 dark:text-orange-300 shrink-0" />
                <span>{estimatedExport.formattedDuration}</span>
              </span>
              {detailParts.length > 0 && (
                <span className="text-[10px] text-stone-500 dark:text-stone-400">
                  {detailParts.join(' · ')}
                </span>
              )}
            </div>
          )}

          {isExporting ? (
            <button
              type="button"
              onClick={onCancelExport}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-4 h-9 text-xs sm:text-sm font-semibold text-white bg-rose-600 hover:bg-rose-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
            >
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              <Square className="w-3 h-3 fill-current shrink-0" />
              <span className="sm:hidden">Dừng</span>
              <span className="hidden sm:inline">Dừng xuất</span>
            </button>
          ) : (
            <button
              type="button"
              data-testid="header-export-btn"
              disabled={!canExport}
              onClick={onExportClick}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-4 h-9 text-xs sm:text-sm font-semibold text-stone-950 bg-[#FB923C] hover:bg-[#FDBA74] disabled:opacity-45 disabled:cursor-not-allowed rounded-lg shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
            >
              <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="sm:hidden">Xuất</span>
              <span className="hidden sm:inline">
                {isPhotoMode ? 'Xuất ảnh' : 'Xuất video'}
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
