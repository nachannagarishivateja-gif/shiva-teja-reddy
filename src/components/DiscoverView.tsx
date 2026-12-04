import { useState } from 'react';
import { Compass, CheckCircle2, Sparkles } from 'lucide-react';
import { STAGE_METADATA } from '../data/presets';
import { runCareerDiscovery } from '../lib/api';
import type {
  CareerPathwayOption,
  CareerWorkspaceState,
  StudentStage,
} from '../types/career';

interface DiscoverViewProps {
  state: CareerWorkspaceState;
  onSaveDiscovery: (
    summary: string,
    pathways: CareerPathwayOption[],
    stage: StudentStage
  ) => void;
  onAdoptPathway: (pathway: CareerPathwayOption) => void;
}

const SUBJECT_OPTIONS = [
  'Mathematics',
  'Physics',
  'Computer Science',
  'Biology',
  'Economics & Commerce',
  'Visual Design & Arts',
  'Writing & Storytelling',
  'Electronics & Gadgets',
];

const WORK_STYLES = [
  'Solving logical & mathematical puzzles',
  'Building tangible apps, hardware, or prototypes',
  'Researching science & understanding how systems work',
  'Leading teams, strategy & business problem-solving',
  'Designing intuitive human experiences & visuals',
];

export function DiscoverView({
  state,
  onSaveDiscovery,
  onAdoptPathway,
}: DiscoverViewProps) {
  const [heroError, setHeroError] = useState(false);
  const [stage, setStage] = useState<StudentStage>(state.stage);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(
    state.interests.slice(0, 3).length > 0
      ? ['Mathematics', 'Computer Science']
      : ['Mathematics']
  );
  const [workStyle, setWorkStyle] = useState(WORK_STYLES[1]);
  const [curiosityPrompt, setCuriosityPrompt] = useState(
    'I enjoy figuring out how intelligent machines and software work together, but I am unsure which stream and skills to commit to first.'
  );
  const [constraints, setConstraints] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [adoptedId, setAdoptedId] = useState<string | null>(null);

  const toggleSubject = (subject: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(subject)
        ? prev.length > 1
          ? prev.filter((s) => s !== subject)
          : prev
        : prev.length < 6
          ? [...prev, subject]
          : prev
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!curiosityPrompt.trim() || selectedSubjects.length === 0) return;

    setLoading(true);
    setErrorMsg(null);
    setAdoptedId(null);

    try {
      const result = await runCareerDiscovery({
        stage,
        enjoyedSubjects: selectedSubjects,
        workStyle,
        curiosityPrompt: curiosityPrompt.trim(),
        constraints: constraints.trim(),
      });
      onSaveDiscovery(result.summaryInsight, result.pathways, stage);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not run career discovery right now.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Editorial Welcome Split */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3">
          <p className="text-xs font-medium text-blue-700">
            Block 1 · Discover Your Career & Stream
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
            Unsure which stream, degree, or career fits you? Let’s map it clearly.
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
            Whether you just finished Class 10 and are deciding between MPC, BiPC, Commerce, or Diploma, or you are in college choosing your specialization, CareerOS matches your natural curiosity to concrete pathways.
          </p>
        </div>
        <div className="lg:col-span-5 min-h-[200px] bg-slate-100">
          {!heroError ? (
            <img
              src="/src/assets/images/career_journey_hero_1796376978599.jpg"
              alt="Clean study desk representing structured career discovery"
              referrerPolicy="no-referrer"
              onError={() => setHeroError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-6 bg-slate-100 text-slate-500 text-xs">
              Career Discovery Workspace
            </div>
          )}
        </div>
      </section>

      {/* Assessment Form + Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-blue-700" />
            <h3 className="font-display text-base font-semibold text-slate-900">
              AI Interest & Stream Assessment
            </h3>
          </div>

          <div>
            <label
              htmlFor="disc-stage"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              1. Where are you right now?
            </label>
            <select
              id="disc-stage"
              value={stage}
              onChange={(e) => setStage(e.target.value as StudentStage)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-600"
            >
              {Object.entries(STAGE_METADATA).map(([k, meta]) => (
                <option key={k} value={k}>
                  {meta.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-2">
              2. Subjects you genuinely enjoy (select 1–6)
            </span>
            <div className="grid grid-cols-2 gap-2">
              {SUBJECT_OPTIONS.map((subj) => {
                const active = selectedSubjects.includes(subj);
                return (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => toggleSubject(subj)}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors truncate ${
                      active
                        ? 'bg-blue-50 border-blue-600 text-blue-900'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {subj}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="disc-style"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              3. How do you like solving problems?
            </label>
            <select
              id="disc-style"
              value={workStyle}
              onChange={(e) => setWorkStyle(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-600"
            >
              {WORK_STYLES.map((style) => (
                <option key={style} value={style}>
                  {style}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="disc-curiosity"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              4. What excites or confuses you right now?
            </label>
            <textarea
              id="disc-curiosity"
              rows={3}
              required
              maxLength={550}
              value={curiosityPrompt}
              onChange={(e) => setCuriosityPrompt(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label
              htmlFor="disc-constraints"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              5. Preferences or constraints (optional)
            </label>
            <input
              id="disc-constraints"
              type="text"
              maxLength={300}
              value={constraints}
              onChange={(e) => setConstraints(e.target.value)}
              placeholder="e.g. Prefer scholarship options, prefer staying in India"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3 text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg"
            >
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {loading
                ? 'Analyzing Your Profile...'
                : 'Discover Personalised Career Paths'}
            </span>
          </button>
        </form>

        {/* Pathway Results */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="font-display text-base font-semibold text-slate-900">
              AI Career Fit Analysis
            </h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              {state.discoverySummary}
            </p>
          </div>

          {state.discoveredPathways.map((pathway) => {
            const isCurrentGoal =
              state.targetGoal.toLowerCase() === pathway.title.toLowerCase();
            const justAdopted = adoptedId === pathway.id;
            return (
              <article
                key={pathway.id}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div>
                    <h4 className="font-display text-lg font-semibold text-slate-900">
                      {pathway.title}
                    </h4>
                    <p className="text-xs font-medium text-blue-700 mt-1">
                      Recommended Track: {pathway.recommendedStream}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onAdoptPathway(pathway);
                      setAdoptedId(pathway.id);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      isCurrentGoal || justAdopted
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {isCurrentGoal || justAdopted
                        ? 'Active Target Goal'
                        : 'Adopt as Target Goal'}
                    </span>
                  </button>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">
                  {pathway.fitRationale}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100 text-xs">
                  <div>
                    <span className="font-semibold text-slate-700 block mb-1">
                      5-Year Horizon
                    </span>
                    <p className="text-slate-600 leading-relaxed">
                      {pathway.fiveYearHorizon}
                    </p>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700 block mb-1">
                      Starter Skills & First Step
                    </span>
                    <p className="text-slate-600">
                      {pathway.starterSkills.join(' · ')}
                    </p>
                    <p className="text-slate-800 font-medium mt-1.5">
                      This week: {pathway.firstStepThisWeek}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
