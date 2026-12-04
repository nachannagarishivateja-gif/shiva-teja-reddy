import { useState } from 'react';
import {
  Compass,
  FolderGit2,
  LayoutDashboard,
  Map,
  Rocket,
  UserCheck,
  ArrowLeftRight,
  Download,
  X,
} from 'lucide-react';
import { STAGE_METADATA } from '../data/presets';
import type { CareerWorkspaceState, WorkspaceTab } from '../types/career';

interface SidebarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  state: CareerWorkspaceState;
  onOpenSwitchModal: () => void;
  onExportPlan: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: WorkspaceTab;
  label: string;
  blockTag: string;
  icon: typeof LayoutDashboard;
}> = [
  {
    id: 'overview',
    label: 'Overview & Weekly Plan',
    blockTag: 'Block 8 · Agent Hub',
    icon: LayoutDashboard,
  },
  {
    id: 'discover',
    label: 'Career Discovery',
    blockTag: 'Block 1 · Streams & Fit',
    icon: Compass,
  },
  {
    id: 'roadmap',
    label: 'Career Roadmap',
    blockTag: 'Block 2 · Milestones',
    icon: Map,
  },
  {
    id: 'skills',
    label: 'Skills & Projects',
    blockTag: 'Blocks 3 & 4 · Build',
    icon: FolderGit2,
  },
  {
    id: 'opportunities',
    label: 'Opportunities',
    blockTag: 'Blocks 5 & 7 · Apply',
    icon: Rocket,
  },
  {
    id: 'identity',
    label: 'Identity & Interview',
    blockTag: 'Block 6 · Present',
    icon: UserCheck,
  },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  state,
  onOpenSwitchModal,
  onExportPlan,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const [avatarError, setAvatarError] = useState(false);

  const completedMilestones = state.phases.reduce(
    (sum, phase) => sum + phase.milestones.filter((m) => m.completed).length,
    0
  );
  const totalMilestones = state.phases.reduce(
    (sum, phase) => sum + phase.milestones.length,
    0
  );

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200 w-64 select-none">
      <div>
        <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200">
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            CareerOS
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden p-2 text-slate-500 hover:text-slate-900 rounded-md focus-visible:outline-2 focus-visible:outline-blue-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 py-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            {!avatarError ? (
              <img
                src="/src/assets/images/student_avatar_portrait_1796376978242.jpg"
                alt={`${state.name} profile portrait`}
                referrerPolicy="no-referrer"
                onError={() => setAvatarError(true)}
                className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center font-display font-semibold text-sm text-slate-700 shrink-0">
                {state.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">
                {state.name}
              </p>
              <p className="text-xs text-slate-500 truncate">
                {STAGE_METADATA[state.stage].shortLabel} ·{' '}
                <span className="font-mono tabular-nums">
                  {completedMilestones}/{totalMilestones}
                </span>{' '}
                milestones
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenSwitchModal}
            className="mt-3 w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-700"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-slate-500" />
            <span>Switch Student Journey</span>
          </button>
        </div>

        <nav className="p-3 space-y-1" aria-label="Workspace modules">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-start gap-3 px-3 py-2.5 rounded-lg text-left transition-colors focus-visible:outline-2 focus-visible:outline-blue-700 ${
                  isActive
                    ? 'bg-blue-50 text-blue-900 border border-blue-200'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'
                }`}
              >
                <Icon
                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                    isActive ? 'text-blue-700' : 'text-slate-400'
                  }`}
                />
                <div className="min-w-0">
                  <div className="text-sm font-medium leading-tight truncate">
                    {item.label}
                  </div>
                  <div
                    className={`text-[11px] mt-0.5 truncate ${
                      isActive ? 'text-blue-700' : 'text-slate-400'
                    }`}
                  >
                    {item.blockTag}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-200 space-y-2">
        <div className="text-xs text-slate-500 leading-relaxed">
          <span className="font-medium text-slate-700 block truncate">
            {state.targetGoal || 'Goal not set yet'}
          </span>
          <span className="font-mono tabular-nums text-[11px] text-slate-400">
            {state.hoursPerWeek} hrs/week study budget
          </span>
        </div>
        <button
          type="button"
          onClick={onExportPlan}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-700"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Career Plan</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{sidebarContent}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-50 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
