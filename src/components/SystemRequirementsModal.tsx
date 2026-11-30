import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bug,
  CheckCircle2,
  Cpu,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import {
  SYSTEM_SPEC_ROWS,
  inspectBrowserCapabilities,
  readCurrentBrowserEnvironment,
} from '../utils/systemRequirements';
import type {
  ClearExpiredMediaCacheResult,
  MediaMemoryDebugSnapshot,
} from '../utils/mediaMemoryManager';

interface SystemRequirementsModalProps {
  open: boolean;
  onClose: () => void;
  onInspectMemoryDebug?: () => MediaMemoryDebugSnapshot;
  onRunExpiredMediaCleanup?: () => ClearExpiredMediaCacheResult;
}

function formatDebugUrl(url: string): string {
  if (url.length <= 58) return url;
  return `${url.slice(0, 32)}…${url.slice(-22)}`;
}

export const SystemRequirementsModal: React.FC<SystemRequirementsModalProps> = ({
  open,
  onClose,
  onInspectMemoryDebug,
  onRunExpiredMediaCleanup,
}) => {
  const [showMemoryDebug, setShowMemoryDebug] = useState(false);
  const [memorySnapshot, setMemorySnapshot] =
    useState<MediaMemoryDebugSnapshot | null>(null);
  const [cleanupMessage, setCleanupMessage] = useState<string | null>(null);
  const debugSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) {
      setShowMemoryDebug(false);
      setCleanupMessage(null);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const browserSummary = useMemo(() => {
    if (!open) return null;
    return inspectBrowserCapabilities(readCurrentBrowserEnvironment());
  }, [open]);

  if (!open) return null;

  const refreshMemorySnapshot = () => {
    if (!onInspectMemoryDebug) return;
    setMemorySnapshot(onInspectMemoryDebug());
  };

  const handleToggleMemoryDebug = () => {
    if (!onInspectMemoryDebug) return;
    const nextOpen = !showMemoryDebug;
    setShowMemoryDebug(nextOpen);
    if (nextOpen) {
      setMemorySnapshot(onInspectMemoryDebug());
      setCleanupMessage(null);
      window.requestAnimationFrame(() => {
        debugSectionRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      });
    }
  };

  const handleManualExpiredCleanup = () => {
    if (!onRunExpiredMediaCleanup) return;
    const result = onRunExpiredMediaCleanup();
    refreshMemorySnapshot();
    const timeLabel = new Date(result.checkedAt).toLocaleTimeString('vi-VN');
    if (result.revokedUrls.length === 0 && result.removedCacheKeys.length === 0) {
      setCleanupMessage(
        `Dọn dẹp RAM thành công (${timeLabel}): bộ nhớ media đã tối ưu, không có Object URL hết hạn.`
      );
    } else {
      setCleanupMessage(
        `Dọn dẹp RAM thành công (${timeLabel}): đã thu hồi ${result.revokedUrls.length} Object URL và giải phóng ${result.removedCacheKeys.length} phần tử cache dư thừa.`
      );
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="system-req-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 dark:bg-black/75 backdrop-blur-[2px] p-4"
    >
      <div className="w-full max-w-4xl max-h-[90vh] rounded-xl bg-white dark:bg-[#151821] border border-stone-200 dark:border-white/[0.1] shadow-2xl flex flex-col overflow-hidden text-stone-900 dark:text-stone-100">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-stone-200 dark:border-white/[0.08] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Cpu className="w-4 h-4 text-orange-600 dark:text-orange-300 shrink-0" />
            <h2
              id="system-req-modal-title"
              className="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100 truncate"
            >
              Cấu hình yêu cầu phần mềm
            </h2>
          </div>
          <button
            type="button"
            aria-label="Đóng cửa sổ Cấu hình"
            onClick={onClose}
            className="p-2 text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Tier Overview Strip */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.08] p-4 space-y-1.5">
              <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                Cấu hình tối thiểu
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                HD 720p · Video ngắn dưới 60 giây
              </p>
              <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed pt-1">
                Đủ để soạn kịch bản, xem trước khung hình, ghép nhạc nền và xuất video HD 720p ổn định trên máy phổ thông.
              </p>
            </div>

            <div className="rounded-lg bg-orange-50/70 dark:bg-[#0E1015] border border-orange-300 dark:border-orange-400/35 p-4 space-y-1.5">
              <h3 className="text-sm font-semibold text-orange-800 dark:text-orange-300">
                Cấu hình yêu cầu mượt (Khuyến nghị)
              </h3>
              <p className="text-xs text-orange-700 dark:text-orange-200/80 tabular-nums">
                Full HD 1080p · Giọng AI .ONNX · Xuất hàng loạt
              </p>
              <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed pt-1">
                Chạy mượt tổng hợp giọng AI Piper .ONNX trên máy, khử nhiễu âm thanh, xuất MP4 1080p và dựng hàng loạt nhiều video.
              </p>
            </div>
          </div>

          {/* Comparison Table (Desktop) / Stacked Comparison Rows (Mobile) */}
          <div className="rounded-lg border border-stone-200 dark:border-white/[0.08] bg-[#FAF6F2] dark:bg-[#0E1015]">
            <div className="hidden md:grid md:grid-cols-[200px_minmax(0,1fr)_minmax(0,1fr)] gap-4 px-4 py-3 border-b border-stone-200 dark:border-white/[0.08] bg-stone-100/80 dark:bg-white/[0.03] text-xs font-semibold text-stone-700 dark:text-stone-300 rounded-t-lg">
              <div>Thành phần</div>
              <div>Cấu hình tối thiểu</div>
              <div className="text-orange-700 dark:text-orange-300">Cấu hình yêu cầu / Khuyến nghị</div>
            </div>

            <div className="divide-y divide-stone-200 dark:divide-white/[0.08]">
              {SYSTEM_SPEC_ROWS.map((row) => (
                <div
                  key={row.id}
                  data-testid={`spec-row-${row.id}`}
                  className="px-4 py-3.5 grid grid-cols-1 md:grid-cols-[200px_minmax(0,1fr)_minmax(0,1fr)] gap-2.5 md:gap-4 items-start"
                >
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                      {row.component}
                    </span>
                    <span className="text-[11px] text-stone-500 dark:text-stone-400 leading-snug">
                      {row.impactNote}
                    </span>
                  </div>

                  <div className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed tabular-nums">
                    <span className="md:hidden block text-[11px] font-medium text-stone-500 dark:text-stone-400 mb-0.5">
                      Tối thiểu:
                    </span>
                    {row.minimum}
                  </div>

                  <div className="text-xs text-orange-800 dark:text-orange-200 leading-relaxed tabular-nums">
                    <span className="md:hidden block text-[11px] font-medium text-orange-700 dark:text-orange-300 mb-0.5">
                      Yêu cầu mượt:
                    </span>
                    {row.recommended}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Live Browser Capability Readback */}
          {browserSummary && (
            <div className="rounded-lg border border-stone-200 dark:border-white/[0.08] bg-[#FAF6F2] dark:bg-[#0E1015] p-4 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                  Khả năng thiết bị &amp; trình duyệt hiện tại
                </h3>
                <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                  {browserSummary.cpuThreads !== null && (
                    <span>{browserSummary.cpuThreads} luồng CPU</span>
                  )}
                  {browserSummary.cpuThreads !== null &&
                    browserSummary.deviceMemoryGb !== null && (
                      <span aria-hidden="true">·</span>
                    )}
                  {browserSummary.deviceMemoryGb !== null && (
                    <span>RAM trình duyệt báo cáo ~{browserSummary.deviceMemoryGb} GB</span>
                  )}
                  {(browserSummary.cpuThreads !== null ||
                    browserSummary.deviceMemoryGb !== null) && (
                    <span aria-hidden="true">·</span>
                  )}
                  <span
                    className={
                      browserSummary.meetsRecommendedExport
                        ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                        : 'text-orange-700 dark:text-orange-300 font-medium'
                    }
                  >
                    {browserSummary.supportedCount}/{browserSummary.totalCount} chuẩn API sẵn sàng
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {browserSummary.checks.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-md border border-stone-200 dark:border-white/[0.06] bg-white dark:bg-white/[0.02] px-3 py-2 flex items-start gap-2"
                  >
                    {item.supported ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-orange-600 dark:text-orange-400 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 flex flex-col">
                      <span className="text-[11px] font-medium text-stone-800 dark:text-stone-200 leading-snug">
                        {item.label}
                      </span>
                      <span
                        className={`text-[11px] mt-0.5 ${
                          item.supported ? 'text-emerald-700 dark:text-emerald-300' : 'text-orange-700 dark:text-orange-300'
                        }`}
                      >
                        {item.statusText}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Expandable Media Cache & ObjectUrlRegistry Debug Panel */}
          {showMemoryDebug && memorySnapshot && (
            <div
              ref={debugSectionRef}
              data-testid="media-memory-debug-panel"
              className="rounded-lg border border-sky-300 dark:border-sky-500/35 bg-[#FAF6F2] dark:bg-[#0E1015] p-4 flex flex-col gap-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-semibold text-sky-800 dark:text-sky-300">
                    Debug bộ nhớ Media (ObjectUrlRegistry &amp; mediaCacheRef)
                  </h3>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                    Chu kỳ tự dọn cache hết hạn: mỗi 30 phút · Cập nhật lúc{' '}
                    {new Date(memorySnapshot.capturedAt).toLocaleTimeString('vi-VN')}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={refreshMemorySnapshot}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium text-stone-800 dark:text-stone-200 bg-white dark:bg-white/[0.06] hover:bg-stone-100 dark:hover:bg-white/[0.12] border border-stone-200 dark:border-white/[0.1] rounded-md transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Làm mới</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="rounded-md border border-stone-200 dark:border-white/[0.07] bg-white dark:bg-white/[0.02] p-3">
                  <div className="text-[11px] text-stone-500 dark:text-stone-400">
                    Object URL trong ObjectUrlRegistry
                  </div>
                  <div
                    data-testid="debug-object-url-count"
                    className="text-lg font-bold text-sky-700 dark:text-sky-300 tabular-nums mt-0.5"
                  >
                    {memorySnapshot.managedObjectUrlCount}
                  </div>
                  <div className="text-[11px] text-stone-500 dark:text-stone-400 tabular-nums">
                    Đã thu hồi trong phiên: {memorySnapshot.revokedObjectUrlCount}
                  </div>
                </div>

                <div className="rounded-md border border-stone-200 dark:border-white/[0.07] bg-white dark:bg-white/[0.02] p-3">
                  <div className="text-[11px] text-stone-500 dark:text-stone-400">
                    MediaElement trong mediaCacheRef
                  </div>
                  <div
                    data-testid="debug-media-cache-count"
                    className="text-lg font-bold text-orange-700 dark:text-orange-300 tabular-nums mt-0.5"
                  >
                    {memorySnapshot.cachedElementCount}
                  </div>
                  <div className="text-[11px] text-stone-500 dark:text-stone-400 tabular-nums">
                    Đang giữ mạnh (Active): {memorySnapshot.lifecycleActiveCount}
                  </div>
                </div>

                <div className="rounded-md border border-stone-200 dark:border-white/[0.07] bg-white dark:bg-white/[0.02] p-3">
                  <div className="text-[11px] text-stone-500 dark:text-stone-400">
                    WeakRef đang còn tham chiếu sống
                  </div>
                  <div
                    data-testid="debug-weakref-count"
                    className="text-lg font-bold text-emerald-700 dark:text-emerald-300 tabular-nums mt-0.5"
                  >
                    {memorySnapshot.lifecycleWeakAliveCount}
                  </div>
                  <div className="text-[11px] text-stone-500 dark:text-stone-400">
                    Tự giải phóng khi GC thu gom
                  </div>
                </div>
              </div>

              <div className="rounded-md border border-stone-200 dark:border-white/[0.07] bg-white dark:bg-[#0E1015] divide-y divide-stone-200 dark:divide-white/[0.06] max-h-52 overflow-y-auto">
                {memorySnapshot.elements.length === 0 ? (
                  <p className="px-3 py-2.5 text-xs text-stone-500 dark:text-stone-400">
                    Chưa có MediaElement nào đang nằm trong mediaCacheRef.
                  </p>
                ) : (
                  memorySnapshot.elements.map((el) => (
                    <div
                      key={el.url}
                      className="px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-stone-800 dark:text-stone-200 uppercase">
                            {el.kind === 'video'
                              ? 'Video'
                              : el.kind === 'image'
                              ? 'Ảnh'
                              : 'Media'}
                          </span>
                          <span
                            className={`font-medium ${
                              el.status === 'error'
                                ? 'text-rose-600 dark:text-rose-400'
                                : el.status === 'loading'
                                ? 'text-orange-700 dark:text-orange-300'
                                : 'text-emerald-700 dark:text-emerald-400'
                            }`}
                          >
                            {el.statusLabel}
                          </span>
                          <span className="text-stone-500 dark:text-stone-400 tabular-nums">
                            {el.detail}
                          </span>
                        </div>
                        <div
                          title={el.url}
                          className="font-mono text-[10px] text-stone-500 dark:text-stone-400 truncate mt-0.5"
                        >
                          {formatDebugUrl(el.url)}
                        </div>
                      </div>
                      <div className="text-[10px] font-mono text-stone-500 dark:text-stone-400 shrink-0">
                        {el.isBlob ? 'blob:' : 'static'} ·{' '}
                        {el.inLifecycleActive ? 'Active' : 'WeakOnly'}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {memorySnapshot.managedObjectUrls.length > 0 && (
                <div className="rounded-md border border-stone-200 dark:border-white/[0.07] bg-white dark:bg-[#0E1015] p-2.5">
                  <div className="text-[11px] font-medium text-stone-700 dark:text-stone-300 mb-1">
                    Danh sách Object URL đang được ObjectUrlRegistry giữ ({memorySnapshot.managedObjectUrls.length}):
                  </div>
                  <div className="max-h-24 overflow-y-auto space-y-0.5 font-mono text-[10px] text-sky-700 dark:text-sky-300/90">
                    {memorySnapshot.managedObjectUrls.map((u) => (
                      <div key={u} className="truncate" title={u}>
                        {u}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* RAM Cleanup Status Banner */}
        {cleanupMessage && (
          <div
            role="status"
            data-testid="ram-cleanup-status"
            className="px-5 py-2.5 border-t border-emerald-300 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/40 flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-200 shrink-0"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{cleanupMessage}</span>
          </div>
        )}

        {/* Footer */}
        <div className="px-4 sm:px-5 py-3 border-t border-stone-200 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 shrink-0 bg-[#FAF6F2] dark:bg-[#0E1015]">
          <p className="text-xs text-stone-500 dark:text-stone-400 flex-1 min-w-0">
            Gợi ý: Nếu máy có RAM 4 GB, hãy chọn chất lượng xuất 720p để render nhanh hơn ~2.2 lần.
          </p>
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto sm:shrink-0 sm:justify-end">
            {onRunExpiredMediaCleanup && (
              <button
                type="button"
                onClick={handleManualExpiredCleanup}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 border border-emerald-300 dark:border-emerald-500/35 rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <Trash2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-300" />
                <span>Dọn dẹp RAM</span>
              </button>
            )}
            {onInspectMemoryDebug && (
              <button
                type="button"
                aria-expanded={showMemoryDebug}
                onClick={handleToggleMemoryDebug}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-sky-800 dark:text-sky-200 bg-sky-50 dark:bg-sky-500/15 hover:bg-sky-100 dark:hover:bg-sky-500/25 border border-sky-300 dark:border-sky-500/35 rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <Bug className="w-3.5 h-3.5 text-sky-600 dark:text-sky-300" />
                <span>
                  {showMemoryDebug ? 'Ẩn debug bộ nhớ' : 'Debug bộ nhớ Media'}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-stone-950 bg-orange-400 hover:bg-orange-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300 ml-auto sm:ml-0 shadow-xs"
            >
              Đã hiểu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
