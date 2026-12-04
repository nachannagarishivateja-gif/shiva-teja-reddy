export type StudentStage =
  | 'class_10'
  | 'intermediate'
  | 'undergrad_early'
  | 'undergrad_final';

export type WorkspaceTab =
  | 'overview'
  | 'discover'
  | 'roadmap'
  | 'skills'
  | 'opportunities'
  | 'identity';

export type OpportunityCategory =
  | 'Hackathon'
  | 'Scholarship'
  | 'Internship'
  | 'Competition';

export type ApplicationStatus =
  | 'Exploring'
  | 'Preparing'
  | 'Applied'
  | 'Shortlisted';

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  currentLevel: number; // 0 to 5
  targetLevel: number; // 1 to 5
  resourceTitle: string;
  resourceUrl: string;
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  detail: string;
  estimatedHours: number;
  completed: boolean;
}

export interface RoadmapPhase {
  id: string;
  phaseNumber: number;
  title: string;
  timeframe: string;
  objective: string;
  qualificationOrCert: string;
  milestones: RoadmapMilestone[];
}

export interface AlternativePathway {
  title: string;
  whenToConsider: string;
  bridgeStep: string;
}

export interface WeeklyTask {
  id: string;
  title: string;
  category: 'Learn' | 'Build' | 'Opportunity' | 'Identity';
  durationHours: number;
  whyItMatters: string;
  completed: boolean;
}

export interface CareerPathwayOption {
  id: string;
  title: string;
  recommendedStream: string;
  fitRationale: string;
  fiveYearHorizon: string;
  starterSkills: string[];
  firstStepThisWeek: string;
}

export interface ProjectStep {
  stepNumber: number;
  title: string;
  deliverable: string;
  done?: boolean;
}

export interface ProjectBlueprint {
  id: string;
  title: string;
  problemStatement: string;
  difficulty: string;
  estimatedWeeks: number;
  techStack: string[];
  buildSteps: ProjectStep[];
  githubReadmeOutline: string;
  learningResourceTip: string;
}

export interface OpportunityItem {
  id: string;
  title: string;
  organizer: string;
  category: OpportunityCategory;
  eligibleStages: StudentStage[];
  deadline: string;
  stipendOrPrize: string;
  requiredSkills: string[];
  officialUrl: string;
  summary: string;
}

export interface ProposedAgentAction {
  type: 'add_weekly_task' | 'add_skill' | 'update_goal';
  label: string;
  value: string;
  category?: string;
  applied?: boolean;
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  proposedActions?: ProposedAgentAction[];
}

export interface CareerWorkspaceState {
  profileId: string;
  name: string;
  stage: StudentStage;
  streamOrMajor: string;
  targetGoal: string;
  hoursPerWeek: number;
  interests: string[];
  discoverySummary: string;
  discoveredPathways: CareerPathwayOption[];
  roadmapSummary: string;
  phases: RoadmapPhase[];
  alternativePathways: AlternativePathway[];
  weeklyFocusTheme: string;
  proactiveNudge: string;
  weeklyTasks: WeeklyTask[];
  skills: SkillItem[];
  savedProjects: ProjectBlueprint[];
  opportunityStatuses: Record<string, ApplicationStatus>;
  agentMessages: AgentMessage[];
}
