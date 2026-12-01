import React, { useState } from 'react';
import { Menu, Search, Bell, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ThemeToggle from '../common/ThemeToggle.jsx';
import Avatar from '../common/Avatar.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { ROLE_LABEL } from '../../utils/navConfig.js';

export default function Header({ setMobileOpen }) {
  const [dropdown, setDropdown] = useState(false);
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    setDropdown(false);
    await logout();
    navigate('/login');
  };

  return (
    <header className="h-16 border-b border-titan-border flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30 bg-titan-card">
      <div className="flex items-center gap-3 flex-1">
        <button className="lg:hidden p-2 rounded-lg hover:bg-slate-100" onClick={() => setMobileOpen(true)}>
          <Menu size={18} className="text-titan-text" />
        </button>
        <div className="hidden sm:flex items-center gap-2 rounded-lg px-3 py-2 max-w-sm w-full bg-titan-bg border border-titan-border">
          <Search size={15} className="text-titan-sub" />
          <input placeholder="Search..." className="bg-transparent outline-none text-sm w-full text-titan-text" />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <ThemeToggle className="!h-9 !w-9 !border-transparent" />
        <button className="p-2 rounded-lg hover:bg-slate-100 relative">
          <Bell size={18} className="text-titan-sub" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-titan-danger" />
        </button>
        <div className="relative">
          <button className="flex items-center gap-2" onClick={() => setDropdown((d) => !d)}>
            <Avatar name={user?.name || ''} photo={user?.avatar} />
            <div className="hidden md:block text-left">
              <p className="text-xs font-medium leading-tight text-titan-text">{user?.name}</p>
              <p className="text-[11px] text-titan-sub">{ROLE_LABEL[role] || role}</p>
            </div>
            <ChevronDown size={14} className="text-titan-sub" />
          </button>
          {dropdown && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setDropdown(false)} />
              <div className="absolute right-0 mt-2 w-44 rounded-xl border border-titan-border py-1 z-40 bg-titan-card shadow-lg">
                <button
                  onClick={() => { setDropdown(false); navigate(`/${role}/settings`); }}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 text-titan-text"
                >
                  My Profile
                </button>
                <button
                  onClick={() => { setDropdown(false); navigate(`/${role}/settings`); }}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 text-titan-text"
                >
                  Settings
                </button>
                <button onClick={handleLogout} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 text-titan-danger">
                  Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
