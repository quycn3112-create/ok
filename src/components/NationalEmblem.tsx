import React from 'react';

interface NationalEmblemProps {
  className?: string;
}

/**
 * Vector depiction of Quốc huy nước Cộng hòa Xã hội Chủ nghĩa Việt Nam
 * (Hình tròn nền đỏ, ngôi sao vàng năm cánh ở giữa, bông lúa vàng bao quanh,
 * bánh xe răng và dải lụa đỏ phía dưới).
 */
export const NationalEmblem: React.FC<NationalEmblemProps> = ({ className = 'w-40 h-40' }) => {
  // Generate symmetrical rice grains along left & right arcs
  const riceGrains: Array<{ x: number; y: number; rot: number; scale: number }> = [];
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const angleDeg = 128 + t * 108; // left side from bottom-left up toward top
    const rad = (angleDeg * Math.PI) / 180;
    const rOuter = 82 - Math.abs(t - 0.5) * 4;
    const scale = 0.85 + (1 - Math.abs(t - 0.45)) * 0.28;

    // Outer rice grain (left)
    riceGrains.push({
      x: 100 + Math.cos(rad) * (rOuter + 5),
      y: 96 + Math.sin(rad) * (rOuter + 5),
      rot: angleDeg + 55,
      scale,
    });
    // Inner rice grain (left)
    riceGrains.push({
      x: 100 + Math.cos(rad) * (rOuter - 6),
      y: 96 + Math.sin(rad) * (rOuter - 6),
      rot: angleDeg + 115,
      scale: scale * 0.92,
    });

    // Mirror on right side
    const rightAngleDeg = 180 - angleDeg;
    const rightRad = (rightAngleDeg * Math.PI) / 180;
    riceGrains.push({
      x: 100 + Math.cos(rightRad) * (rOuter + 5),
      y: 96 + Math.sin(rightRad) * (rOuter + 5),
      rot: rightAngleDeg - 55,
      scale,
    });
    riceGrains.push({
      x: 100 + Math.cos(rightRad) * (rOuter - 6),
      y: 96 + Math.sin(rightRad) * (rOuter - 6),
      rot: rightAngleDeg - 115,
      scale: scale * 0.92,
    });
  }

  // Cogwheel teeth at bottom arc
  const cogTeeth: number[] = [];
  for (let a = 42; a <= 138; a += 12) {
    cogTeeth.push(a);
  }

  return (
    <svg
      viewBox="0 0 200 205"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Quốc huy nước Cộng hòa Xã hội Chủ nghĩa Việt Nam"
    >
      <defs>
        <radialGradient id="emblemRedGrad" cx="50%" cy="42%" r="55%">
          <stop offset="0%" stopColor="#E11D1D" />
          <stop offset="100%" stopColor="#9E0B0B" />
        </radialGradient>
        <linearGradient id="emblemGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE169" />
          <stop offset="50%" stopColor="#E5A91A" />
          <stop offset="100%" stopColor="#B87D0B" />
        </linearGradient>
        <linearGradient id="ribbonRedGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#9E0B0B" />
          <stop offset="50%" stopColor="#D61C1C" />
          <stop offset="100%" stopColor="#9E0B0B" />
        </linearGradient>
      </defs>

      {/* Outer golden framing halo */}
      <circle cx="100" cy="96" r="90" fill="#B87D0B" fillOpacity="0.1" />
      <circle cx="100" cy="96" r="88" stroke="url(#emblemGoldGrad)" strokeWidth="2.2" />

      {/* Crimson shield background */}
      <circle
        cx="100"
        cy="96"
        r="64"
        fill="url(#emblemRedGrad)"
        stroke="url(#emblemGoldGrad)"
        strokeWidth="3"
      />

      {/* Inner fine gold ring */}
      <circle
        cx="100"
        cy="96"
        r="58"
        stroke="#FCD34D"
        strokeOpacity="0.45"
        strokeWidth="1"
      />

      {/* Left & Right Rice Stalk stems */}
      <path
        d="M66 154 C30 132, 20 82, 46 38 C58 20, 78 13, 94 14"
        stroke="url(#emblemGoldGrad)"
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M134 154 C170 132, 180 82, 154 38 C142 20, 122 13, 106 14"
        stroke="url(#emblemGoldGrad)"
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
      />

      {/* Rice grains */}
      {riceGrains.map((g, idx) => (
        <ellipse
          key={idx}
          cx={g.x}
          cy={g.y}
          rx={3.1 * g.scale}
          ry={6.2 * g.scale}
          transform={`rotate(${g.rot} ${g.x} ${g.y})`}
          fill="url(#emblemGoldGrad)"
          stroke="#8C5D05"
          strokeWidth="0.6"
        />
      ))}

      {/* Central Golden Five-Pointed Star */}
      <path
        d="M100 49 L111.2 80.6 L144.8 81.4 L118.1 101.6 L127.7 133.7 L100 114.6 L72.3 133.7 L81.9 101.6 L55.2 81.4 L88.8 80.6 Z"
        fill="url(#emblemGoldGrad)"
        stroke="#8C5D05"
        strokeWidth="1"
        strokeLinejoin="round"
      />

      {/* Industrial Cogwheel at bottom */}
      <g>
        {cogTeeth.map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const x = 100 + Math.cos(rad) * 63;
          const y = 98 + Math.sin(rad) * 63;
          return (
            <rect
              key={deg}
              x={x - 3.5}
              y={y - 5.5}
              width="7"
              height="11"
              rx="1.2"
              transform={`rotate(${deg - 90} ${x} ${y})`}
              fill="url(#emblemGoldGrad)"
              stroke="#8C5D05"
              strokeWidth="0.7"
            />
          );
        })}
        <path
          d="M52 140 A60 60 0 0 0 148 140 L142 150 A68 68 0 0 1 58 150 Z"
          fill="url(#emblemGoldGrad)"
          stroke="#8C5D05"
          strokeWidth="0.8"
        />
      </g>

      {/* Bottom Ceremonial Silk Ribbon */}
      <path
        d="M36 154 C65 170, 135 170, 164 154 L172 172 C138 190, 62 190, 28 172 Z"
        fill="url(#ribbonRedGrad)"
        stroke="url(#emblemGoldGrad)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M28 172 L20 183 L42 183 L46 177"
        fill="#8A0909"
        stroke="url(#emblemGoldGrad)"
        strokeWidth="1.2"
      />
      <path
        d="M172 172 L180 183 L158 183 L154 177"
        fill="#8A0909"
        stroke="url(#emblemGoldGrad)"
        strokeWidth="1.2"
      />
      <text
        x="100"
        y="174"
        textAnchor="middle"
        fill="#FFE169"
        fontSize="6.7"
        fontWeight="700"
        letterSpacing="0.3"
        fontFamily="Plus Jakarta Sans, Segoe UI, sans-serif"
      >
        CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
      </text>
    </svg>
  );
};
