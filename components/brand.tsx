'use client';

import { useId } from 'react';
import { appName } from '@/lib/shared';

/** The Glintwork mark: an enchanted book with a glint, in the brand gradient. */
export function GlintworkMark({ size = 28 }: { size?: number }) {
  const gradient = useId();

  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      <rect x="5" y="4" width="20" height="24" rx="3" fill={`url(#${gradient})`} />
      <path d="M9 4v24" stroke="white" strokeOpacity="0.45" strokeWidth="1.6" />
      <path
        d="M18 9l1.6 4.4L24 15l-4.4 1.6L18 21l-1.6-4.4L12 15l4.4-1.6z"
        fill="white"
        fillOpacity="0.9"
      />
    </svg>
  );
}

/** The nav title: the mark and the name. */
export function SiteTitle() {
  return (
    <span className="inline-flex items-center gap-2">
      <GlintworkMark />
      <span className="text-gradient text-gradient-small text-lg font-bold tracking-tight">{appName}</span>
    </span>
  );
}
