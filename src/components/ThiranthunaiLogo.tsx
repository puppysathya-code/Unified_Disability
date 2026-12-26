import React from 'react';

interface ThiranthunaiLogoProps {
  size?: number;
  title?: string;
}

export function ThiranthunaiLogo({ size = 56, title = 'Thiranthunai Tamil Nadu' }: ThiranthunaiLogoProps) {
  return (
    <span
      className="brand__emblem"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: size,
        width: Math.round(size * 1.9),
        minWidth: Math.round(size * 1.9),
        borderRadius: 12,
        background: '#FFFFFF',
        border: '2px solid #F5B700',
        padding: 3,
        overflow: 'hidden',
        flexShrink: 0,
        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.14)'
      }}
    >
      <img
        src="/images/thiranthunai-brand.jpg"
        alt={title}
        width={1200}
        height={628}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
          borderRadius: 8
        }}
      />
    </span>
  );
}
