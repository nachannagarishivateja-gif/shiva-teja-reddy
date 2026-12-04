import { useState } from 'react';
import {
  ExternalLink,
  FolderGit2,
  Plus,
  Sparkles,
  CheckSquare,
  Square,
} from 'lucide-react';
import { generateProjectBlueprint } from '../lib/api';
import { isSafeHttpUrl } from '../lib/storage';
import type {
  CareerWorkspaceState,
  ProjectBlueprint,
  SkillItem,
} from '../types/career';

interface SkillsProjectsViewProps {
  state: CareerWorkspaceState;
  onUpdateSkillLevel: (skillId: string, nextLevel: number) => void;
  onAddSkill: (skill: SkillItem) => void;
  onSaveProject: (project: ProjectBlueprint) => void;
  onToggleProjectStep: (projectId: string, stepNumber: number) => void;
}

export function SkillsProjectsView({
  state,
  onUpdateSkillLevel,
  onAddSkill,
  onSaveProject,
  onToggleProjectStep,
}: SkillsProjectsViewProps) {
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState('Core Computing');

  const [focusSkill, setFocusSkill] = useState(
    state.skills[0]?.name || 'Python Programming'
  );
  const [customIdea, setCustomIdea] = useState('');
  const [loadingProject, setLoadingProject] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    onAddSkill({
      id: `sk-${Date.now()}`,
      name: newSkillName.trim(),
      category: newSkillCategory,
      currentLevel: 1,
      targetLevel: 4,
      resourceTitle: 'Curated Learning Track',
      resourceUrl: 'https://roadmap.sh/',
    });
    setFocusSkill(newSkillName.trim());
    setNewSkillName('');
  };

  const handleGenerateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingProject(true);
    setErrorMsg(null);
    try {
      const blueprint = await generateProjectBlueprint(
        state,
        focusSkill,
        customIdea.trim()
      );
      onSaveProject({
        ...blueprint,
        id: `proj-${Date.now()}`,
        buildSteps: blueprint.buildSteps.map((s) => ({ ...s, done: false })),
      });
      setCustomIdea('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Failed to generate project blueprint.'
      );
    } finally {
      setLoadingProject(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Block 3: Skill-Gap Matrix */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs font-medium text-blue-700">
              Block 3 · Learn & Upskill
            </p>
            <h2 className="font-display text-lg font-semibold text-slate-900 mt-0.5">
              Personal Skill-Gap Matrix
            </h2>
          </div>
          <form onSubmit={handleAddSkill} className="flex gap-2">
            <input
              type="text"
              maxLength={80}
              value={newSkillName}
              onChange={(e) => setNewSkillName(e.target.value)}
              placeholder="Add skill to track..."
              className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
            />
            <select
              value={newSkillCategory}
              onChange={(e) => setNewSkillCategory(e.target.value)}
              aria-label="Skill category"
              className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
            >
              <option value="Core Computing">Computing</option>
              <option value="Analytical Foundation">Math & Logic</option>
              <option value="Engineering Workflow">Workflow</option>
              <option value="Applied AI">Applied AI</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </form>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-2.5 pr-4">Skill & Category</th>
                <th className="py-2.5 px-4">Current Level (Click to Update)</th>
                <th className="py-2.5 px-4 text-right">Target Gap</th>
                <th className="py-2.5 pl-4 text-right">Curated Resource</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {state.skills.map((skill) => {
                const gap = Math.max(0, skill.targetLevel - skill.currentLevel);
                return (
                  <tr key={skill.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4">
                      <div className="font-medium text-slate-900">
                        {skill.name}
                      </div>
                      <div className="text-xs text-slate-500">
                        {skill.category}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((lvl) => (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() => onUpdateSkillLevel(skill.id, lvl)}
                            aria-label={`Set ${skill.name} level to ${lvl} out of 5`}
                            className={`w-7 h-7 text-xs font-mono tabular-nums rounded border transition-colors ${
                              lvl <= skill.currentLevel
                                ? 'bg-blue-700 border-blue-700 text-white font-semibold'
                                : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-100'
                            }`}
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-xs">
                      {gap === 0 ? (
                        <span className="text-emerald-700 font-medium">
                          Target Met ({skill.targetLevel}/5)
                        </span>
                      ) : (
                        <span className="text-amber-700 font-medium">
                          +{gap} level{gap > 1 ? 's' : ''} to {skill.targetLevel}/5
                        </span>
                      )}
                    </td>
                    <td className="py-3 pl-4 text-right">
                      {isSafeHttpUrl(skill.resourceUrl) ? (
                        <a
                          href={skill.resourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap"
                        >
                          <span>{skill.resourceTitle}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-xs text-slate-500">
                          {skill.resourceTitle}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Block 4: AI Project Architect */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleGenerateProject}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div>
            <p className="text-xs font-medium text-blue-700">
              Block 4 · Build & Showcase
            </p>
            <h3 className="font-display text-base font-semibold text-slate-900 mt-0.5">
              AI Project Blueprint Generator
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Turn a skill gap into a step-by-step portfolio project with a GitHub README starter.
            </p>
          </div>

          <div>
            <label
              htmlFor="proj-skill"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Skill to Practice
            </label>
            <select
              id="proj-skill"
              value={focusSkill}
              onChange={(e) => setFocusSkill(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-600"
            >
              {state.skills.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name} (Current: {s.currentLevel}/{s.targetLevel})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="proj-idea"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Optional Topic or Problem Area
            </label>
            <textarea
              id="proj-idea"
              rows={3}
              maxLength={350}
              value={customIdea}
              onChange={(e) => setCustomIdea(e.target.value)}
              placeholder="e.g. Help students manage exam revision or save electricity at school"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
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
            disabled={loadingProject}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {loadingProject
                ? 'Designing Project...'
                : 'Generate Project Blueprint'}
            </span>
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          {state.savedProjects.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
              <FolderGit2 className="w-6 h-6 text-slate-400 mx-auto" />
              <p className="text-sm font-medium text-slate-800">
                No project blueprints yet
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Pick a skill on the left and generate a tailored build plan you can publish on GitHub.
              </p>
            </div>
          ) : (
            state.savedProjects.map((proj) => (
              <article
                key={proj.id}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
              >
                <div>
                  <p className="text-xs text-slate-500">
                    <span>{proj.difficulty}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono tabular-nums">
                      {proj.estimatedWeeks} weeks
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span>{proj.techStack.join(', ')}</span>
                  </p>
                  <h4 className="font-display text-lg font-semibold text-slate-900 mt-1">
                    {proj.title}
                  </h4>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    {proj.problemStatement}
                  </p>
                </div>

                <div className="divide-y divide-slate-100 border-t border-b border-slate-100">
                  {proj.buildSteps.map((step) => (
                    <button
                      key={step.stepNumber}
                      type="button"
                      onClick={() =>
                        onToggleProjectStep(proj.id, step.stepNumber)
                      }
                      className="w-full py-3 flex items-start gap-3 text-left focus-visible:outline-2 focus-visible:outline-blue-700"
                    >
                      {step.done ? (
                        <CheckSquare className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                      )}
                      <div>
                        <p
                          className={`text-sm font-medium ${
                            step.done
                              ? 'line-through text-slate-400'
                              : 'text-slate-900'
                          }`}
                        >
                          Step {step.stepNumber}: {step.title}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Deliverable: {step.deliverable}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-700">
                    GitHub README Starter
                  </p>
                  <pre className="p-3 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg text-slate-700 whitespace-pre-wrap overflow-x-auto">
                    {proj.githubReadmeOutline}
                  </pre>
                  <p className="text-xs text-slate-500">
                    Tip: {proj.learningResourceTip}
                  </p>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
