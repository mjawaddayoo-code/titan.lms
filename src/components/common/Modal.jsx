import React from 'react';
import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, children, footer }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45">
      <div className="w-full max-w-lg rounded-2xl overflow-hidden bg-titan-card">
        <div className="flex items-center justify-between px-5 py-4 border-b border-titan-border">
          <h3 className="text-sm font-semibold text-titan-text">{title}</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100">
            <X size={16} className="text-titan-sub" />
          </button>
        </div>
        <div className="px-5 py-4 max-h-[70vh] overflow-y-auto">{children}</div>
        {footer && <div className="px-5 py-4 border-t border-titan-border flex justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}
