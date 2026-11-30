import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';

interface CaptionModalProps {
  open: boolean;
  initialCaption: string;
  srtContent?: string;
  onClose: () => void;
  onCopied: () => void;
}

export const CaptionModal: React.FC<CaptionModalProps> = ({
  open,
  initialCaption,
  srtContent = '',
  onClose,
  onCopied,
}) => {
  const [text, setText] = useState(initialCaption);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setText(initialCaption);
      setCopied(false);
    }
  }, [open, initialCaption]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text.trim());
    } catch {
      // fallback
    }
    setCopied(true);
    onCopied();
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([text.trim()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DaoLy_Caption_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadSrt = () => {
    if (!srtContent.trim()) return;
    const blob = new Blob([srtContent], { type: 'application/x-subrip;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DaoLy_PhuDe_${Date.now()}.srt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="caption-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 dark:bg-black/75 backdrop-blur-[2px] p-4"
    >
      <div className="w-full max-w-xl rounded-xl bg-white dark:bg-[#151821] border border-stone-200 dark:border-white/[0.1] shadow-2xl flex flex-col overflow-hidden text-stone-900 dark:text-stone-100">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-stone-200 dark:border-white/[0.08]">
          <h2 id="caption-modal-title" className="text-sm font-bold text-orange-700 dark:text-orange-300">
            Caption & Hashtag Chuẩn TikTok / Shorts / Reels
          </h2>
          <button
            type="button"
            aria-label="Đóng cửa sổ Caption"
            onClick={onClose}
            className="p-1.5 text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 rounded-md cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-3">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={10}
            aria-label="Nội dung Caption và Hashtag gợi ý"
            className="w-full rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.1] p-3 text-sm text-stone-900 dark:text-stone-100 leading-relaxed focus:outline-none focus:border-orange-400 resize-y"
          />

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            {srtContent.trim().length > 0 && (
              <button
                type="button"
                data-testid="download-srt-btn"
                onClick={handleDownloadSrt}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/70 border border-emerald-300 dark:border-emerald-500/40 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Tải .SRT</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-stone-800 dark:text-stone-200 bg-stone-100 dark:bg-white/[0.08] hover:bg-stone-200 dark:hover:bg-white/[0.14] border border-stone-200 dark:border-white/[0.1] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Tải _Caption.txt</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-stone-950 bg-orange-400 hover:bg-orange-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer shadow-xs"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Đã copy Caption' : 'Copy toàn bộ Caption'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
