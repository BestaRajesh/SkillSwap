import React from 'react';

interface BrandLogoProps {
  className?: string;
  inverted?: boolean;
  headerVariant?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  inverted = false,
  headerVariant = false,
}) => {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="32"
          height="32"
          rx="9"
          fill={headerVariant ? '#000000' : inverted ? '#8B5CF6' : 'var(--theme-primary)'}
          className={headerVariant ? 'bg-[#000000]' : undefined}
        />
        <path
          d="M9.5 12.25H20.5L17.25 9"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M22.5 19.75H11.5L14.75 23"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={
          headerVariant
            ? `font-mono not-italic text-[25px] leading-[16px] font-bold tracking-tight no-underline text-center ${
                inverted ? 'text-white' : 'text-[var(--theme-heading)]'
              }`
            : `font-display text-[19px] font-bold tracking-tight leading-none ${
                inverted ? 'text-white' : 'text-[var(--theme-heading)]'
              }`
        }
      >
        SkillSwap
      </span>
    </span>
  );
};
