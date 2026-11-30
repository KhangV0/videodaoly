import React, { useMemo, useRef, useState } from 'react';
import {
  BookmarkCheck,
  CheckCircle2,
  Download,
  FileUp,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  computeTrackerStats,
  filterTrackerEntries,
  type ContentTrackerEntry,
  type ContentTrackerStatus,
} from '../utils/contentTracker';
import type { ScriptLanguageKey } from '../utils/scriptPerspective';

interface ContentTrackerModalProps {
  open: boolean;
  entries: ContentTrackerEntry[];
  currentHookText: string;
  currentScriptText: string;
  onClose: () => void;
  onSaveCurrentToTracker: (status: ContentTrackerStatus) => void;
  onUpdateStatus: (id: string, status: ContentTrackerStatus) => void;
  onUpdateNote: (id: string, note: string) => void;
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
  onLoadEntryIntoStudio: (entry: ContentTrackerEntry) => void;
  onExportTrackerJson: () => void;
  onImportTrackerJson: (file: File) => void;
}

const STATUS_BADGE_CLASS: Record<ContentTrackerStatus, string> = {
  draft: 'bg-stone-100 dark:bg-stone-700/60 text-stone-700 dark:text-stone-200 border-stone-300 dark:border-stone-600/80',
  exported: 'bg-orange-100 dark:bg-orange-400/20 text-orange-800 dark:text-orange-200 border-orange-300 dark:border-orange-400/45',
  posted: 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-500/45',
};

const LANG_LABEL: Record<ScriptLanguageKey, string> = {
  vi: 'VI',
  en: 'EN',
  bilingual: 'VI/EN',
};

function formatTrackerTime(ts: number): string {
  try {
    return new Date(ts).toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const ContentTrackerModal: React.FC<ContentTrackerModalProps> = ({
  open,
  entries,
  currentHookText,
  currentScriptText,
  onClose,
  onSaveCurrentToTracker,
  onUpdateStatus,
  onUpdateNote,
  onDeleteEntry,
  onClearAll,
  onLoadEntryIntoStudio,
  onExportTrackerJson,
  onImportTrackerJson,
}) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ContentTrackerStatus>('all');
  const [langFilter, setLangFilter] = useState<'all' | ScriptLanguageKey>('all');
  const [channelFilter, setChannelFilter] = useState<string>('all');
  const [confirmClear, setConfirmClear] = useState(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const stats = useMemo(() => computeTrackerStats(entries), [entries]);

  const filteredEntries = useMemo(
    () =>
      filterTrackerEntries(entries, {
        query,
        status: statusFilter,
        language: langFilter,
        channel: channelFilter,
      }),
    [entries, query, statusFilter, langFilter, channelFilter]
  );

  const canSaveCurrent =
    currentHookText.trim().length > 0 || currentScriptText.trim().length > 0;

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="content-tracker-title"
      data-testid="content-tracker-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 dark:bg-black/75 backdrop-blur-[2px] p-4"
    >
      <div className="w-full max-w-4xl max-h-[90vh] rounded-xl bg-white dark:bg-[#151821] border border-stone-200 dark:border-white/[0.1] shadow-2xl flex flex-col overflow-hidden text-stone-900 dark:text-stone-100">
        {/* Header */}
        <div className="flex items-start sm:items-center justify-between gap-3 px-5 py-3.5 border-b border-stone-200 dark:border-white/[0.08] shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <BookmarkCheck className="w-4 h-4 text-orange-600 dark:text-orange-300 shrink-0" />
              <h2
                id="content-tracker-title"
                className="text-sm font-bold text-orange-700 dark:text-orange-300"
              >
                Sổ Theo Dõi Nội Dung Đã Xuất (Chống Trùng Ý Tưởng)
              </h2>
            </div>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              Tự động ghi nhận video đã xuất và tự né kịch bản / Hook cũ khi bấm Gợi ý Kịch bản mới.
            </p>
          </div>
          <button
            type="button"
            aria-label="Đóng Sổ theo dõi nội dung"
            onClick={onClose}
            className="p-1.5 text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 rounded-md cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Summary & Quick Actions */}
        <div className="px-5 py-3 bg-[#FAF6F2] dark:bg-[#0E1015] border-b border-stone-200 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-md bg-white dark:bg-white/[0.05] border border-stone-200 dark:border-white/[0.08] text-stone-800 dark:text-stone-200 font-semibold tabular-nums">
              Tổng: {stats.total}
            </span>
            <span className="px-2.5 py-1 rounded-md bg-orange-100 dark:bg-orange-400/15 border border-orange-300 dark:border-orange-400/35 text-orange-800 dark:text-orange-200 font-medium tabular-nums">
              Đã xuất: {stats.exported}
            </span>
            <span className="px-2.5 py-1 rounded-md bg-emerald-100 dark:bg-emerald-500/15 border border-emerald-300 dark:border-emerald-500/35 text-emerald-800 dark:text-emerald-200 font-medium tabular-nums">
              Đã đăng: {stats.posted}
            </span>
            <span className="px-2.5 py-1 rounded-md bg-stone-100 dark:bg-white/[0.04] border border-stone-200 dark:border-white/[0.08] text-stone-600 dark:text-stone-300 font-medium tabular-nums">
              Nháp: {stats.draft}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={!canSaveCurrent}
              data-testid="tracker-save-current-btn"
              onClick={() => onSaveCurrentToTracker('draft')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-orange-400 hover:bg-orange-300 text-stone-950 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Lưu bài hiện tại</span>
            </button>
            <button
              type="button"
              disabled={!canSaveCurrent}
              data-testid="tracker-mark-posted-current-btn"
              onClick={() => onSaveCurrentToTracker('posted')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 dark:bg-emerald-500/20 hover:bg-emerald-100 dark:hover:bg-emerald-500/30 border border-emerald-300 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-200 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Đánh dấu Đã đăng</span>
            </button>

            <button
              type="button"
              disabled={entries.length === 0}
              onClick={onExportTrackerJson}
              title="Sao lưu toàn bộ Sổ theo dõi ra file .JSON"
              className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium rounded-lg bg-white dark:bg-white/[0.06] hover:bg-stone-100 dark:hover:bg-white/[0.12] text-stone-700 dark:text-stone-200 border border-stone-200 dark:border-white/[0.1] disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Xuất JSON</span>
            </button>

            <input
              ref={importInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImportTrackerJson(file);
                e.currentTarget.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              title="Khôi phục / gộp dữ liệu Sổ từ file .JSON"
              className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium rounded-lg bg-white dark:bg-white/[0.06] hover:bg-stone-100 dark:hover:bg-white/[0.12] text-stone-700 dark:text-stone-200 border border-stone-200 dark:border-white/[0.1] cursor-pointer whitespace-nowrap"
            >
              <FileUp className="w-3.5 h-3.5" />
              <span>Nhập JSON</span>
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="px-5 py-2.5 border-b border-stone-200 dark:border-white/[0.08] bg-[#FAF6F2]/60 dark:bg-[#12151E] flex flex-wrap items-center gap-2 shrink-0">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              data-testid="tracker-search-input"
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tiêu đề Hook, nội dung kịch bản, tên kênh hoặc ghi chú..."
              className="w-full rounded-lg bg-white dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] pl-8 pr-3 py-1.5 text-xs text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:border-orange-400"
            />
          </div>

          <select
            aria-label="Lọc theo trạng thái"
            data-testid="tracker-status-filter"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | ContentTrackerStatus)
            }
            className="rounded-lg bg-white dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] px-2.5 py-1.5 text-xs text-stone-800 dark:text-stone-200 focus:outline-none focus:border-orange-400 cursor-pointer"
          >
            <option value="all">Mọi trạng thái</option>
            <option value="exported">Đã xuất</option>
            <option value="posted">Đã đăng</option>
            <option value="draft">Nháp</option>
          </select>

          <select
            aria-label="Lọc theo ngôn ngữ"
            data-testid="tracker-lang-filter"
            value={langFilter}
            onChange={(e) =>
              setLangFilter(e.target.value as 'all' | ScriptLanguageKey)
            }
            className="rounded-lg bg-white dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] px-2.5 py-1.5 text-xs text-stone-800 dark:text-stone-200 focus:outline-none focus:border-orange-400 cursor-pointer"
          >
            <option value="all">Mọi ngôn ngữ</option>
            <option value="vi">Tiếng Việt</option>
            <option value="en">Tiếng Anh (US/UK)</option>
            <option value="bilingual">Song ngữ</option>
          </select>

          {stats.channels.length > 1 && (
            <select
              aria-label="Lọc theo kênh"
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value)}
              className="rounded-lg bg-white dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] px-2.5 py-1.5 text-xs text-stone-800 dark:text-stone-200 focus:outline-none focus:border-orange-400 cursor-pointer max-w-[160px]"
            >
              <option value="all">Tất cả kênh ({stats.channels.length})</option>
              {stats.channels.map((ch) => (
                <option key={ch} value={ch}>
                  {ch}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Entries List */}
        <div className="flex-1 min-h-0 overflow-y-auto p-5 flex flex-col gap-2.5">
          {filteredEntries.length === 0 ? (
            <div className="py-12 px-4 text-center rounded-xl border border-dashed border-stone-300 dark:border-white/[0.12] bg-[#FAF6F2] dark:bg-[#0E1015]">
              <BookmarkCheck className="w-8 h-8 text-stone-400 dark:text-stone-600 mx-auto mb-2" />
              <p className="text-sm font-medium text-stone-700 dark:text-stone-300">
                {entries.length === 0
                  ? 'Chưa có nội dung nào được lưu trong Sổ theo dõi'
                  : 'Không tìm thấy nội dung khớp với bộ lọc hiện tại'}
              </p>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 max-w-md mx-auto">
                Khi bạn xuất video (đơn hoặc hàng loạt) hoặc bấm &quot;Lưu bài hiện tại&quot;, kịch bản sẽ tự động được lưu ở đây để tránh làm trùng lặp trên các kênh.
              </p>
            </div>
          ) : (
            filteredEntries.map((item) => {
              const firstLine =
                item.scriptText
                  .split(/\r?\n/)
                  .map((l) => l.trim())
                  .find((l) => l.length > 0) ?? '';

              return (
                <div
                  key={item.id}
                  data-testid={`tracker-entry-${item.id}`}
                  className="rounded-xl bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.08] hover:border-orange-300 dark:hover:border-white/20 p-3.5 flex flex-col gap-2.5 transition-colors"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-sky-100 dark:bg-sky-500/15 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-500/30">
                          {LANG_LABEL[item.scriptLanguage]}
                        </span>
                        <span className="px-1.5 py-0.5 text-[10px] font-medium rounded bg-white dark:bg-white/[0.05] text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-white/[0.08]">
                          {item.channelName}
                        </span>
                        {item.aspectRatio && (
                          <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-white dark:bg-white/[0.04] text-stone-500 dark:text-stone-400 border border-stone-200/70 dark:border-transparent">
                            {item.aspectRatio}
                          </span>
                        )}
                        <span className="text-[11px] text-stone-500 dark:text-stone-400 tabular-nums">
                          {item.lineCount} cảnh
                          {item.durationSec > 0 ? ` · ${item.durationSec.toFixed(1)}s` : ''}
                          {' · '}
                          {formatTrackerTime(item.updatedAt)}
                        </span>
                      </div>

                      <h3 className="text-xs sm:text-sm font-bold text-stone-900 dark:text-orange-200 break-words">
                        {item.hookText || '(Chưa đặt tiêu đề Hook)'}
                      </h3>
                      {firstLine && (
                        <p className="text-xs text-stone-600 dark:text-stone-400 mt-1 line-clamp-2 leading-relaxed">
                          {firstLine.replace(/\*+/g, '')}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <select
                        aria-label={`Trạng thái của ${item.hookText || 'kịch bản'}`}
                        value={item.status}
                        onChange={(e) =>
                          onUpdateStatus(
                            item.id,
                            e.target.value as ContentTrackerStatus
                          )
                        }
                        className={`px-2 py-1 text-[11px] font-semibold rounded-md border cursor-pointer focus:outline-none ${STATUS_BADGE_CLASS[item.status]}`}
                      >
                        <option value="draft" className="bg-white dark:bg-[#151821] text-stone-900 dark:text-stone-100">
                          Nháp
                        </option>
                        <option value="exported" className="bg-white dark:bg-[#151821] text-orange-700 dark:text-orange-200">
                          Đã xuất
                        </option>
                        <option value="posted" className="bg-white dark:bg-[#151821] text-emerald-700 dark:text-emerald-200">
                          Đã đăng
                        </option>
                      </select>

                      <button
                        type="button"
                        onClick={() => {
                          onLoadEntryIntoStudio(item);
                          onClose();
                        }}
                        title="Nạp lại tiêu đề và kịch bản này vào trình soạn thảo"
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md bg-orange-100 dark:bg-orange-400/15 hover:bg-orange-200 dark:hover:bg-orange-400/25 border border-orange-300 dark:border-orange-400/35 text-orange-800 dark:text-orange-200 cursor-pointer whitespace-nowrap"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Nạp lại</span>
                      </button>

                      <button
                        type="button"
                        aria-label={`Xóa ${item.hookText || 'mục này'} khỏi Sổ`}
                        onClick={() => onDeleteEntry(item.id)}
                        className="p-1.5 text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-md hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Quick Note / Post Link */}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item.note}
                      onChange={(e) => onUpdateNote(item.id, e.target.value)}
                      placeholder="Ghi chú nhanh (link video đã đăng, giờ đăng, view, kênh phụ...)"
                      className="w-full rounded-md bg-white dark:bg-[#151821] border border-stone-200 dark:border-white/[0.08] focus:border-orange-400 px-2.5 py-1 text-[11px] text-stone-800 dark:text-stone-300 placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none"
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-stone-200 dark:border-white/[0.08] bg-[#FAF6F2] dark:bg-[#0E1015] flex items-center justify-between gap-3 shrink-0">
          <div className="text-[11px] text-stone-500 dark:text-stone-400">
            Hiển thị {filteredEntries.length} / {entries.length} mục (lưu cục bộ trên trình duyệt)
          </div>
          <div className="flex items-center gap-2">
            {entries.length > 0 &&
              (confirmClear ? (
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-rose-600 dark:text-rose-300">Xóa toàn bộ Sổ?</span>
                  <button
                    type="button"
                    onClick={() => {
                      onClearAll();
                      setConfirmClear(false);
                    }}
                    className="px-2.5 py-1 text-xs font-semibold rounded bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
                  >
                    Xác nhận xóa
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-2 py-1 text-xs text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white cursor-pointer"
                  >
                    Hủy
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="px-2.5 py-1 text-xs text-stone-500 dark:text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                >
                  Xóa toàn bộ sổ
                </button>
              ))}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-stone-200 dark:bg-white/[0.08] hover:bg-stone-300 dark:hover:bg-white/[0.15] text-stone-800 dark:text-stone-200 cursor-pointer"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
