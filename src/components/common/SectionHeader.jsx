import React from 'react';

export default function SectionHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between mb-5 flex-wrap gap-3">
      <div>
        <h2 className="text-lg font-semibold text-titan-text">{title}</h2>
        {subtitle && <p className="text-sm mt-0.5 text-titan-sub">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
