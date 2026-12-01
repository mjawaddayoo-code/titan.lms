import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar.jsx';
import MobileSidebar from '../components/layout/MobileSidebar.jsx';
import Header from '../components/layout/Header.jsx';

// Mirrors the original single-file JSX's top-level shell:
// <div flex> <Sidebar/> <div flex-col><Header/><main><PageRouter/></main></div> </div>
// The desktop <aside> wrapper lives here (Sidebar.jsx itself only renders
// its inner content) so the same Sidebar can be reused inside the mobile
// drawer without duplicating the border/width chrome.
export default function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-titan-bg">
      <aside className="hidden lg:block w-64 shrink-0 border-r border-titan-border h-screen sticky top-0 bg-titan-card">
        <Sidebar />
      </aside>
      <MobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Header setMobileOpen={setMobileOpen} />
        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
