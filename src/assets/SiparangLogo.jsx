import React from 'react';

export function SiparangLogo({ size = 40, showText = true, light = false }) {
  const titleColor = light ? '#FFFFFF' : '#0F2C59';
  const subColor = light ? '#CBD5E1' : '#475569';

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        <rect width="64" height="64" rx="14" fill="#0F2C59" />
        <path
          d="M32 10L50 18v14c0 12-7.8 20.8-18 24-10.2-3.2-18-12-18-24V18l18-8z"
          fill="#15803D"
          stroke="#FFFFFF"
          strokeWidth="2.5"
        />
        <path
          d="M23 32l6 6 12-12"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showText && (
        <div style={{ lineHeight: 1.15 }}>
          <div style={{ fontWeight: 800, fontSize: '1.05rem', letterSpacing: '0.02em', color: titleColor }}>
            SIPARANG
          </div>
          <div style={{ fontSize: '0.72rem', fontWeight: 600, color: subColor }}>
            Desa Parangjoro, Sukoharjo
          </div>
        </div>
      )}
    </div>
  );
}
