'use client';

import React, { useState } from 'react';
import { Building2 } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  compact?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = 'h-full w-full object-cover',
  fallbackLabel,
  compact = false,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex h-full w-full flex-col items-center justify-center bg-slate-100 dark:bg-slate-800/90 text-slate-400 dark:text-slate-500 text-center ${
          compact ? 'p-1' : 'p-4'
        }`}
      >
        <Building2 className={compact ? 'h-4 w-4 opacity-80' : 'h-7 w-7 mb-1.5 opacity-70'} aria-hidden="true" />
        {!compact && (
          <span className="text-[11px] font-medium line-clamp-1">{fallbackLabel || alt}</span>
        )}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
