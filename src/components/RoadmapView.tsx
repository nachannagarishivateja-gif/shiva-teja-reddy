import { useState } from 'react';
import { CheckSquare, Square, RefreshCw, GitBranch } from 'lucide-react';
import { generateCareerRoadmap } from '../lib/api';
import type {
  AlternativePathway,
  CareerWorkspaceState,
  RoadmapPhase,
} from '../types/career';

interface RoadmapViewProps {
  state: CareerWorkspaceState;
  onToggleMilestone: (phaseId: string, milestoneId: string) => void;
  onReplaceRoadmap: (
    targetRole: string,
    summary: string,
    phases: RoadmapPhase[],
    alternatives: AlternativePathway[]
  ) => void;
}

export function RoadmapView({
  state,
  onToggleMilestone,
  onReplaceRoadmap,
}: RoadmapViewProps) {
  const [targetRole, setTargetRole] = useState(state.targetGoal);
  const [horizon, setHorizon] = useState<'6_months' | '2_years' | 'full_degree'>(
    'full_degree'
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRebuildRoadmap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRole.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const result = await generateCareerRoadmap(
        state,
        targetRole.trim(),
        horizon
      );
      const formattedPhases: RoadmapPhase[] = result.phases.map((p, pIdx) => ({
        ...p,
        id: p.id || `phase-${Date.now()}-${pIdx}`,
        milestones: p.milestones.map((m, mIdx) => ({
          ...m,
          id: m.id || `ms-${Date.now()}-${pIdx}-${mIdx}`,
          completed: false,
        })),
      }));
      onReplaceRoadmap(
        targetRole.trim(),
        result.roadmapSummary,
        formattedPhases,
        result.alternativePathways
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to rebuild roadmap.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Roadmap Header & AI Rebuilder */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-blue-700">
            Block 2 · Step-by-Step Career Roadmap
          </p>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Pathway to {state.targetGoal}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
            {state.roadmapSummary}
          </p>
        </div>

        <form
          onSubmit={handleRebuildRoadmap}
          className="pt-4 border-t border-slate-200 flex flex-col md:flex-row gap-3 items-stretch md:items-end"
        >
          <div className="flex-1">
            <label
              htmlFor="roadmap-goal-input"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Target Career or Role
            </label>
            <input
              id="roadmap-goal-input"
              type="text"
              required
              maxLength={160}
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div className="w-full md:w-48">
            <label
              htmlFor="roadmap-horizon"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Planning Horizon
            </label>
            <select
              id="roadmap-horizon"
              value={horizon}
              onChange={(e) =>
                setHorizon(
                  e.target.value as '6_months' | '2_years' | 'full_degree'
                )
              }
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-600"
            >
              <option value="6_months">Next 6 Months</option>
              <option value="2_years">2-Year Horizon</option>
              <option value="full_degree">Full Journey</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 h-[38px]"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
            />
            <span>{loading ? 'Generating...' : 'Rebuild Roadmap with AI'}</span>
          </button>
        </form>

        {errorMsg && (
          <div
            role="alert"
            className="p-3 text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg"
          >
            {errorMsg}
          </div>
        )}
      </section>

      {/* Phases Grid */}
      <div className="space-y-4">
        {state.phases.map((phase) => {
          const doneCount = phase.milestones.filter((m) => m.completed).length;
          return (
            <section
              key={phase.id}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 pb-4 border-b border-slate-100">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Phase {phase.phaseNumber} ·{' '}
                    <span className="font-mono tabular-nums">
                      {phase.timeframe}
                    </span>{' '}
                    · {phase.qualificationOrCert}
                  </p>
                  <h3 className="font-display text-lg font-semibold text-slate-900 mt-1">
                    {phase.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    {phase.objective}
                  </p>
                </div>
                <span className="font-mono tabular-nums text-xs font-medium text-slate-600 whitespace-nowrap shrink-0">
                  {doneCount}/{phase.milestones.length} completed
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {phase.milestones.map((ms) => (
                  <button
                    key={ms.id}
                    type="button"
                    onClick={() => onToggleMilestone(phase.id, ms.id)}
                    className="w-full py-3 first:pt-0 last:pb-0 flex items-start gap-3 text-left focus-visible:outline-2 focus-visible:outline-blue-700 rounded"
                  >
                    {ms.completed ? (
                      <CheckSquare className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-4">
                        <span
                          className={`text-sm font-medium ${
                            ms.completed
                              ? 'line-through text-slate-400'
                              : 'text-slate-900'
                          }`}
                        >
                          {ms.title}
                        </span>
                        <span className="font-mono tabular-nums text-xs text-slate-400 whitespace-nowrap shrink-0">
                          {ms.estimatedHours}h
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        {ms.detail}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {/* Alternative Pathways */}
      {state.alternativePathways.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-slate-600" />
            <h3 className="font-display text-base font-semibold text-slate-900">
              Alternative Pathways & Backup Bridges
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.alternativePathways.map((alt, i) => (
              <div
                key={i}
                className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2"
              >
                <h4 className="font-display text-sm font-semibold text-slate-900">
                  {alt.title}
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  <span className="font-medium text-slate-800">When to consider:</span>{' '}
                  {alt.whenToConsider}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  <span className="font-medium text-slate-800">First bridge step:</span>{' '}
                  {alt.bridgeStep}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
