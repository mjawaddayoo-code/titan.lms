import React from 'react';
import { NavLink } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import Logo from '../common/Logo.jsx';
import { NAV } from '../../utils/navConfig.js';
import { useAuth } from '../../hooks/useAuth.js';

export default function Sidebar({ onNavigate }) {
  const { role, logout } = useAuth();
  const items = NAV[role] || [];

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-5 h-16 border-b border-titan-border shrink-0">
        <Logo size={34} />
        <span className="font-semibold text-sm text-titan-text">TITAN LMS</span>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ease-in-out ${
                isActive ? 'bg-titan-accentSoft text-titan-accent' : 'text-titan-sub hover:bg-slate-50'
              }`
            }
          >
            <item.icon size={17} />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-3 border-t border-titan-border shrink-0">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-titan-sub hover:bg-slate-50"
        >
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </div>
  );
}
