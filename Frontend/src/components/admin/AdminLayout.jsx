import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ExternalLink, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ADMIN_NAV } from '../../constants/adminNav';

const pageTitle = (pathname) => {
  const all = ADMIN_NAV.flatMap((s) => s.items);
  const match = all.find((i) => (i.end ? pathname === i.to : pathname.startsWith(i.to)));
  return match ? match.label : 'Admin';
};

export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { currentUser, logout } = useAuth();
  const location = useLocation();

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
      isActive ? 'bg-forest-green text-white shadow-sm' : 'text-text-dark hover:bg-beige'
    }`;

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-5 py-5 border-b border-border-light">
        <Link to="/admin" onClick={() => setSidebarOpen(false)} className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-forest-green text-white font-black text-sm flex items-center justify-center">
            DU
          </span>
          <span className="leading-tight">
            <span className="block font-black text-sm text-text-dark">Discovery</span>
            <span className="block text-[11px] font-bold uppercase tracking-wider text-forest-green">Admin</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-muted-text hover:bg-beige"
          aria-label="Close menu"
        >
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {ADMIN_NAV.map((section) => (
          <div key={section.title}>
            <p className="px-3.5 mb-2 text-[11px] font-bold uppercase tracking-wider text-muted-text">
              {section.title}
            </p>
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={navLinkClass}
                  >
                    <Icon size={17} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-border-light space-y-1">
        <Link
          to="/"
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-text-dark hover:bg-beige"
        >
          <ExternalLink size={17} />
          <span>View site</span>
        </Link>
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50"
        >
          <LogOut size={17} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f6f7f5] text-text-dark">
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 bg-white border-r border-border-light z-30">
        {sidebarContent}
      </aside>

      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full shadow-xl z-10">{sidebarContent}</aside>
        </div>
      )}

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-border-light px-4 md:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-text-dark hover:bg-beige"
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>
            <h1 className="text-lg md:text-xl font-black text-forest-green truncate">{pageTitle(location.pathname)}</h1>
          </div>
          <div className="flex items-center gap-3 min-w-0">
            <span className="hidden sm:block text-xs font-semibold text-muted-text truncate max-w-[220px]">
              {currentUser?.name || currentUser?.email}
            </span>
            <span className="w-9 h-9 rounded-full bg-beige text-forest-green font-black text-xs flex items-center justify-center shrink-0">
              {(currentUser?.name || currentUser?.email || 'A').slice(0, 1).toUpperCase()}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
