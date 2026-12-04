import { useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { CURATED_OPPORTUNITIES, STAGE_METADATA } from '../data/presets';
import { isSafeHttpUrl } from '../lib/storage';
import type {
  ApplicationStatus,
  CareerWorkspaceState,
  OpportunityCategory,
} from '../types/career';

interface OpportunitiesViewProps {
  state: CareerWorkspaceState;
  onUpdateStatus: (opportunityId: string, status: ApplicationStatus) => void;
}

const CATEGORIES: Array<'All' | OpportunityCategory> = [
  'All',
  'Hackathon',
  'Scholarship',
  'Internship',
  'Competition',
];

const STATUS_OPTIONS: ApplicationStatus[] = [
  'Exploring',
  'Preparing',
  'Applied',
  'Shortlisted',
];

export function OpportunitiesView({
  state,
  onUpdateStatus,
}: OpportunitiesViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<
    'All' | OpportunityCategory
  >('All');
  const [onlyEligible, setOnlyEligible] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const studentSkillNames = new Set(
    state.skills
      .filter((s) => s.currentLevel >= 2)
      .map((s) => s.name.toLowerCase())
  );

  const filtered = CURATED_OPPORTUNITIES.filter((opp) => {
    if (categoryFilter !== 'All' && opp.category !== categoryFilter) {
      return false;
    }
    if (onlyEligible && !opp.eligibleStages.includes(state.stage)) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        opp.title.toLowerCase().includes(q) ||
        opp.organizer.toLowerCase().includes(q) ||
        opp.requiredSkills.some((s) => s.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-blue-700">
              Blocks 5 & 7 · Opportunities, Hackathons & Internships
            </p>
            <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
              Curated Opportunities & Application Tracker
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyEligible}
                onChange={(e) => setOnlyEligible(e.target.checked)}
                className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
              />
              <span>
                Only show eligible for {STAGE_METADATA[state.stage].shortLabel}
              </span>
            </label>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  categoryFilter === cat
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search skills or programs..."
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
          <p className="text-sm font-medium text-slate-800">
            No opportunities match your current filters
          </p>
          <p className="text-xs text-slate-500">
            Try unchecking the stage eligibility filter to preview upcoming college programs too.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((opp) => {
            const currentStatus =
              state.opportunityStatuses[opp.id] || 'Exploring';
            const matchedSkills = opp.requiredSkills.filter((req) =>
              studentSkillNames.has(req.toLowerCase())
            );
            const isEligible = opp.eligibleStages.includes(state.stage);

            return (
              <article
                key={opp.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                <div className="space-y-2 max-w-2xl">
                  <p className="text-xs text-slate-500">
                    <span>{opp.category}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{opp.organizer}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono tabular-nums">
                      Deadline {opp.deadline}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span
                      className={
                        isEligible ? 'text-emerald-700 font-medium' : 'text-slate-500'
                      }
                    >
                      {isEligible
                        ? `Eligible (${STAGE_METADATA[state.stage].shortLabel})`
                        : `Future Stage (${opp.eligibleStages
                            .map((s) => STAGE_METADATA[s].shortLabel)
                            .join(', ')})`}
                    </span>
                  </p>

                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    {opp.title}
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {opp.summary}
                  </p>

                  <p className="text-xs text-slate-500 pt-1">
                    <span className="font-medium text-slate-700">Reward:</span>{' '}
                    {opp.stipendOrPrize}
                    <span aria-hidden="true"> · </span>
                    <span className="font-medium text-slate-700">
                      Skill Match:
                    </span>{' '}
                    <span className="font-mono tabular-nums">
                      {matchedSkills.length}/{opp.requiredSkills.length}
                    </span>{' '}
                    ({opp.requiredSkills.join(', ')})
                  </p>
                </div>

                <div className="flex sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
                  <div>
                    <label
                      htmlFor={`status-${opp.id}`}
                      className="sr-only"
                    >
                      Application status for {opp.title}
                    </label>
                    <select
                      id={`status-${opp.id}`}
                      value={currentStatus}
                      onChange={(e) =>
                        onUpdateStatus(
                          opp.id,
                          e.target.value as ApplicationStatus
                        )
                      }
                      className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:border-blue-600"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          Status: {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  {isSafeHttpUrl(opp.officialUrl) && (
                    <a
                      href={opp.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Official Portal</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
