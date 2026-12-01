import React from 'react';
import { Loader2 } from 'lucide-react';

const SIZES = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-sm',
};

const VARIANTS = {
  primary: 'bg-titan-accent text-white',
  outline: 'bg-transparent text-titan-text border border-titan-border',
  ghost: 'bg-transparent text-titan-sub',
  danger: 'bg-titan-dangerSoft text-titan-danger',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  disabled = false,
  ...props
}) {
  return (
    <button
      className={`inline-flex items-center gap-1.5 rounded-lg font-medium transition-all duration-200 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed hover:brightness-95 active:scale-[0.98] ${SIZES[size]} ${VARIANTS[variant]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 size={14} className="animate-spin" />}
      {children}
    </button>
  );
}
