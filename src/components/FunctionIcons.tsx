import React from 'react';

interface IconProps {
  className?: string;
}

/** 1. Truyền thống Lữ đoàn, Quân khu — Khiên đỏ sao vàng & vòng nguyệt quế */
export const TraditionCrestIcon: React.FC<IconProps> = ({ className = 'h-12 w-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="trad-shield" x1="32" y1="6" x2="32" y2="58" gradientUnits="userSpaceOnUse">
        <stop stopColor="#DC2626" />
        <stop offset="1" stopColor="#7F1D1D" />
      </linearGradient>
      <linearGradient id="trad-gold" x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FEF08A" />
        <stop offset="0.5" stopColor="#F59E0B" />
        <stop offset="1" stopColor="#B45309" />
      </linearGradient>
    </defs>
    {/* Shield base */}
    <path
      d="M32 6L52 13V30C52 43.2 43.4 52.8 32 58C20.6 52.8 12 43.2 12 30V13L32 6Z"
      fill="url(#trad-shield)"
      stroke="url(#trad-gold)"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    {/* Inner gold rim */}
    <path
      d="M32 10.5L47.5 16V29.8C47.5 40.3 40.7 48.2 32 52.8C23.3 48.2 16.5 40.3 16.5 29.8V16L32 10.5Z"
      stroke="#FDE68A"
      strokeOpacity="0.45"
      strokeWidth="1.2"
    />
    {/* Laurel arcs */}
    <path
      d="M21 40C18.5 34.5 18.8 27.5 22.5 22.5M43 40C45.5 34.5 45.2 27.5 41.5 22.5"
      stroke="#FDE68A"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    {/* Five-pointed golden star */}
    <path
      d="M32 18.5L35.1 26.8L43.8 27.2L36.9 32.5L39.3 41L32 36L24.7 41L27.1 32.5L20.2 27.2L28.9 26.8L32 18.5Z"
      fill="url(#trad-gold)"
      stroke="#FFFBEB"
      strokeWidth="1"
      strokeLinejoin="round"
    />
  </svg>
);

/** 2. Ôn tập giáo dục chính trị — Sổ tay chính trị mở rộng kèm sao vàng */
export const StudyHandbookIcon: React.FC<IconProps> = ({ className = 'h-12 w-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="study-cover" x1="8" y1="16" x2="56" y2="54" gradientUnits="userSpaceOnUse">
        <stop stopColor="#16A34A" />
        <stop offset="1" stopColor="#14532D" />
      </linearGradient>
      <linearGradient id="study-gold" x1="22" y1="6" x2="42" y2="30" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FEF08A" />
        <stop offset="1" stopColor="#D97706" />
      </linearGradient>
    </defs>
    {/* Book back cover */}
    <rect x="8" y="20" width="48" height="34" rx="5" fill="url(#study-cover)" stroke="#FDE68A" strokeWidth="2" />
    {/* Open left & right cream pages */}
    <path
      d="M12 22C18 19.5 25.5 20.5 32 24.5V50C25.5 46.5 18 45.5 12 47.5V22Z"
      fill="#FFFDF5"
      stroke="#D1FAE5"
      strokeWidth="1.2"
    />
    <path
      d="M52 22C46 19.5 38.5 20.5 32 24.5V50C38.5 46.5 46 45.5 52 47.5V22Z"
      fill="#FEF9E7"
      stroke="#FDE68A"
      strokeWidth="1.2"
    />
    {/* Text lines on pages */}
    <path
      d="M16.5 28.5H27M16.5 34.5H27M16.5 40.5H24.5M37 28.5H47.5M37 34.5H47.5M37 40.5H44.5"
      stroke="#166534"
      strokeOpacity="0.65"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    {/* Red bookmark ribbon */}
    <path d="M35 23V37L38 34.5L41 37V23" fill="#DC2626" />
    {/* Radiant star above handbook */}
    <path
      d="M32 6L34.2 11.4L40 11.7L35.5 15.3L37 21L32 17.8L27 21L28.5 15.3L24 11.7L29.8 11.4L32 6Z"
      fill="url(#study-gold)"
      stroke="#FFFBEB"
      strokeWidth="0.9"
      strokeLinejoin="round"
    />
  </svg>
);

/** 3. Kiểm tra giáo dục chính trị — Bảng trắc nghiệm kèm huy hiệu kiểm duyệt vàng */
export const ExamCheckIcon: React.FC<IconProps> = ({ className = 'h-12 w-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="exam-board" x1="12" y1="10" x2="48" y2="56" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FFFDF7" />
        <stop offset="1" stopColor="#FEE2E2" />
      </linearGradient>
      <linearGradient id="exam-badge" x1="36" y1="34" x2="58" y2="56" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FDE047" />
        <stop offset="1" stopColor="#D97706" />
      </linearGradient>
    </defs>
    {/* Clipboard body */}
    <rect x="12" y="12" width="36" height="44" rx="6" fill="url(#exam-board)" stroke="#F2C94C" strokeWidth="2.5" />
    {/* Clipboard top clip */}
    <rect x="21" y="7" width="18" height="9" rx="3.5" fill="#991B1B" stroke="#FDE68A" strokeWidth="1.8" />
    <circle cx="30" cy="11.5" r="1.5" fill="#FEF08A" />
    {/* Quiz option rows */}
    <circle cx="20" cy="25" r="2.6" fill="#DC2626" />
    <path d="M26 25H41" stroke="#7F1D1D" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="20" cy="34" r="2.6" fill="#16A34A" />
    <path d="M26 34H38" stroke="#7F1D1D" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="20" cy="43" r="2.6" fill="#D97706" />
    <path d="M26 43H34" stroke="#7F1D1D" strokeWidth="2.5" strokeLinecap="round" />
    {/* Golden checkmark seal */}
    <circle cx="46" cy="45" r="12" fill="url(#exam-badge)" stroke="#FFFBEB" strokeWidth="2.2" />
    <path
      d="M40.5 45.2L44.2 49L51.8 41.2"
      stroke="#7F1D1D"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** 4. 15 bài hát quy định — Nốt nhạc vàng trên nền đĩa quân hành & sóng âm */
export const MilitarySongsIcon: React.FC<IconProps> = ({ className = 'h-12 w-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="song-disc" x1="10" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
        <stop stopColor="#0D9488" />
        <stop offset="1" stopColor="#134E4A" />
      </linearGradient>
      <linearGradient id="song-gold" x1="20" y1="12" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FEF08A" />
        <stop offset="0.55" stopColor="#FACC15" />
        <stop offset="1" stopColor="#D97706" />
      </linearGradient>
    </defs>
    {/* Outer vinyl/medal ring */}
    <circle cx="32" cy="32" r="25" fill="url(#song-disc)" stroke="#FDE68A" strokeWidth="2.8" />
    <circle cx="32" cy="32" r="19.5" stroke="#99F6E4" strokeOpacity="0.38" strokeWidth="1.4" strokeDasharray="4 3" />
    {/* Sound waves */}
    <path
      d="M12.5 26C11 29.5 11 34.5 12.5 38M51.5 26C53 29.5 53 34.5 51.5 38"
      stroke="#FEF08A"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    {/* Beamed eighth notes */}
    <path
      d="M27 42V22L45 18V38"
      stroke="url(#song-gold)"
      strokeWidth="3.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M27 27.5L45 23.5" stroke="#FEF08A" strokeWidth="2.5" />
    <ellipse cx="23.5" cy="43" rx="5.5" ry="4.2" transform="rotate(-12 23.5 43)" fill="url(#song-gold)" />
    <ellipse cx="41.5" cy="39" rx="5.5" ry="4.2" transform="rotate(-12 41.5 39)" fill="url(#song-gold)" />
    {/* Accent sparkle star */}
    <path d="M18 16L19.2 19L22 20L19.2 21L18 24L16.8 21L14 20L16.8 19L18 16Z" fill="#FEF08A" />
  </svg>
);

/** 5. 5 điệu vũ trong sinh hoạt tập thể — Vũ điệu chiến sĩ sôi nổi & dải nhịp vàng */
export const CollectiveDanceIcon: React.FC<IconProps> = ({ className = 'h-12 w-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="dance-bg" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
        <stop stopColor="#2563EB" />
        <stop offset="1" stopColor="#1E3A8A" />
      </linearGradient>
      <linearGradient id="dance-gold" x1="14" y1="14" x2="52" y2="50" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FEF08A" />
        <stop offset="1" stopColor="#F59E0B" />
      </linearGradient>
    </defs>
    {/* Stage medallion */}
    <circle cx="32" cy="32" r="25" fill="url(#dance-bg)" stroke="#FDE68A" strokeWidth="2.8" />
    {/* Flowing rhythm ribbon */}
    <path
      d="M11 39C18 46 28 47 36 42C44 37 49 38 54 42"
      stroke="url(#dance-gold)"
      strokeWidth="3"
      strokeLinecap="round"
    />
    {/* Left dancer */}
    <circle cx="24" cy="19" r="4" fill="#FEF08A" />
    <path
      d="M16 29L24 25L31 28M24 25L22 36L17 45M22 36L28 43"
      stroke="#FFFDF2"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Right dancer */}
    <circle cx="41" cy="17.5" r="4" fill="#FDE047" />
    <path
      d="M32 27L41 23.5L49 20M41 23.5L39.5 34.5L35 44M39.5 34.5L47 41.5"
      stroke="#FEF08A"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Star highlight */}
    <path d="M32 10L33.2 13L36 14L33.2 15L32 18L30.8 15L28 14L30.8 13L32 10Z" fill="#FFFBEB" />
  </svg>
);

/** 6. Lưu trữ kết quả — Cúp thành tích & biểu đồ tiến bộ vàng rực */
export const ResultsArchiveIcon: React.FC<IconProps> = ({ className = 'h-12 w-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="res-gold" x1="18" y1="8" x2="46" y2="54" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FEF08A" />
        <stop offset="0.5" stopColor="#F59E0B" />
        <stop offset="1" stopColor="#B45309" />
      </linearGradient>
    </defs>
    {/* Subtle rising bars behind trophy */}
    <rect x="10" y="38" width="7" height="16" rx="2" fill="#FDE68A" fillOpacity="0.45" />
    <rect x="47" y="28" width="7" height="26" rx="2" fill="#FDE68A" fillOpacity="0.6" />
    {/* Trophy handles */}
    <path
      d="M21 16H14C14 24.5 17.5 29.5 23 30.5M43 16H50C50 24.5 46.5 29.5 41 30.5"
      stroke="#FDE68A"
      strokeWidth="3"
      strokeLinecap="round"
    />
    {/* Trophy cup */}
    <path
      d="M20 12H44V25C44 32.5 38.6 38.5 32 38.5C25.4 38.5 20 32.5 20 25V12Z"
      fill="url(#res-gold)"
      stroke="#FFFBEB"
      strokeWidth="2"
    />
    {/* Stem & pedestal */}
    <rect x="29" y="38.5" width="6" height="8.5" fill="#F59E0B" />
    <path d="M21 47H43L45.5 54H18.5L21 47Z" fill="#78350F" stroke="#FDE68A" strokeWidth="2" strokeLinejoin="round" />
    {/* Star emblem on cup */}
    <path
      d="M32 17.5L33.9 22.1L38.8 22.4L35 25.5L36.3 30.3L32 27.6L27.7 30.3L29 25.5L25.2 22.4L30.1 22.1L32 17.5Z"
      fill="#991B1B"
    />
  </svg>
);
