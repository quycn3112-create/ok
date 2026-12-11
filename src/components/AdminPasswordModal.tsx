import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AdminPasswordModal: React.FC = () => {
  const {
    repo,
    showAdminAuthModal,
    setShowAdminAuthModal,
    setHasEnteredApp,
    setAdminMode,
    setScreen,
  } = useApp();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [verifying, setVerifying] = useState(false);

  if (!showAdminAuthModal) return null;

  const handleClose = () => {
    setPassword('');
    setError('');
    setShowAdminAuthModal(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repo) return;
    if (!password) {
      setError('Vui lòng nhập mật khẩu quản trị.');
      return;
    }

    setVerifying(true);
    const ok = await repo.verifyAdminPassword(password);
    setVerifying(false);

    if (ok) {
      setHasEnteredApp(true);
      setAdminMode(true);
      setScreen('editor_hub');
      handleClose();
    } else {
      setError('Mật khẩu quản trị không chính xác.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1E15]/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-auth-title"
    >
      <div className="w-full max-w-md rounded-xl border border-[#DDE2DC] bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1B3B2B] text-[#D9B44A]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h3 id="admin-auth-title" className="text-lg font-bold text-[#142018]">
                Xác thực quyền Quản trị viên
              </h3>
              <p className="text-xs text-[#4B5B51]">
                Dành cho cán bộ quản lý nội dung, ngân hàng câu hỏi và sao lưu dữ liệu
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#142018]">
              Mật khẩu Quản trị
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              placeholder="Nhập mật khẩu quản trị"
              className="w-full rounded-lg border border-[#CED6CE] px-3.5 py-2.5 text-sm text-[#142018] focus:border-[#1B3B2B] focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/15"
              autoFocus
            />
            <p className="mt-1.5 text-xs text-[#4B5B51]">
              Mật khẩu mặc định ban đầu: <span className="font-mono font-semibold text-[#1B3B2B]">admin123</span> (có thể đổi trong Cài đặt).
            </p>
          </div>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-sm text-[#B91C1C]">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={handleClose}
              className="whitespace-nowrap rounded-lg border border-[#DDE2DC] px-4 py-2 text-sm font-medium text-[#334139] hover:bg-[#F5F6F3]"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={verifying}
              className="whitespace-nowrap rounded-lg bg-[#1B3B2B] px-5 py-2 text-sm font-semibold text-white hover:bg-[#132A1E] disabled:opacity-60"
            >
              {verifying ? 'Đang kiểm tra...' : 'Đăng nhập Quản trị'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
