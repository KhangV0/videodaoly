import React, { useMemo, useState } from 'react';
import JSZip from 'jszip';
import { Archive, Download, Loader2, Play, Square, X } from 'lucide-react';
import { parseBatchScripts } from '../utils/sceneEngine';
import type { VoiceMode } from '../types/studio';

export interface BatchExportedArtifact {
  filename: string;
  url: string;
  caption: string;
  blob?: Blob;
  srtContent?: string;
}

interface BatchRenderModalProps {
  open: boolean;
  defaultHook: string;
  voiceMode?: VoiceMode;
  isBatchRunning: boolean;
  batchProgress: number;
  batchStatus: string;
  exportedItems: BatchExportedArtifact[];
  onClose: () => void;
  onStartBatch: (rawBatchText: string, rotateMedia: boolean) => void;
  onStopBatch: () => void;
}

const DEFAULT_BATCH_TEMPLATE = [
  'HOOK: 3 SỰ THẬT KHIẾN BẠN TỈNH NGỘ',
  'Đừng bao giờ giải thích bản thân với người không muốn hiểu bạn.',
  'Sự *im lặng* đúng lúc chính là câu trả lời mạnh mẽ nhất.',
  '===',
  'HOOK: ĐỪNG SỢ CÔ ĐƠN KHI CỐ GẮNG',
  'Con đường lên đỉnh cao luôn vắng vẻ và ít người đi cùng.',
  'Hãy *kiên trì* với giá trị của chính mình mỗi ngày.',
].join('\n');

export const BatchRenderModal: React.FC<BatchRenderModalProps> = ({
  open,
  defaultHook,
  voiceMode = 'builtin-tts',
  isBatchRunning,
  batchProgress,
  batchStatus,
  exportedItems,
  onClose,
  onStartBatch,
  onStopBatch,
}) => {
  const [batchText, setBatchText] = useState(DEFAULT_BATCH_TEMPLATE);
  const [rotateMedia, setRotateMedia] = useState(true);
  const [isZipping, setIsZipping] = useState(false);

  const parsedJobs = useMemo(
    () => parseBatchScripts(batchText, defaultHook),
    [batchText, defaultHook]
  );

  const handleDownloadAllZip = async () => {
    if (exportedItems.length === 0 || isZipping) return;
    setIsZipping(true);
    try {
      const zip = new JSZip();
      for (const item of exportedItems) {
        const stem = item.filename.replace(/\.[^.]+$/, '');
        if (item.blob) {
          zip.file(item.filename, item.blob);
        } else {
          try {
            const resp = await fetch(item.url);
            const buf = await resp.arrayBuffer();
            zip.file(item.filename, buf);
          } catch {
            // skip missing blob
          }
        }
        if (item.caption.trim()) {
          zip.file(`${stem}_Caption.txt`, item.caption);
        }
        if (item.srtContent && item.srtContent.trim()) {
          zip.file(`${stem}.srt`, item.srtContent);
        }
      }
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const zipUrl = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = zipUrl;
      a.download = `DaoLy_Batch_${Date.now()}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(zipUrl), 4000);
    } finally {
      setIsZipping(false);
    }
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="batch-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 dark:bg-black/75 backdrop-blur-[2px] p-4"
    >
      <div className="w-full max-w-3xl max-h-[90vh] rounded-xl bg-white dark:bg-[#151821] border border-stone-200 dark:border-white/[0.1] shadow-2xl flex flex-col overflow-hidden text-stone-900 dark:text-stone-100">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-stone-200 dark:border-white/[0.08] shrink-0">
          <div>
            <h2 id="batch-modal-title" className="text-sm font-bold text-orange-700 dark:text-orange-300">
              Chế Độ Xuất Hàng Loạt (Lấy Cấu Hình Kênh Hiện Tại)
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              Dán nhiều kịch bản ngăn cách bởi dòng <span className="font-mono text-stone-800 dark:text-stone-200">===</span>. Có thể ghi dòng đầu mỗi bài là <span className="font-mono text-stone-800 dark:text-stone-200">HOOK: Tiêu đề</span>.
            </p>
          </div>
          <button
            type="button"
            aria-label="Đóng cửa sổ Xuất hàng loạt"
            disabled={isBatchRunning}
            onClick={onClose}
            className="p-1.5 text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 disabled:opacity-40 rounded-md cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-3.5 overflow-y-auto">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="batch-script-box" className="font-medium text-stone-800 dark:text-stone-200">
              Danh sách kịch bản hàng loạt
            </label>
            <span className="text-orange-700 dark:text-orange-300 font-semibold tabular-nums">
              Phát hiện {parsedJobs.length} video
            </span>
          </div>

          <textarea
            id="batch-script-box"
            value={batchText}
            disabled={isBatchRunning}
            onChange={(e) => setBatchText(e.target.value)}
            rows={9}
            className="w-full rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] p-3 text-sm text-stone-900 dark:text-stone-100 leading-relaxed focus:outline-none focus:border-orange-400 resize-y disabled:opacity-60"
          />

          <label className="flex items-center justify-between gap-3 text-xs text-stone-700 dark:text-stone-300 cursor-pointer py-1">
            <span>Xoay vòng ảnh/video thông minh để các video liên tiếp không trùng cảnh mở đầu</span>
            <input
              type="checkbox"
              checked={rotateMedia}
              disabled={isBatchRunning}
              onChange={(e) => setRotateMedia(e.target.checked)}
              className="w-4 h-4 accent-orange-400 cursor-pointer"
            />
          </label>

          {voiceMode === 'builtin-tts' && (
            <div className="rounded-lg bg-orange-50 dark:bg-orange-400/10 border border-orange-200 dark:border-orange-400/35 px-3 py-2 text-xs text-orange-900 dark:text-orange-200 leading-relaxed">
              <strong className="text-orange-800 dark:text-orange-300">Lưu ý âm thanh:</strong> Hiện đang ở chế độ{' '}
              <span className="font-semibold">TTS tích hợp</span> (chỉ đọc nháp khi xem trước,
              trình duyệt không ghi được vào file). Video xuất hàng loạt sẽ chỉ có{' '}
              <span className="font-semibold">nhạc nền</span>; hãy chọn{' '}
              <span className="font-semibold">Model .ONNX</span> hoặc{' '}
              <span className="font-semibold">File giọng</span> nếu muốn có Voice.
            </div>
          )}

          <div className="rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.08] px-3.5 py-2.5 flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-stone-700 dark:text-stone-300">
              <span>{batchStatus || 'Sẵn sàng chạy hàng loạt.'}</span>
              <span className="font-mono text-orange-700 dark:text-orange-300 tabular-nums">
                {Math.round(batchProgress * 100)}%
              </span>
            </div>
            <div className="w-full h-2 bg-stone-200 dark:bg-white/[0.08] rounded-full overflow-hidden">
              <div
                className="h-full bg-orange-400 transition-[width] duration-150"
                style={{ width: `${Math.round(batchProgress * 100)}%` }}
              />
            </div>
          </div>

          {exportedItems.length > 0 && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-stone-700 dark:text-stone-300">
                  Thành phẩm ({exportedItems.length} video + Caption + .SRT)
                </span>
                <button
                  type="button"
                  data-testid="batch-download-zip-btn"
                  disabled={isZipping || isBatchRunning}
                  onClick={handleDownloadAllZip}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-stone-950 bg-emerald-400 hover:bg-emerald-300 disabled:opacity-50 rounded-md whitespace-nowrap cursor-pointer"
                >
                  {isZipping ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Archive className="w-3.5 h-3.5" />
                  )}
                  <span>{isZipping ? 'Đang nén ZIP...' : 'Tải tất cả (.ZIP)'}</span>
                </button>
              </div>
              <div className="flex flex-col gap-1.5 max-h-36 overflow-y-auto pr-1">
                {exportedItems.map((item, idx) => (
                  <div
                    key={`${item.filename}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.08] px-3 py-2"
                  >
                    <span className="text-xs text-stone-800 dark:text-stone-200 truncate">{item.filename}</span>
                    <a
                      href={item.url}
                      download={item.filename}
                      className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-stone-950 bg-emerald-400 hover:bg-emerald-300 rounded-md whitespace-nowrap shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Tải về</span>
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            {isBatchRunning ? (
              <button
                type="button"
                onClick={onStopBatch}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-rose-600 hover:bg-rose-500 rounded-lg transition-colors cursor-pointer"
              >
                <Loader2 className="w-4 h-4 animate-spin" />
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Dừng hàng loạt</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={parsedJobs.length === 0}
                onClick={() => onStartBatch(batchText, rotateMedia)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-stone-950 bg-orange-400 hover:bg-orange-300 disabled:opacity-45 rounded-lg transition-colors cursor-pointer shadow-xs"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Bắt đầu xuất hàng loạt ({parsedJobs.length} video)</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
