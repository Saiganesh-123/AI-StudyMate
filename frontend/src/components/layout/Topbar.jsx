import React from 'react';
import { Menu, Sparkles, Circle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAiStatus } from '../../context/AiStatusContext';
import { getInitials } from '../../utils/formatters';

export function Topbar({ onOpenMenu }) {
  const { user } = useAuth();
  const { aiStatus } = useAiStatus();

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/85 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMenu}
          className="lg:hidden p-2 rounded-xl text-ink-700 hover:bg-slate-100 transition-colors"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-ink-500">
          <span className="px-2.5 py-1 rounded-full bg-slate-100 text-ink-700 font-semibold">
            {user?.major || 'Student Workspace'}
          </span>
          {user?.institution && <span className="text-ink-400">· {user.institution}</span>}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Link
          to="/assistant"
          className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
            aiStatus.configured
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
              : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
          }`}
          title={aiStatus.message}
        >
          <Circle
            className={`w-2 h-2 fill-current ${aiStatus.configured ? 'text-emerald-500' : 'text-amber-500'}`}
          />
          {aiStatus.configured ? `AI Ready (${aiStatus.provider})` : 'AI Key Needed'}
        </Link>

        <Link
          to="/assistant"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-50 text-brand-700 hover:bg-brand-100 text-xs font-semibold transition-colors border border-brand-100"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span className="hidden xs:inline">Ask AI</span>
        </Link>

        <Link
          to="/profile"
          className="w-9 h-9 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center ring-2 ring-brand-100 hover:ring-brand-300 transition-all"
          title="Profile"
        >
          {getInitials(user?.fullName)}
        </Link>
      </div>
    </header>
  );
}
