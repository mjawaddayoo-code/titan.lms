import React from 'react';
import titanLogo from '../../assets/images/titan-logo.png';

// Single source of truth for the Titan school logo. This is the exact
// uploaded crest asset - never regenerate, recolor, or swap it for an icon.
// Used in: Login, Sidebar, Student/Teacher ID cards, and any printable
// branded document.
export default function Logo({ size = 32, showWordmark = false, className = '' }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <img
        src={titanLogo}
        alt="Titan"
        style={{ height: size, width: 'auto' }}
        className="object-contain shrink-0"
      />
      {showWordmark && <span className="font-semibold text-sm text-titan-text">TITAN</span>}
    </div>
  );
}
