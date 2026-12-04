import { STUDENT_PRESETS } from '../data/presets';
import type { CareerWorkspaceState } from '../types/career';

const STORAGE_KEY = 'careeros_workspace_v1';

export function loadWorkspaceState(): CareerWorkspaceState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return structuredClone(STUDENT_PRESETS.aarav_class10);
    }
    const parsed = JSON.parse(raw) as Partial<CareerWorkspaceState>;
    if (
      !parsed ||
      typeof parsed.name !== 'string' ||
      !Array.isArray(parsed.phases) ||
      !Array.isArray(parsed.skills) ||
      !Array.isArray(parsed.weeklyTasks)
    ) {
      return structuredClone(STUDENT_PRESETS.aarav_class10);
    }
    return parsed as CareerWorkspaceState;
  } catch {
    return structuredClone(STUDENT_PRESETS.aarav_class10);
  }
}

export function saveWorkspaceState(state: CareerWorkspaceState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function exportCareerPlanJson(state: CareerWorkspaceState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${state.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-careeros-plan.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
