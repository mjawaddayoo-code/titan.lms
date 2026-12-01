import React from 'react';
import { Check, AlertCircle } from 'lucide-react';

const TONE_STYLES = {
  default: 'bg-titan-text text-white',
  success: 'bg-titan-text text-white',
  error: 'bg-titan-danger text-white',
};

export default function Toast({ message, tone = 'default' }) {
  return (
    <div className={`px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 transition-all duration-200 ${TONE_STYLES[tone] || TONE_STYLES.default}`}>
      {tone === 'error' ? <AlertCircle size={15} /> : <Check size={15} />}
      <span className="text-sm">{message}</span>
    </div>
  );
}
