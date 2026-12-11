import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const WelcomeSplashScreen: React.FC = () => {
  const { setHasEnteredApp, setScreen } = useApp();

  const handleEnterApp = () => {
    setScreen('learner_dashboard');
    setHasEnteredApp(true);
  };

  return (
    <div className="app-safe-top app-safe-bottom relative flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-[#FDF8E4] px-4 py-4 select-none sm:px-10 sm:py-8">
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
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-4 pt-1 sm:gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20, scale: 0.92 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="animate-soft-float flex h-20 w-20 items-center justify-center sm:h-36 sm:w-36 md:h-44 md:w-44"
        >
          <img
            src="/assets/aistudio/logo-quan-doi-nhan-dan-viet-nam-vector-03_f6880e92.png"
            alt="Logo Quân đội nhân dân Việt Nam"
            className="max-h-full max-w-full object-contain drop-shadow-lg select-none"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20, scale: 0.92 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="animate-soft-float flex h-20 w-20 items-center justify-center sm:h-36 sm:w-36 md:h-44 md:w-44"
        >
          <img
            src="/assets/aistudio/image_32338283.png"
            alt="Logo Lữ đoàn 214"
            className="max-h-full max-w-full object-contain drop-shadow-lg select-none"
          />
        </motion.div>
      </header>

      {/* Centered Grand Clickable Plaque — 1-Tap Direct Entry */}
      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center pb-10 sm:pb-16">
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 18, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          whileHover={{ scale: 1.025, y: -3 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleEnterApp}
          className="gpu-layer app-tile group relative w-full overflow-hidden rounded-3xl border-[3px] border-[#F2C94C] bg-gradient-to-br from-[#8B0E0E] via-[#B71C1C] to-[#7F1D1D] p-1.5 text-center shadow-[0_16px_40px_rgba(127,29,29,0.42)] transition"
        >
          <span
            aria-hidden="true"
            className="animate-gold-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />
          <div className="relative z-10 rounded-2xl border border-[#FDE68A]/55 px-5 py-7 sm:px-14 sm:py-12">
            <span className="block text-sm font-bold tracking-[0.22em] text-[#FFE066] sm:text-2xl">
              PHẦN MỀM
            </span>
            <span
              className="mt-2 block text-2xl font-bold leading-[1.35] tracking-wide text-[#FFFDF2] sm:text-5xl"
              style={{ textShadow: '0 3px 12px rgba(0, 0, 0, 0.45)' }}
            >
              BỔ TRỢ HỌC TẬP CHÍNH TRỊ
            </span>
            <span className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#FDE68A]/70 bg-black/20 px-5 py-2 text-xs font-bold tracking-wide text-[#FFE999] transition group-hover:bg-black/30 sm:mt-7 sm:text-sm">
              <span>Vào bảng chức năng</span>
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </motion.button>
      </main>

      <div className="h-2 sm:h-4" aria-hidden="true" />
    </div>
  );
};
