import React from 'react';
import Sidebar from './Sidebar.jsx';

export default function MobileSidebar({ open, onClose }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-slate-900/45" onClick={onClose} />
      <aside className="absolute left-0 top-0 w-64 h-full bg-titan-card">
        <Sidebar onNavigate={onClose} />
      </aside>
    </div>
  );
}
