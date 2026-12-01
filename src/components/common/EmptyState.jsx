import React from 'react';
import { FileText } from 'lucide-react';

export default function EmptyState({ icon: Icon = FileText, title, subtitle }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="p-3 rounded-full mb-3 bg-titan-accentSoft">
        <Icon size={22} className="text-titan-accent" />
      </div>
      <p className="text-sm font-medium text-titan-text">{title}</p>
      {subtitle && <p className="text-xs mt-1 max-w-xs text-titan-sub">{subtitle}</p>}
    </div>
  );
}
