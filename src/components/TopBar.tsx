import { Menu, MessageSquare } from 'lucide-react';
import type { WorkspaceTab } from '../types/career';

interface TopBarProps {
  activeTab: WorkspaceTab;
  targetGoal: string;
  onOpenMobileMenu: () => void;
  onToggleAgent: () => void;
}

const TAB_TITLES: Record<WorkspaceTab, string> = {
  overview: 'Overview & Weekly Plan',
  discover: 'Career Discovery',
  roadmap: 'Career Roadmap',
  skills: 'Skills & Projects',
  opportunities: 'Opportunities & Internships',
  identity: 'Identity & Interview',
};

export function TopBar({
  activeTab,
  targetGoal,
  onOpenMobileMenu,
  onToggleAgent,
}: TopBarProps) {
  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-8 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg focus-visible:outline-2 focus-visible:outline-blue-700"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="text-slate-400 hidden sm:inline whitespace-nowrap shrink-0">
            CareerOS
          </span>
          <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
            /
          </span>
          <h1 className="font-display font-semibold text-slate-900 truncate">
            {TAB_TITLES[activeTab]}
          </h1>
        </div>
      </div>

      <p className="hidden xl:block text-xs text-slate-500 truncate max-w-md">
        Target: <span className="text-slate-800 font-medium">{targetGoal}</span>
      </p>

      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onToggleAgent}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Ask Career Agent</span>
        </button>
      </div>
    </header>
  );
}
