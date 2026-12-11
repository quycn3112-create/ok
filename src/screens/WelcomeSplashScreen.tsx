import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const WelcomeSplashScreen: React.FC = () => {
  const { repo, activeUser, refreshData, setHasEnteredApp, setScreen } = useApp();

  const [showInfoForm, setShowInfoForm] = useState(false);
  const [fullName, setFullName] = useState('');
  const [rank, setRank] = useState('');
  const [position, setPosition] = useState('');
  const [unit, setUnit] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (activeUser) {
      setFullName(activeUser.fullName);
      setRank(activeUser.rank);
      setPosition(activeUser.position);
      setUnit(activeUser.unit);
    }
  }, [activeUser]);

  const handleOpenInfoForm = () => {
    setErrorMsg('');
    setShowInfoForm(true);
  };

  const handleEnterApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !rank.trim() || !position.trim() || !unit.trim()) {
      setErrorMsg('Vui lòng nhập đầy đủ Họ và tên, Cấp bậc, Chức vụ và Đơn vị.');
      return;
    }
    setErrorMsg('');
    if (repo) {
      await repo.saveUserProfile({
        id: activeUser?.id,
        fullName: fullName.trim(),
        rank: rank.trim(),
        position: position.trim(),
        unit: unit.trim(),
      });
      refreshData();
    }
    setShowInfoForm(false);
    setScreen('learner_dashboard');
    setHasEnteredApp(true);
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#FDF8E4] px-4 py-5 sm:px-10 sm:py-8">
      <img
        src="/assets/aistudio/image_af25d5d9.png"
        alt="Nền Trang chủ Phần mềm bổ trợ học tập chính trị"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom select-none"
      />

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(255, 250, 232, 0.78) 0%, rgba(255, 249, 228, 0.34) 60%, rgba(255, 249, 228, 0.08) 100%)',
        }}
      />

      {/* Top Left (Quân đội) & Top Right (Lữ đoàn 214) Balanced Logos */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-6">
        <motion.div
          initial={{ opacity: 0, x: -24, scale: 0.9 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          className="animate-soft-float flex h-28 w-28 items-center justify-center sm:h-40 sm:w-40 md:h-44 md:w-44"
        >
          <img
            src="/assets/aistudio/logo-quan-doi-nhan-dan-viet-nam-vector-03_f6880e92.png"
            alt="Logo Quân đội nhân dân Việt Nam"
            className="max-h-full max-w-full object-contain drop-shadow-lg select-none"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 24, scale: 0.9 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          className="animate-soft-float flex h-28 w-28 items-center justify-center sm:h-40 sm:w-40 md:h-44 md:w-44"
        >
          <img
            src="/assets/aistudio/image_32338283.png"
            alt="Logo Lữ đoàn 214"
            className="max-h-full max-w-full object-contain drop-shadow-lg select-none"
          />
        </motion.div>
      </header>

      {/* Centered Grand Clickable Plaque Only */}
      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center pb-14 sm:pb-20">
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 22, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          whileHover={{ scale: 1.03, y: -4 }}
          whileTap={{ scale: 0.965 }}
          onClick={handleOpenInfoForm}
          className="gpu-layer app-tile animate-pulse-gold group relative w-full overflow-hidden rounded-3xl border-[3px] border-[#F2C94C] bg-gradient-to-br from-[#8B0E0E] via-[#B71C1C] to-[#7F1D1D] p-1.5 text-center transition"
        >
          <span
            aria-hidden="true"
            className="animate-gold-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />
          <div className="relative z-10 rounded-2xl border border-[#FDE68A]/55 px-8 py-8 sm:px-14 sm:py-12">
            <span className="block text-base font-bold tracking-[0.22em] text-[#FFE066] sm:text-2xl">
              PHẦN MỀM
            </span>
            <span
              className="mt-2 block text-3xl font-bold leading-[1.35] tracking-wide text-[#FFFDF2] sm:text-5xl"
              style={{ textShadow: '0 3px 12px rgba(0, 0, 0, 0.45)' }}
            >
              BỔ TRỢ HỌC TẬP CHÍNH TRỊ
            </span>
          </div>
        </motion.button>
      </main>

      <div className="h-2 sm:h-4" aria-hidden="true" />

      {/* Modal Revealed After Clicking the Plaque */}
      <AnimatePresence>
        {showInfoForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="app-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          >
            <motion.form
              onSubmit={handleEnterApp}
              initial={{ opacity: 0, scale: 0.92, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="gpu-layer w-full max-w-lg overflow-hidden rounded-2xl border-2 border-[#F2C94C] bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b-2 border-[#F2C94C] bg-gradient-to-r from-[#7F1D1D] via-[#A31616] to-[#7F1D1D] px-5 py-4 text-white">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-5 w-5 text-[#FFE999]" />
                  <h2 className="text-base font-bold tracking-wide text-[#FFE999] sm:text-lg">
                    NHẬP THÔNG TIN CỦA BẠN
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowInfoForm(false)}
                  aria-label="Đóng bảng nhập thông tin"
                  className="rounded-lg p-1 text-[#FFE999] transition hover:bg-black/25"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4 p-5 sm:p-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#334139]">
                      Họ và tên <span className="text-[#B91C1C]">*</span>
                    </label>
                    <input
                      type="text"
                      autoFocus
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ví dụ: Nguyễn Văn An"
                      className="w-full rounded-lg border border-[#CED6CE] bg-white px-3.5 py-2.5 text-sm text-[#142018] focus:border-[#991B1B] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#334139]">
                      Cấp bậc <span className="text-[#B91C1C]">*</span>
                    </label>
                    <input
                      type="text"
                      value={rank}
                      onChange={(e) => setRank(e.target.value)}
                      placeholder="Ví dụ: Trung sĩ, Thiếu úy..."
                      className="w-full rounded-lg border border-[#CED6CE] bg-white px-3.5 py-2.5 text-sm text-[#142018] focus:border-[#991B1B] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#334139]">
                      Chức vụ <span className="text-[#B91C1C]">*</span>
                    </label>
                    <input
                      type="text"
                      value={position}
                      onChange={(e) => setPosition(e.target.value)}
                      placeholder="Ví dụ: Khẩu đội trưởng, Chiến sĩ..."
                      className="w-full rounded-lg border border-[#CED6CE] bg-white px-3.5 py-2.5 text-sm text-[#142018] focus:border-[#991B1B] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#334139]">
                      Đơn vị <span className="text-[#B91C1C]">*</span>
                    </label>
                    <input
                      type="text"
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      placeholder="Ví dụ: Đại đội 1, Lữ đoàn 214"
                      className="w-full rounded-lg border border-[#CED6CE] bg-white px-3.5 py-2.5 text-sm text-[#142018] focus:border-[#991B1B] focus:outline-none"
                    />
                  </div>
                </div>

                {errorMsg && (
                  <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-[#B91C1C]">
                    {errorMsg}
                  </p>
                )}

                <div className="flex items-center justify-end gap-3 border-t border-[#E7EDE9] pt-4">
                  <button
                    type="button"
                    onClick={() => setShowInfoForm(false)}
                    className="rounded-xl border border-[#DDE2DC] bg-[#F5F6F3] px-4 py-2.5 text-sm font-semibold text-[#334139] transition hover:bg-[#E7EDE9]"
                  >
                    Quay lại
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-2 rounded-xl bg-[#991B1B] px-6 py-2.5 text-sm font-bold text-[#FFE999] shadow-md transition hover:bg-[#7F1D1D]"
                  >
                    <span>Xác nhận &amp; Vào bảng chức năng</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
