import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import {
  LayoutGrid,
  BookOpen,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { PageTransition } from './Motion.jsx';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutGrid },
  { to: '/subjects', label: 'My Subjects', icon: BookOpen },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const SidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 h-16 flex items-center justify-between border-b border-[#1E1E1E]">
        <NavLink to="/dashboard" className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-[#C5A46D]" />
          <span className="text-[13px] font-semibold tracking-[0.22em] text-[#F5F5F5]">
            ATTENDANCE.
          </span>
        </NavLink>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden text-[#929292] hover:text-[#F5F5F5]"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-[#1A1A1A] text-[#F5F5F5] border border-[#2A2A2A]'
                  : 'text-[#929292] border border-transparent hover:text-[#F5F5F5] hover:bg-[#141414]'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-[#1E1E1E]">
        <div className="flex items-center gap-3 px-2.5 py-2.5 rounded-[10px] bg-[#141414] border border-[#222222]">
          <div className="w-8 h-8 rounded-full bg-[#C5A46D]/15 border border-[#C5A46D]/30 flex items-center justify-center text-xs font-semibold text-[#C5A46D] shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-[#F5F5F5] truncate">{user?.name}</p>
            <p className="text-[11px] text-[#5F5F5F] truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="p-1.5 rounded-[8px] text-[#5F5F5F] hover:text-[#E47777] hover:bg-[#E47777]/10 transition-colors"
            title="Log out"
            aria-label="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#090909] ambient-glow text-[#F5F5F5] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 bg-[#0E0E0E]/75 backdrop-blur-xl border-r border-white/[0.07] sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-[#111111] border-r border-[#262626] h-full z-10">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 flex items-center justify-between bg-[#090909]/90 backdrop-blur-md border-b border-[#1E1E1E]">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 -ml-2 text-[#929292] hover:text-[#F5F5F5]"
            aria-label="Open navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-xs font-semibold tracking-[0.22em]">ATTENDANCE.</span>
          <div className="w-8 h-8 rounded-full bg-[#C5A46D]/15 border border-[#C5A46D]/30 flex items-center justify-center text-[11px] font-semibold text-[#C5A46D]">
            {initials}
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-9">
          <AnimatePresence mode="wait">
            <PageTransition key={location.pathname}>
              <Outlet />
            </PageTransition>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
