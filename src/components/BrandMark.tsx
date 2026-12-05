import React from 'react';

interface BrandMarkProps {
  compact?: boolean;
  size?: 'default' | 'large';
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  compact = false,
  size = 'default',
  className = '',
}) => {
  const isLarge = size === 'large';

  return (
    <div
      className={`flex items-center ${isLarge ? 'gap-5' : 'gap-2.5'} ${className}`}
      aria-label="Bahria Table"
    >
    <div
      className={`${isLarge ? 'h-28 w-28 rounded-3xl' : 'h-10 w-10 rounded-2xl'} flex shrink-0 items-center justify-center overflow-hidden bg-white shadow-md ring-1 ring-[#d9c9a3]/70`}
    >
      <img
        src="/assets/bahria-cafeteria-logo.png"
        alt="Bahria University Cafeteria logo"
        className="h-full w-full object-contain"
      />
    </div>
    {!compact && (
      <div className="flex flex-col leading-none">
        <span className={`${isLarge ? 'text-3xl sm:text-4xl' : 'text-base'} font-bold tracking-tight text-[#102a43]`}>
          Bahria Table
        </span>
        <span className={`${isLarge ? 'mt-2 text-xs tracking-[0.22em]' : 'mt-1 text-[10px] tracking-[0.18em]'} font-semibold uppercase text-[#b88724]`}>
          University Dining
        </span>
      </div>
    )}
    </div>
  );
};