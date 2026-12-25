import React from 'react';

interface BrandMarkProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const BrandMark: React.FC<BrandMarkProps> = ({ className = '', size = 'md' }) => {
  const iconDims =
    size === 'sm' ? 'w-6 h-6' : size === 'lg' ? 'w-9 h-9' : 'w-7 h-7 sm:w-8 sm:h-8';
  const textSize =
    size === 'sm'
      ? 'text-[17px] tracking-[0.22em]'
      : size === 'lg'
        ? 'text-[24px] tracking-[0.24em]'
        : 'text-[20px] sm:text-[22px] tracking-[0.22em]';

  return (
    <span className={`inline-flex items-center gap-2 select-none ${className}`}>
      <img
        src="/images/brand/azveria-logo.png"
        alt=""
        aria-hidden="true"
        className={`${iconDims} object-contain shrink-0`}
      />
      <span className={`font-serif-luxury font-bold uppercase text-[#171717] ${textSize}`}>
        AZVERIA
      </span>
    </span>
  );
};
