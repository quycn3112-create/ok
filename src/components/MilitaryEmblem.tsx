import React from 'react';

interface MilitaryEmblemProps {
  className?: string;
}

export const MilitaryEmblem: React.FC<MilitaryEmblemProps> = ({ className = 'w-10 h-10' }) => {
  return (
    <img
      src="/assets/aistudio/logo-quan-doi-nhan-dan-viet-nam-vector-03_f6880e92.png"
      alt="Logo Quân đội nhân dân Việt Nam"
      className={`object-contain select-none ${className}`}
    />
  );
};
