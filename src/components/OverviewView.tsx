import { useState } from 'react';
import {
  CheckSquare,
  Square,
  RefreshCw,
  ArrowRight,
  Plus,
  Trash2,
} from 'lucide-react';
import { CURATED_OPPORTUNITIES, STAGE_METADATA } from '../data/presets';
import { generateWeeklyActionPlan } from '../lib/api';
import type { CareerWorkspaceState, WeeklyTask, WorkspaceTab } from '../types/career';

interface OverviewViewProps {
  state: CareerWorkspaceState;
  onToggleTask: (taskId: string) => void;
  onAddTask: (task: WeeklyTask) => void;
  onDeleteTask: (taskId: string) => void;
  onReplaceWeeklyPlan: (
    theme: string,
    nudge: string,
    tasks: WeeklyTask[]
  ) => void;
  onNavigate: (tab: WorkspaceTab) => void;
  onOpenAgentWithPrompt: (prompt: string) => void;
}

export function OverviewView({
  state,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onReplaceWeeklyPlan,
  onNavigate,
  onOpenAgentWithPrompt,
}: OverviewViewProps) {
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] =
    useState<WeeklyTask['category']>('Learn');

  const completedTasks = state.weeklyTasks.filter((t) => t.completed).length;
  const totalTasks = state.weeklyTasks.length;
  const completedMilestones = state.phases.reduce(
    (sum, p) => sum + p.milestones.filter((m) => m.completed).length,
    0
  );
  const totalMilestones = state.phases.reduce(
    (sum, p) => sum + p.milestones.length,
    0
  );

  const skillGapCount = state.skills.filter(
    (s) => s.currentLevel < s.targetLevel
  ).length;
  const trackedOppCount = Object.values(state.opportunityStatuses).filter(
    (s) => s !== 'Exploring'
  ).length;

  const upcomingDeadlines = CURATED_OPPORTUNITIES.filter(
    (opp) =>
      opp.eligibleStages.includes(state.stage) ||
      Boolean(state.opportunityStatuses[opp.id])
  )
    .slice(0, 4)
    .map((o) => `${o.title} (${o.deadline})`);

  const handleRegeneratePlan = async () => {
    setLoadingPlan(true);
    setErrorMsg(null);
    try {
      const plan = await generateWeeklyActionPlan(state, upcomingDeadlines);
      const formattedTasks: WeeklyTask[] = plan.tasks.map((t, idx) => ({
        id: t.id || `wt-ai-${Date.now()}-${idx}`,
        title: t.title,
        category: (['Learn', 'Build', 'Opportunity', 'Identity'].includes(
          t.category
        )
          ? t.category
          : 'Learn') as WeeklyTask['category'],
        durationHours: Number(t.durationHours) || 2,
        whyItMatters: t.whyItMatters,
        completed: false,
      }));
      onReplaceWeeklyPlan(
        plan.weeklyFocusTheme,
        plan.proactiveNudge,
        formattedTasks
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Failed to refresh weekly action plan.'
      );
    } finally {
      setLoadingPlan(false);
    }
  };

  const handleAddCustomTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    onAddTask({
      id: `wt-user-${Date.now()}`,
      title: newTaskTitle.trim(),
      category: newTaskCategory,
      durationHours: 1.5,
      whyItMatters: 'Added directly to your personal weekly plan.',
      completed: false,
    });
    setNewTaskTitle('');
  };

  const nextMilestone = state.phases
    .flatMap((p) => p.milestones)
    .find((m) => !m.completed);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Journey Snapshot Header */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-medium text-slate-500">
              {STAGE_METADATA[state.stage].label} · {state.streamOrMajor}
            </p>
            <h2 className="font-display text-2xl font-bold text-slate-900 text-balance">
              Guiding {state.name} toward {state.targetGoal || 'a clear career goal'}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {state.proactiveNudge}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('discover')}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Re-run Career Discovery
            </button>
            <button
              type="button"
              onClick={() =>
                onOpenAgentWithPrompt(
                  `Based on my current progress (${completedMilestones}/${totalMilestones} roadmap milestones done), what is the single highest-impact thing I should focus on this month?`
                )
              }
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Ask Agent What’s Next
            </button>
          </div>
        </div>

        {/* 4-Column Tabular Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-200">
          <div>
            <p className="text-xs text-slate-500">Weekly Action Plan</p>
            <p className="font-mono tabular-nums text-xl font-semibold text-slate-900 mt-1">
              {completedTasks}/{totalTasks} tasks
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Roadmap Milestones</p>
            <p className="font-mono tabular-nums text-xl font-semibold text-slate-900 mt-1">
              {completedMilestones}/{totalMilestones} done
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Active Skill Gaps</p>
            <p className="font-mono tabular-nums text-xl font-semibold text-slate-900 mt-1">
              {skillGapCount} skills
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Tracked Opportunities</p>
            <p className="font-mono tabular-nums text-xl font-semibold text-slate-900 mt-1">
              {trackedOppCount} active
            </p>
          </div>
        </div>
      </section>

      {/* Main Split: Weekly Plan (Left 7 cols) + Connected Blocks (Right 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                This Week’s Action Plan
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Theme: {state.weeklyFocusTheme} ·{' '}
                <span className="font-mono tabular-nums">
                  {state.hoursPerWeek}h
                </span>{' '}
                budget
              </p>
            </div>
            <button
              type="button"
              onClick={handleRegeneratePlan}
              disabled={loadingPlan}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loadingPlan ? 'animate-spin' : ''}`}
              />
              <span>{loadingPlan ? 'Updating Plan...' : 'Regenerate with AI'}</span>
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3 text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg"
            >
              {errorMsg}
            </div>
          )}

          {state.weeklyTasks.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-slate-600">
                No weekly tasks planned yet. Generate a personalised plan synced to your roadmap.
              </p>
              <button
                type="button"
                onClick={handleRegeneratePlan}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
              >
                Generate Weekly Plan
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {state.weeklyTasks.map((task) => (
                <div
                  key={task.id}
                  className="py-3.5 flex items-start justify-between gap-3 group"
                >
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    className="flex items-start gap-3 text-left min-w-0 flex-1 focus-visible:outline-2 focus-visible:outline-blue-700 rounded"
                  >
                    {task.completed ? (
                      <CheckSquare className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium ${
                          task.completed
                            ? 'line-through text-slate-400'
                            : 'text-slate-900'
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        <span>{task.category}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="font-mono tabular-nums">
                          {task.durationHours}h
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span>{task.whyItMatters}</span>
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    aria-label={`Remove task ${task.title}`}
                    className="p-1.5 text-slate-300 hover:text-red-600 rounded transition-colors shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <form
            onSubmit={handleAddCustomTask}
            className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row gap-2"
          >
            <input
              type="text"
              maxLength={140}
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Add your own task for this week..."
              className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
            />
            <select
              value={newTaskCategory}
              onChange={(e) =>
                setNewTaskCategory(e.target.value as WeeklyTask['category'])
              }
              aria-label="Task category"
              className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-600"
            >
              <option value="Learn">Learn</option>
              <option value="Build">Build</option>
              <option value="Opportunity">Opportunity</option>
              <option value="Identity">Identity</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Task</span>
            </button>
          </form>
        </section>

        {/* Right Column: Next Milestone + Connected Quick Links */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Next Roadmap Milestone
            </h3>
            {nextMilestone ? (
              <>
                <p className="text-sm font-medium text-slate-800">
                  {nextMilestone.title}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {nextMilestone.detail}
                </p>
                <p className="text-xs text-slate-400 font-mono tabular-nums">
                  Estimated effort: {nextMilestone.estimatedHours} hrs
                </p>
              </>
            ) : (
              <p className="text-xs text-emerald-700 font-medium">
                All current roadmap milestones completed. Generate a deeper phase in Career Roadmap.
              </p>
            )}
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 pt-1"
            >
              <span>Open Full Roadmap</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Recommended Opportunities for {STAGE_METADATA[state.stage].shortLabel}
            </h3>
            <div className="divide-y divide-slate-100">
              {CURATED_OPPORTUNITIES.filter((opp) =>
                opp.eligibleStages.includes(state.stage)
              )
                .slice(0, 3)
                .map((opp) => (
                  <div key={opp.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-sm font-medium text-slate-900">
                      {opp.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      <span>{opp.category}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono tabular-nums">
                        Due {opp.deadline}
                      </span>
                    </p>
                  </div>
                ))}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('opportunities')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800"
            >
              <span>View & Track All Opportunities</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
