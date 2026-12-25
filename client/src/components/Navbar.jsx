import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  BarChart3,
  LayoutGrid,
  LogOut,
  Menu,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutGrid },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/budgets', label: 'Budgets', icon: SlidersHorizontal },
  { to: '/reports', label: 'Analytics', icon: BarChart3 },
];

const BrandMark = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    aria-hidden="true"
    className="shrink-0"
  >
    <rect x="2" y="2" width="16" height="16" rx="4" fill="#141413" />
    <path d="M6 12.5V8.5M10 12.5V6.5M14 12.5V10" stroke="#FFFFFF" strokeWidth="1.75" strokeLinecap="round" />
  </svg>
);

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const SidebarContent = ({ user, onNavigate, onLogout }) => {
  const linkClass = ({ isActive }) =>
    `group flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13.5px] font-medium transition-colors ${
      isActive
        ? 'bg-[#EAEAE5] text-[#141413]'
        : 'text-[#5C5C57] hover:bg-[#F0F0EC] hover:text-[#141413]'
    }`;

  return (
    <div className="flex h-full flex-col">
      {/* Wordmark */}
      <div className="flex h-14 items-center gap-2.5 border-b border-[#E4E4DF] px-5">
        <BrandMark />
        <span className="text-[14px] font-semibold tracking-[-0.02em] text-[#141413]">
          BudgetBuddy
        </span>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-5">
        <p className="mb-2 px-2.5 text-[11px] font-medium uppercase tracking-[0.06em] text-[#8C8C85]">
          Workspace
        </p>
        <nav className="space-y-0.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={onNavigate} className={linkClass}>
              <Icon className="h-4 w-4 shrink-0 stroke-[1.75]" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* User Footer */}
      <div className="border-t border-[#E4E4DF] p-3">
        <div className="flex items-center gap-2.5 rounded-md px-2 py-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#141413] text-[11px] font-semibold text-white">
            {getInitials(user?.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-[#141413]">{user?.name}</p>
            <p className="truncate text-[11.5px] text-[#8C8C85]">{user?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="mt-1 flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-[12.5px] font-medium text-[#5C5C57] transition-colors hover:bg-[#F0F0EC] hover:text-[#BE123C] cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </div>
  );
};

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      {/* Desktop Fixed Left Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-[#E4E4DF] bg-[#FAF9F7] lg:block">
        <SidebarContent user={user} onLogout={handleLogout} />
      </aside>

      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E4E4DF] bg-[#FAF9F7]/95 px-4 backdrop-blur lg:hidden">
        <NavLink to="/dashboard" className="flex items-center gap-2">
          <BrandMark />
          <span className="text-[14px] font-semibold tracking-[-0.02em] text-[#141413]">
            BudgetBuddy
          </span>
        </NavLink>
        <button
          type="button"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E4E4DF] bg-white text-[#141413]"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-[#141413]/30 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-64 border-r border-[#E4E4DF] bg-[#FAF9F7] shadow-xl">
            <SidebarContent
              user={user}
              onNavigate={() => setMobileOpen(false)}
              onLogout={handleLogout}
            />
          </aside>
        </div>
      )}
    </>
  );
};

export default Navbar;
