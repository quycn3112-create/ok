import React from 'react';

interface IconProps {
  className?: string;
}

/** 1. Truyền thống Lữ đoàn, Quân khu — Quân hiệu Quân đội nhân dân Việt Nam */
export const TraditionCrestIcon: React.FC<IconProps> = ({ className = 'h-12 w-12' }) => (
  <img
    src="/assets/aistudio/quan_hieu_tron.png"
    alt="Quân hiệu Quân đội nhân dân Việt Nam"
    className={`${className} object-contain select-none`}
    draggable={false}
    referrerPolicy="no-referrer"
  />
);

/** 2. Ôn tập giáo dục chính trị — Sổ tay chiến sĩ bìa cứng & bút máy vàng */
export const StudyHandbookIcon: React.FC<IconProps> = ({ className = 'h-12 w-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="nb-cover" x1="12" y1="8" x2="44" y2="56" gradientUnits="userSpaceOnUse">
        <stop stopColor="#22C55E" />
        <stop offset="1" stopColor="#14532D" />
      </linearGradient>
      <linearGradient id="nb-gold" x1="20" y1="8" x2="54" y2="54" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FEF08A" />
        <stop offset="0.55" stopColor="#F59E0B" />
        <stop offset="1" stopColor="#B45309" />
      </linearGradient>
    </defs>
    {/* Notebook vertical body */}
    <rect x="11" y="9" width="33" height="46" rx="5.5" fill="url(#nb-cover)" stroke="#FDE68A" strokeWidth="2.4" />
    {/* Notebook spine */}
    <path d="M18 9.5V54.5" stroke="#FDE68A" strokeOpacity="0.6" strokeWidth="2" />
    {/* Page edges at bottom */}
    <path d="M14 50.5H41" stroke="#FFFDF5" strokeWidth="2.5" strokeLinecap="round" />
    {/* Red ribbon bookmark */}
    <path d="M34 9V21L37 18.5L40 21V9" fill="#EF4444" stroke="#FEF08A" strokeWidth="0.9" />
    {/* Golden star medallion on cover */}
    <circle cx="30" cy="28" r="8.5" fill="#14532D" stroke="#FDE68A" strokeWidth="1.8" />
    <path
      d="M30 22.3L31.6 26.2L35.8 26.4L32.5 29L33.6 33.1L30 30.8L26.4 33.1L27.5 29L24.2 26.4L28.4 26.2L30 22.3Z"
      fill="#FEF08A"
    />
    {/* Embossed lines */}
    <path d="M23 42.5H37" stroke="#FEF08A" strokeWidth="2.2" strokeLinecap="round" />
    {/* Sleek angled golden fountain pen */}
    <g transform="rotate(28 47 34)">
      <rect x="44" y="14" width="6.5" height="29" rx="2.5" fill="url(#nb-gold)" stroke="#FFFBEB" strokeWidth="1.4" />
      <path d="M44 43L47.25 52L50.5 43H44Z" fill="#FFFDF5" stroke="#B45309" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M44 21H50.5" stroke="#7F1D1D" strokeWidth="2" />
      <circle cx="47.25" cy="46.2" r="1" fill="#92400E" />
    </g>
  </svg>
);

/** 3. Kiểm tra giáo dục chính trị — Đồng hồ bấm giờ thi & phiếu điểm A+ */
export const ExamCheckIcon: React.FC<IconProps> = ({ className = 'h-12 w-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="sheet-bg" x1="10" y1="10" x2="44" y2="54" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FFFDF7" />
        <stop offset="1" stopColor="#FEE2E2" />
      </linearGradient>
      <linearGradient id="timer-gold" x1="30" y1="24" x2="58" y2="56" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FEF08A" />
        <stop offset="0.55" stopColor="#F59E0B" />
        <stop offset="1" stopColor="#B45309" />
      </linearGradient>
    </defs>
    {/* Exam paper sheet */}
    <rect x="10" y="9" width="34" height="44" rx="5.5" fill="url(#sheet-bg)" stroke="#FDE68A" strokeWidth="2.4" />
    {/* Crimson A+ score header */}
    <rect x="15" y="14.5" width="16" height="9" rx="2.5" fill="#B91C1C" />
    <path
      d="M18.5 21.5L20.5 16.5L22.5 21.5M19.2 20H21.8M26.5 17V21M24.5 19H28.5"
      stroke="#FEF08A"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Answer lines */}
    <path
      d="M15.5 29.5H34M15.5 35.5H30M15.5 41.5H27"
      stroke="#991B1B"
      strokeOpacity="0.72"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    {/* Stopwatch timer badge (bottom-right) */}
    <rect x="40.5" y="21.5" width="7" height="3.5" rx="1.5" fill="#FEF08A" />
    <path d="M52 27L55 24.5" stroke="#FEF08A" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="44" cy="40" r="14.5" fill="url(#timer-gold)" stroke="#FFFBEB" strokeWidth="2.2" />
    <circle cx="44" cy="40" r="10.5" fill="#7F1D1D" />
    {/* Clock ticks & hands */}
    <path d="M44 32V33.5M52 40H50.5M44 48V46.5M36 40H37.5" stroke="#FDE68A" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M44 40V34.5M44 40L48.5 42.5" stroke="#FEF08A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="44" cy="40" r="1.8" fill="#FFFBEB" />
  </svg>
);

/** 4. 15 bài hát quy định — Micro sân khấu cổ điển & sóng âm vàng */
export const MilitarySongsIcon: React.FC<IconProps> = ({ className = 'h-12 w-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="mic-head" x1="22" y1="10" x2="42" y2="38" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FEF08A" />
        <stop offset="0.5" stopColor="#F59E0B" />
        <stop offset="1" stopColor="#B45309" />
      </linearGradient>
      <linearGradient id="mic-base" x1="20" y1="44" x2="44" y2="56" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FFFDF5" />
        <stop offset="1" stopColor="#FDE68A" />
      </linearGradient>
    </defs>
    {/* Acoustic sound waves left & right */}
    <path
      d="M15 19C11.5 23 11.5 30 15 34M49 19C52.5 23 52.5 30 49 34"
      stroke="#FEF08A"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M10.5 14.5C6 20.5 6 32.5 10.5 38.5M53.5 14.5C58 20.5 58 32.5 53.5 38.5"
      stroke="#99F6E4"
      strokeOpacity="0.7"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Vintage stage microphone capsule */}
    <rect x="22" y="10" width="20" height="28" rx="10" fill="url(#mic-head)" stroke="#FFFBEB" strokeWidth="2.2" />
    {/* Microphone grille slots */}
    <path
      d="M25.5 18H38.5M24.5 23H39.5M25.5 28H38.5"
      stroke="#134E4A"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    {/* U-shaped cradle & stand */}
    <path
      d="M17.5 27V29C17.5 37 24 43.5 32 43.5C40 43.5 46.5 37 46.5 29V27"
      stroke="#FFFDF5"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path d="M32 43.5V53" stroke="#FFFDF5" strokeWidth="3.2" strokeLinecap="round" />
    <path d="M22 54.5H42" stroke="url(#mic-base)" strokeWidth="4" strokeLinecap="round" />
    {/* Floating mini note accent */}
    <path d="M47 11V17.5M47 11L52 9.5V15.5" stroke="#FEF08A" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="45.5" cy="18" r="1.8" fill="#FEF08A" />
  </svg>
);

/** 5. 5 điệu vũ trong sinh hoạt tập thể — Sân khấu đồng diễn & nút phát video sao vàng */
export const CollectiveDanceIcon: React.FC<IconProps> = ({ className = 'h-12 w-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="stage-frame" x1="8" y1="12" x2="56" y2="52" gradientUnits="userSpaceOnUse">
        <stop stopColor="#1D4ED8" />
        <stop offset="1" stopColor="#172554" />
      </linearGradient>
      <linearGradient id="stage-gold" x1="16" y1="10" x2="50" y2="54" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FEF08A" />
        <stop offset="0.55" stopColor="#F59E0B" />
        <stop offset="1" stopColor="#D97706" />
      </linearGradient>
    </defs>
    {/* Wide cinema / dance stage screen */}
    <rect x="7" y="13" width="50" height="34" rx="7" fill="url(#stage-frame)" stroke="#FDE68A" strokeWidth="2.6" />
    {/* Film strip sprocket accents top & bottom */}
    <path
      d="M14 17.5H18M24 17.5H28M36 17.5H40M46 17.5H50"
      stroke="#93C5FD"
      strokeOpacity="0.65"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    {/* Stage spotlight arch */}
    <path
      d="M12 43C18 37.5 25 35.5 32 35.5C39 35.5 46 37.5 52 43"
      stroke="#FDE68A"
      strokeOpacity="0.45"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Radiant golden Play emblem */}
    <circle cx="32" cy="30" r="10.5" fill="url(#stage-gold)" stroke="#FFFBEB" strokeWidth="1.8" />
    <path d="M29.2 25.3L37.4 30L29.2 34.7V25.3Z" fill="#1E3A8A" stroke="#1E3A8A" strokeWidth="1.2" strokeLinejoin="round" />
    {/* Three celebratory stars symbolizing collective rhythm */}
    <path d="M32 4.5L33.4 7.7L36.8 8L34.2 10.2L35 13.5L32 11.7L29 13.5L29.8 10.2L27.2 8L30.6 7.7L32 4.5Z" fill="#FEF08A" />
    {/* Base stand */}
    <path d="M24 53.5H40M32 47V53.5" stroke="#FDE68A" strokeWidth="3" strokeLinecap="round" />
    {/* Festive movement arcs */}
    <path d="M13 51.5C18 55 24 56 32 56C40 56 46 55 51 51.5" stroke="#FEF08A" strokeOpacity="0.8" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/** 6. Lưu trữ kết quả — Huân chương sao vàng & hồ sơ bảng điểm tăng trưởng */
export const ResultsArchiveIcon: React.FC<IconProps> = ({ className = 'h-12 w-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="medal-gold" x1="28" y1="22" x2="54" y2="54" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FEF08A" />
        <stop offset="0.5" stopColor="#F59E0B" />
        <stop offset="1" stopColor="#B45309" />
      </linearGradient>
      <linearGradient id="chart-card" x1="8" y1="10" x2="42" y2="52" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FFFDF5" />
        <stop offset="1" stopColor="#FEF3C7" />
      </linearGradient>
    </defs>
    {/* Results record card with rising progress bars */}
    <rect x="8" y="10" width="34" height="42" rx="5.5" fill="url(#chart-card)" stroke="#FDE68A" strokeWidth="2.3" />
    {/* Rising bar chart inside record */}
    <rect x="14" y="34" width="5" height="11" rx="1.5" fill="#D97706" />
    <rect x="22" y="27" width="5" height="18" rx="1.5" fill="#B91C1C" />
    <rect x="30" y="20" width="5" height="25" rx="1.5" fill="#15803D" />
    {/* Trend arrow */}
    <path d="M14 26L22 20L32 15" stroke="#92400E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    {/* Ceremonial military medal ribbon (right side) */}
    <path
      d="M39 14H53L51 32H41L39 14Z"
      fill="#DC2626"
      stroke="#FEF08A"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M46 14V32" stroke="#FEF08A" strokeWidth="2.2" />
    {/* Gold star medallion */}
    <circle cx="46" cy="42" r="12.5" fill="url(#medal-gold)" stroke="#FFFBEB" strokeWidth="2.2" />
    <circle cx="46" cy="42" r="9" stroke="#92400E" strokeOpacity="0.45" strokeWidth="1.2" />
    <path
      d="M46 35.2L48.1 39.8L53.1 40.2L49.3 43.4L50.5 48.3L46 45.7L41.5 48.3L42.7 43.4L38.9 40.2L43.9 39.8L46 35.2Z"
      fill="#991B1B"
    />
  </svg>
);
