import React, { useEffect, useState } from 'react';
import { MonitorDown, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();
  const [showGuideModal, setShowGuideModal] = useState(false);

  useEffect(() => {
    if (!showGuideModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowGuideModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGuideModal]);

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      <div className="inline-flex items-center gap-1.5 shrink-0">
        {!isOnline && (
          <span
            data-testid="pwa-offline-badge"
            title="Đang chạy ngoại tuyến (Offline) bằng dữ liệu đã lưu sẵn trên máy"
            className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300 whitespace-nowrap"
          >
            <WifiOff className="w-3 h-3 shrink-0" />
            <span className="hidden sm:inline">Offline</span>
          </span>
        )}

        {!isInstalled && (
          <button
            type="button"
            data-testid="pwa-install-btn"
            onClick={() => void handleInstallClick()}
            title="Cài phần mềm Đạo Lý Studio ra màn hình máy tính / điện thoại để dùng offline"
            className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 h-8 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 ${
              isInstallable
                ? 'bg-orange-100 dark:bg-orange-400/15 hover:bg-orange-200/80 dark:hover:bg-orange-400/25 border-orange-300 dark:border-orange-400/45 text-orange-800 dark:text-orange-200'
                : 'bg-[#FAF6F2] dark:bg-[#1B1F2A] hover:border-orange-300 dark:hover:border-orange-400/40 border-stone-200 dark:border-white/[0.1] text-stone-700 dark:text-stone-200'
            }`}
          >
            {isIOS ? (
              <Smartphone className="w-3.5 h-3.5 text-orange-600 dark:text-orange-300 shrink-0" />
            ) : (
              <MonitorDown className="w-3.5 h-3.5 text-orange-600 dark:text-orange-300 shrink-0" />
            )}
            <span className="sm:hidden">Cài</span>
            <span className="hidden lg:inline">Cài App</span>
          </button>
        )}
      </div>

      {showGuideModal && (
        <div
          role="dialog"
          data-testid="pwa-install-modal"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowGuideModal(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-stone-200 dark:border-white/[0.12] bg-white dark:bg-[#151821] p-5 shadow-2xl text-stone-900 dark:text-stone-100">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="pwa-install-guide-title"
                  className="text-base font-bold text-stone-900 dark:text-stone-100"
                >
                  Cài Đạo Lý Studio thành ứng dụng Offline
                </h2>
                <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                  Mở độc lập ngoài trình duyệt, chạy mượt kể cả khi tắt mạng.
                </p>
              </div>
              <button
                type="button"
                aria-label="Đóng hướng dẫn cài đặt"
                onClick={() => setShowGuideModal(false)}
                className="p-1.5 rounded-lg text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-white/[0.08] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
              {isIOS ? (
                <div className="rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.08] p-3 space-y-1.5">
                  <p className="font-semibold text-orange-700 dark:text-orange-300">
                    Trên iPhone / iPad (Safari):
                  </p>
                  <p>1. Nhấn nút <strong>Chia sẻ (Share)</strong> ở thanh công cụ Safari.</p>
                  <p>2. Cuộn xuống chọn <strong>Thêm vào MH chính (Add to Home Screen)</strong>.</p>
                  <p>3. Nhấn <strong>Thêm</strong> để mở như app độc lập trên màn hình.</p>
                </div>
              ) : (
                <>
                  <div className="rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.08] p-3 space-y-1">
                    <p className="font-semibold text-orange-700 dark:text-orange-300">
                      Trên Máy tính (Chrome / Edge / Cốc Cốc):
                    </p>
                    <p>
                      Mở link ứng dụng trong tab trình duyệt chính, bấm biểu tượng{' '}
                      <strong>Cài đặt (màn hình có mũi tên ↓)</strong> ở góc phải thanh địa chỉ hoặc vào menu <strong>⋮ → Truyền, lưu và chia sẻ → Cài đặt ứng dụng</strong>.
                    </p>
                  </div>
                  <div className="rounded-lg bg-[#FAF6F2] dark:bg-[#0E1015] border border-stone-200 dark:border-white/[0.08] p-3 space-y-1">
                    <p className="font-semibold text-emerald-700 dark:text-emerald-300">
                      Trên Điện thoại Android (Chrome):
                    </p>
                    <p>
                      Bấm menu <strong>⋮</strong> góc trên phải → chọn{' '}
                      <strong>Cài đặt ứng dụng (Install app)</strong> để đưa ra màn hình chính.
                    </p>
                  </div>
                </>
              )}
              <p className="text-[11px] text-stone-500 dark:text-stone-400">
                * Service Worker &amp; kho font/ảnh mặc định đã được đóng gói sẵn để hoạt động offline 100% sau lần mở đầu tiên.
              </p>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="px-4 py-2 rounded-lg bg-[#FB923C] hover:bg-[#FDBA74] text-xs font-semibold text-stone-950 cursor-pointer"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
