import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  ClipboardCheck,
  Film,
  Music,
  Save,
  SlidersHorizontal,
} from 'lucide-react';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { useApp } from '../context/AppContext';

export const LearnerDashboardScreen: React.FC = () => {
  const { setScreen, setHasEnteredApp } = useApp();

  const functionTiles = [
    {
      title: '1. ÔN TẬP',
      gradient: 'from-[#14532D] via-[#166534] to-[#0F2D1E]',
      borderColor: 'border-[#F2C94C]',
      badgeClass: 'bg-[#FEF3C7] text-[#14532D]',
      icon: BookOpen,
      onClick: () => setScreen('learner_study'),
    },
    {
      title: '2. KIỂM TRA THEO CÁC BÀI',
      gradient: 'from-[#991B1B] via-[#B91C1C] to-[#7F1D1D]',
      borderColor: 'border-[#F2C94C]',
      badgeClass: 'bg-[#FEF2F2] text-[#991B1B]',
      icon: ClipboardCheck,
      onClick: () => setScreen('learner_exam'),
    },
    {
      title: '3. HÁT CÙNG CHIẾN SĨ',
      gradient: 'from-[#0F766E] via-[#0D9488] to-[#115E59]',
      borderColor: 'border-[#FDE68A]',
      badgeClass: 'bg-[#CCFBF1] text-[#115E59]',
      icon: Music,
      onClick: () => setScreen('learner_songs'),
    },
    {
      title: '4. XEM VIDEO BỔ TRỢ',
      gradient: 'from-[#1E3A8A] via-[#1D4ED8] to-[#172554]',
      borderColor: 'border-[#F2C94C]',
      badgeClass: 'bg-[#EFF6FF] text-[#1E3A8A]',
      icon: Film,
      onClick: () => setScreen('learner_video'),
    },
    {
      title: '5. LƯU TRỮ KẾT QUẢ',
      gradient: 'from-[#92400E] via-[#B45309] to-[#78350F]',
      borderColor: 'border-[#FDE68A]',
      badgeClass: 'bg-[#FFFBEB] text-[#92400E]',
      icon: Save,
      onClick: () => setScreen('learner_history'),
    },
    {
      title: '6. CHỈNH SỬA',
      gradient: 'from-[#312E81] via-[#3730A3] to-[#1E1B4B]',
      borderColor: 'border-[#F2C94C]',
      badgeClass: 'bg-[#EEF2FF] text-[#312E81]',
      icon: SlidersHorizontal,
      onClick: () => setScreen('editor_hub'),
    },
  ];

  return (
    <div className="relative flex min-h-[100dvh] flex-col overflow-hidden bg-[#FCEAA6] select-none">
      {/* Scene 2 Bronze Drum & Lotus Backdrop */}
      <img
        src="/assets/aistudio/B_O_C_O_THAM_LU_N__1__d636f6c8.png"
        alt="Nền trống đồng và hoa sen Phần mềm bổ trợ học tập chính trị"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom select-none"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(255, 248, 220, 0.36) 0%, rgba(255, 245, 200, 0.12) 55%, rgba(255, 245, 200, 0.0) 100%)',
        }}
      />

      {/* Rich Crimson & Gold Top Bar */}
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="app-safe-top gpu-layer relative z-10 flex items-center justify-between gap-2 border-b-2 border-[#F2C94C] bg-gradient-to-r from-[#7F1D1D] via-[#A31616] to-[#7F1D1D] px-3 pb-2.5 text-white shadow-lg sm:gap-3 sm:px-8 sm:pb-3"
      >
        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          onClick={() => setHasEnteredApp(false)}
          className="flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-lg border border-[#FDE68A]/60 bg-black/20 px-3 py-1.5 text-xs font-bold text-[#FFE999] transition hover:bg-black/35 sm:px-3.5"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Trang chủ</span>
        </motion.button>

        <div className="flex min-w-0 flex-1 items-center justify-center gap-3">
          <img
            src="/assets/aistudio/logo-quan-doi-nhan-dan-viet-nam-vector-03_f6880e92.png"
            alt="Logo Quân đội nhân dân Việt Nam"
            className="hidden h-9 w-auto object-contain drop-shadow sm:block"
          />
          <h1 className="truncate text-center text-xs font-bold tracking-wide text-[#FFFDF2] drop-shadow sm:text-lg">
            HỌC TẬP CHÍNH TRỊ
          </h1>
          <img
            src="/assets/aistudio/image_32338283.png"
            alt="Logo Lữ đoàn 214"
            className="hidden h-9 w-auto object-contain drop-shadow sm:block"
          />
        </div>

        <div className="flex shrink-0 items-center justify-end sm:min-w-[90px]">
          <PWAInstallButton />
        </div>
      </motion.header>

      {/* Android-Optimized 2-Column Thumb Grid on Mobile -> 3x2 on Desktop */}
      <main className="app-safe-bottom relative z-10 flex flex-1 flex-col items-center justify-center px-3 pt-4 pb-8 sm:px-8 sm:pt-6 sm:pb-20">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-4 rounded-2xl border-2 border-[#F2C94C] bg-gradient-to-r from-[#8B0E0E] via-[#A81616] to-[#8B0E0E] px-6 py-2 text-center shadow-md sm:mb-7 sm:px-8 sm:py-2.5"
        >
          <h2 className="text-base font-bold tracking-wider text-[#FFE999] sm:text-2xl">
            BẢNG CHỨC NĂNG
          </h2>
        </motion.div>

        <div className="grid w-full max-w-4xl grid-cols-2 justify-items-center gap-3 sm:gap-6 lg:grid-cols-3">
          {functionTiles.map((tile, idx) => {
            const Icon = tile.icon;
            return (
              <motion.button
                key={tile.title}
                type="button"
                initial={{ opacity: 0, y: 16, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  type: 'spring',
                  stiffness: 340,
                  damping: 26,
                  delay: 0.035 * idx,
                }}
                whileHover={{ y: -5, scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
                onClick={tile.onClick}
                className={`gpu-layer app-tile group relative flex min-h-[144px] w-full flex-col items-center justify-center gap-2.5 overflow-hidden rounded-2xl border-2 bg-gradient-to-br p-3.5 text-center text-white shadow-lg transition-shadow hover:shadow-2xl sm:h-48 sm:w-60 sm:gap-3.5 sm:rounded-3xl sm:p-5 ${tile.gradient} ${tile.borderColor}`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-150 sm:h-28 sm:w-28"
                />

                <span
                  className={`relative z-10 inline-flex h-12 w-12 items-center justify-center rounded-2xl shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6 sm:h-14 sm:w-14 ${tile.badgeClass}`}
                >
                  <Icon className="h-6 w-6 sm:h-7 sm:w-7" />
                </span>

                <h3 className="relative z-10 text-xs font-bold leading-snug tracking-wide text-[#FFFDF2] drop-shadow sm:text-lg">
                  {tile.title}
                </h3>
              </motion.button>
            );
          })}
        </div>
      </main>
    </div>
  );
};
