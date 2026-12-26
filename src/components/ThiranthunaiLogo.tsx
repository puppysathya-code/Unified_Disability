import React from 'react';

interface ThiranthunaiLogoProps {
  size?: number;
  title?: string;
}

export function ThiranthunaiLogo({ size = 56, title = 'Thiranthunai Tamil Nadu' }: ThiranthunaiLogoProps) {
  const titleId = `thiranthunai-logo-${size}`;
  return (
    <svg
      className="brand__emblem"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-labelledby={titleId}
    >
      <title id={titleId}>{title}</title>
      <defs>
        <linearGradient id="tt-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0A3D62" />
          <stop offset="100%" stopColor="#0F766E" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#tt-bg)" />
      <rect x="3.5" y="3.5" width="57" height="57" rx="11" fill="none" stroke="#F5B700" strokeWidth="2.2" />
      {/* Subtle stylized Tamil Nadu gopuram arch / protective dome */}
      <path
        d="M15 47h34M19 47V32l13-12 13 12v15"
        fill="none"
        stroke="#F5B700"
        strokeWidth="2.2"
        strokeLinejoin="round"
        opacity="0.55"
      />
      {/* Inclusive universal figure with welcoming arms */}
      <circle cx="32" cy="18.5" r="4.8" fill="#FDE047" />
      <path
        d="M18.5 27.5c4.5 1.8 9 2.6 13.5 2.6s9-.8 13.5-2.6M32 30.2V41m0 0l-7.5 10m7.5-10l7.5 10"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Accent spark dot representing empowerment */}
      <circle cx="32" cy="52.5" r="2" fill="#F5B700" />
    </svg>
  );
}
