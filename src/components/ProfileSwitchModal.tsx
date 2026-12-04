import { useState } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { STAGE_METADATA, STUDENT_PRESETS } from '../data/presets';
import type { CareerWorkspaceState, StudentStage } from '../types/career';

interface ProfileSwitchModalProps {
  open: boolean;
  currentProfileId: string;
  onClose: () => void;
  onSelectPreset: (preset: CareerWorkspaceState) => void;
  onCreateCustom: (params: {
    name: string;
    stage: StudentStage;
    streamOrMajor: string;
    hoursPerWeek: number;
  }) => void;
}

export function ProfileSwitchModal({
  open,
  currentProfileId,
  onClose,
  onSelectPreset,
  onCreateCustom,
}: ProfileSwitchModalProps) {
  const [name, setName] = useState('');
  const [stage, setStage] = useState<StudentStage>('class_10');
  const [streamOrMajor, setStreamOrMajor] = useState('');
  const [hoursPerWeek, setHoursPerWeek] = useState(10);

  if (!open) return null;

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreateCustom({
      name: name.trim(),
      stage,
      streamOrMajor: streamOrMajor.trim() || STAGE_METADATA[stage].label,
      hoursPerWeek,
    });
    setName('');
    setStreamOrMajor('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="switch-journey-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2
              id="switch-journey-title"
              className="font-display text-lg font-semibold text-slate-900"
            >
              Student Journeys & Custom Profile
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Load a live student demonstration or start your own personalised CareerOS workspace.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 text-slate-400 hover:text-slate-900 rounded-lg focus-visible:outline-2 focus-visible:outline-blue-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-8">
          <div>
            <h3 className="text-xs font-semibold text-slate-500 tracking-wide mb-3">
              Live Student Journey Demonstrations
            </h3>
            <div className="space-y-3">
              {Object.values(STUDENT_PRESETS).map((preset) => {
                const isSelected = currentProfileId === preset.profileId;
                return (
                  <button
                    key={preset.profileId}
                    type="button"
                    onClick={() => {
                      onSelectPreset(structuredClone(preset));
                      onClose();
                    }}
                    className={`w-full text-left p-4 rounded-lg border transition-colors flex items-center justify-between gap-4 focus-visible:outline-2 focus-visible:outline-blue-700 ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/50'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-display font-semibold text-sm text-slate-900">
                          {preset.name}
                        </span>
                        <span className="text-xs text-slate-400" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-xs font-medium text-blue-700">
                          {STAGE_METADATA[preset.stage].label}
                        </span>
                        {isSelected && (
                          <>
                            <span className="text-xs text-slate-400" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-xs font-medium text-emerald-700">
                              Active
                            </span>
                          </>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-1 truncate">
                        {preset.streamOrMajor} — Goal: {preset.targetGoal}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-200 pt-6">
            <h3 className="text-xs font-semibold text-slate-500 tracking-wide mb-3">
              Or Create Your Own Student Profile
            </h3>
            <form onSubmit={handleCustomSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="custom-name"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Your Name
                  </label>
                  <input
                    id="custom-name"
                    type="text"
                    required
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Kavya Reddy"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="custom-stage"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Current Academic Stage
                  </label>
                  <select
                    id="custom-stage"
                    value={stage}
                    onChange={(e) => setStage(e.target.value as StudentStage)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                  >
                    {Object.entries(STAGE_METADATA).map(([key, meta]) => (
                      <option key={key} value={key}>
                        {meta.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="custom-stream"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Current Class / Stream / Major
                  </label>
                  <input
                    id="custom-stream"
                    type="text"
                    maxLength={120}
                    value={streamOrMajor}
                    onChange={(e) => setStreamOrMajor(e.target.value)}
                    placeholder="e.g. Just passed Class 10 / 1st Year ECE"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="custom-hours"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Weekly Career Study Hours ({hoursPerWeek} hrs)
                  </label>
                  <input
                    id="custom-hours"
                    type="range"
                    min={2}
                    max={30}
                    value={hoursPerWeek}
                    onChange={(e) => setHoursPerWeek(Number(e.target.value))}
                    className="w-full accent-blue-700 mt-2"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Start Fresh CareerOS Workspace
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
