import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  CalendarClock,
  Sparkles,
  FileQuestion,
  BarChart3,
  User,
  Settings,
  LogOut,
  X,
  GraduationCap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils/formatters';

const navItems = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'My Subjects', to: '/subjects', icon: BookOpen },
  { label: 'Study Planner', to: '/planner', icon: CalendarClock },
  { label: 'AI Assistant', to: '/assistant', icon: Sparkles },
  { label: 'Quiz Generator', to: '/quizzes', icon: FileQuestion },
  { label: 'Analytics', to: '/analytics', icon: BarChart3 },
];

const accountItems = [
  { label: 'Profile', to: '/profile', icon: User },
  { label: 'Settings', to: '/settings', icon: Settings },
];

export function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
      isActive
        ? 'bg-brand-50 text-brand-700 font-semibold shadow-[inset_0_0_0_1px_rgba(79,70,229,0.12)]'
        : 'text-ink-500 hover:text-ink-900 hover:bg-slate-100/80'
    }`;

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/35 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200/80 flex flex-col transition-transform duration-200 ease-out lg:translate-x-0 lg:static lg:z-auto ${
          open ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
          <NavLink to="/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-sm shadow-brand-600/30 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="font-display font-bold text-base tracking-tight text-ink-900 block leading-none">
                AI StudyMate
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-600 mt-1 block">
                Learning OS
              </span>
            </div>
          </NavLink>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-ink-900 hover:bg-slate-100"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
          <div>
            <p className="px-3.5 mb-2 text-[10px] font-bold uppercase tracking-widest text-ink-400">
              Workspace
            </p>
            <div className="space-y-1">
              {navItems.map(({ label, to, icon: Icon }) => (
                <NavLink key={to} to={to} onClick={onClose} className={linkClass}>
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          </div>

          <div>
            <p className="px-3.5 mb-2 text-[10px] font-bold uppercase tracking-widest text-ink-400">
              Account
            </p>
            <div className="space-y-1">
              {accountItems.map(({ label, to, icon: Icon }) => (
                <NavLink key={to} to={to} onClick={onClose} className={linkClass}>
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        </nav>

        {/* User Footer */}
        <div className="p-3 border-t border-slate-100">
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50/90 border border-slate-100">
            <div className="w-9 h-9 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
              {getInitials(user?.fullName)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-ink-900 truncate">{user?.fullName || 'Student'}</p>
              <p className="text-[11px] text-ink-500 truncate">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              title="Sign out"
              className="p-1.5 rounded-lg text-ink-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
              aria-label="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
