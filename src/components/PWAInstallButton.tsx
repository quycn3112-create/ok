import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

function isCapacitorNative(): boolean {
  if (typeof window === 'undefined') return false;
  const cap = (window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  return Boolean(cap?.isNativePlatform?.());
}

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled || isCapacitorNative()) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#D9B44A]/60 bg-[#FAF3DC] px-3 py-1.5 text-xs font-semibold text-[#132A1E] transition hover:bg-[#f4e8c1]"
      >
        <Download className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Cài đặt ứng dụng Offline</span>
        <span className="sm:hidden">Cài đặt</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DDE2DC] bg-white px-3 py-1.5 text-xs font-medium text-[#1B3B2B] hover:bg-[#F5F6F3]"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Cài lên thiết bị</span>
          <span className="sm:hidden">Cài đặt</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
              <h3 className="text-base font-bold text-[#142018]">Cài đặt trên iPhone / iPad</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#334139]">
                1. Nhấn nút <strong>Chia sẻ (Share)</strong> trên thanh công cụ Safari.
                <br />
                2. Chọn <strong>Thêm vào Màn hình chính</strong> để dùng hoàn toàn offline.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 min-h-[44px] w-full rounded-lg bg-[#1B3B2B] py-2 text-sm font-semibold text-white"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
