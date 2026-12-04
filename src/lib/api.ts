import type {
  AlternativePathway,
  CareerPathwayOption,
  CareerWorkspaceState,
  ProjectBlueprint,
  ProposedAgentAction,
  RoadmapPhase,
  StudentStage,
  WeeklyTask,
} from '../types/career';

function buildStudentPayload(state: CareerWorkspaceState) {
  const completedMilestones = state.phases.flatMap((phase) =>
    phase.milestones.filter((m) => m.completed).map((m) => m.title)
  );
  const trackedOpportunities = Object.entries(state.opportunityStatuses)
    .filter(([, status]) => status !== 'Exploring')
    .map(([id, status]) => `${id} (${status})`);

  return {
    name: state.name,
    stage: state.stage,
    streamOrMajor: state.streamOrMajor,
    targetGoal: state.targetGoal,
    interests: state.interests,
    skills: state.skills.map((s) => ({
      name: s.name,
      currentLevel: s.currentLevel,
      targetLevel: s.targetLevel,
    })),
    completedMilestones: completedMilestones.slice(0, 30),
    trackedOpportunities: trackedOpportunities.slice(0, 20),
  };
}

async function postJson<T>(endpoint: string, body: unknown): Promise<T> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = (await response.json().catch(() => ({}))) as {
    error?: string;
  } & T;

  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }

  return data;
}

export async function runCareerDiscovery(params: {
  stage: StudentStage;
  enjoyedSubjects: string[];
  workStyle: string;
  curiosityPrompt: string;
  constraints?: string;
}): Promise<{ summaryInsight: string; pathways: CareerPathwayOption[] }> {
  return postJson('/api/ai/discover', params);
}

export async function generateCareerRoadmap(
  state: CareerWorkspaceState,
  targetRole: string,
  focusHorizon: '6_months' | '2_years' | 'full_degree' = 'full_degree'
): Promise<{
  roadmapSummary: string;
  phases: Array<
    Omit<RoadmapPhase, 'milestones'> & {
      milestones: Array<{
        id: string;
        title: string;
        detail: string;
        estimatedHours: number;
      }>;
    }
  >;
  alternativePathways: AlternativePathway[];
}> {
  return postJson('/api/ai/roadmap', {
    student: buildStudentPayload(state),
    targetRole,
    focusHorizon,
  });
}

export async function generateWeeklyActionPlan(
  state: CareerWorkspaceState,
  upcomingDeadlines: string[]
): Promise<{
  weeklyFocusTheme: string;
  proactiveNudge: string;
  tasks: Array<Omit<WeeklyTask, 'completed'>>;
}> {
  return postJson('/api/ai/weekly-plan', {
    student: buildStudentPayload(state),
    hoursPerWeek: state.hoursPerWeek,
    upcomingDeadlines,
  });
}

export async function generateProjectBlueprint(
  state: CareerWorkspaceState,
  focusSkill: string,
  customIdea?: string
): Promise<Omit<ProjectBlueprint, 'id'>> {
  return postJson('/api/ai/project-blueprint', {
    student: buildStudentPayload(state),
    focusSkill,
    customIdea: customIdea || '',
  });
}

export async function optimizeResumeBullets(
  state: CareerWorkspaceState,
  rawExperience: string,
  targetOpportunity?: string
): Promise<{
  resumeBullets: string[];
  linkedinPostDraft: string;
  improvementTip: string;
}> {
  return postJson('/api/ai/identity-coach', {
    mode: 'resume_bullets',
    student: buildStudentPayload(state),
    rawExperience,
    targetOpportunity: targetOpportunity || state.targetGoal,
  });
}

export async function requestInterviewQuestion(
  state: CareerWorkspaceState,
  topic: string
): Promise<{
  question: string;
  whatInterviewerLooksFor: string;
  suggestedFramework: string;
}> {
  return postJson('/api/ai/identity-coach', {
    mode: 'interview_question',
    student: buildStudentPayload(state),
    topic,
  });
}

export async function evaluateInterviewAnswer(
  state: CareerWorkspaceState,
  question: string,
  answer: string
): Promise<{
  strengths: string[];
  gapsToAddress: string[];
  polishedSampleAnswer: string;
  nextPracticePrompt: string;
}> {
  return postJson('/api/ai/identity-coach', {
    mode: 'interview_feedback',
    student: buildStudentPayload(state),
    question,
    answer,
  });
}

export async function sendAgentMessage(
  state: CareerWorkspaceState,
  userMessage: string
): Promise<{
  reply: string;
  proposedActions: ProposedAgentAction[];
}> {
  const history = state.agentMessages.slice(-8).map((m) => ({
    role: m.role,
    content: m.content,
  }));

  return postJson('/api/ai/agent-chat', {
    student: buildStudentPayload(state),
    userMessage,
    history,
  });
}
