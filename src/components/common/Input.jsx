import React from 'react';

export default function Input({ label, error, className = '', ...props }) {
  return (
    <label className="block">
      {label && <span className="block text-xs font-medium mb-1.5 text-titan-sub">{label}</span>}
      <input
        className={`w-full rounded-lg px-3 py-2 text-sm outline-none transition-all duration-200 border ${
          error ? 'border-titan-danger' : 'border-titan-border focus:border-[#526b91]'
        } text-titan-text bg-white ${className}`}
        {...props}
      />
      {error && <span className="block text-xs mt-1 text-titan-danger">{error}</span>}
    </label>
  );
}
