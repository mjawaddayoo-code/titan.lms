import React from 'react';

export default function Select({ label, children, error, className = '', ...props }) {
  return (
    <label className="block">
      {label && <span className="block text-xs font-medium mb-1.5 text-titan-sub">{label}</span>}
      <select
        className={`w-full rounded-lg px-3 py-2 text-sm outline-none bg-white border ${
          error ? 'border-titan-danger' : 'border-titan-border'
        } text-titan-text ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <span className="block text-xs mt-1 text-titan-danger">{error}</span>}
    </label>
  );
}
