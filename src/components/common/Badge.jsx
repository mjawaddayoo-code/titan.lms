import React from 'react';

const TONES = {
  gray: 'bg-slate-100 text-titan-sub',
  success: 'bg-titan-successSoft text-titan-success',
  warn: 'bg-titan-warnSoft text-titan-warn',
  danger: 'bg-titan-dangerSoft text-titan-danger',
  accent: 'bg-titan-accentSoft text-titan-accent',
};

// Maps common backend status strings to a visual tone.
export function statusTone(status) {
  const s = (status || '').toLowerCase();
  if (['active', 'paid', 'graded', 'present', 'submitted'].includes(s)) return 'success';
  if (['pending', 'late', 'on leave'].includes(s)) return 'warn';
  if (['overdue', 'inactive', 'absent'].includes(s)) return 'danger';
  return 'gray';
}

export default function Badge({ tone = 'gray', children }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${TONES[tone] || TONES.gray}`}>
      {children}
    </span>
  );
}
