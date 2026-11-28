import React from 'react';
import { useSiteConfigStore } from '../stores/useSiteConfigStore';
import { sanitizeExternalUrl } from '../utils/validation';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  showSlogan?: boolean;
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'dark',
  showSlogan = false,
  compact = false,
}) => {
  const { published } = useSiteConfigStore();
  const customLogo = sanitizeExternalUrl(published.customLogoUrl);
  const textColor = variant === 'light' ? 'text-[#F8F5EE]' : 'text-[#141414]';
  const subColor = variant === 'light' ? 'text-[#E5D5BC]/80' : 'text-[#666666]';

  if (customLogo) {
    return (
      <div className="inline-flex items-center gap-3 shrink-0">
        <img
          src={customLogo}
          alt={published.brandName}
          referrerPolicy="no-referrer"
          className="h-9 w-auto object-contain"
        />
        {showSlogan && (
          <span className={`hidden sm:inline text-xs tracking-wide ${subColor}`}>
            {published.slogan}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2 sm:gap-2.5 shrink-0 select-none">
      {/* Minimalist Crown + Two Interlocking Rings Emblem */}
      <svg
        width={compact ? 24 : 32}
        height={compact ? 24 : 32}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={`shrink-0 ${compact ? 'w-6 h-6 sm:w-7 sm:h-7' : 'w-7 h-7 sm:w-8 sm:h-8'}`}
      >
        <path
          d="M11 15L14.5 8.5L20 13.5L25.5 8.5L29 15"
          stroke="#C5A059"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="6.5" r="1.2" fill="#C5A059" />
        <circle cx="16" cy="24.5" r="8.2" stroke="#C5A059" strokeWidth="1.7" />
        <circle
          cx="24"
          cy="24.5"
          r="8.2"
          stroke={variant === 'light' ? '#E5D5BC' : '#96743B'}
          strokeWidth="1.7"
        />
      </svg>
      <div className="flex flex-col leading-none">
        <span
          className={`font-engraved font-semibold uppercase whitespace-nowrap ${
            compact
              ? 'text-[11px] min-[400px]:text-[13px] sm:text-base tracking-[0.09em] sm:tracking-[0.16em]'
              : 'text-base sm:text-lg md:text-xl tracking-[0.14em] sm:tracking-[0.16em]'
          } ${textColor}`}
        >
          {published.brandName}
        </span>
        {showSlogan && (
          <span className={`text-[11px] tracking-wide mt-1 ${subColor}`}>
            {published.slogan}
          </span>
        )}
      </div>
    </div>
  );
};
