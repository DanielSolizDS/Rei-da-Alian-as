import React, { useState } from 'react';
import { useMediaUrl } from '../hooks/useMediaUrl';

interface SafeImageProps {
  src?: string | null;
  mediaId?: string | null;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  mediaId,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
  loading = 'lazy',
}) => {
  const resolved = useMediaUrl(src, mediaId);
  const [failed, setFailed] = useState(false);

  if (!resolved || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-gradient-to-br from-[#19191F] via-[#121216] to-[#0B0B0D] flex flex-col items-center justify-center p-4 text-center"
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
          className="mb-2 opacity-85"
        >
          <circle cx="16" cy="22" r="8" stroke="#9D978C" strokeWidth="1.5" />
          <circle cx="24" cy="22" r="8" stroke="#C5A059" strokeWidth="1.5" />
          <path d="M14 12L20 7L26 12" stroke="#C5A059" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
        {fallbackTitle && (
          <span className="font-display text-sm text-[#E5D5BC]/85 line-clamp-1">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
