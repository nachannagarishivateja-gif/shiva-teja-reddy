import { useCallback, useEffect, useState } from 'react';
import { AgentDrawer } from './components/AgentDrawer';
import { DiscoverView } from './components/DiscoverView';
import { IdentityView } from './components/IdentityView';
import { OpportunitiesView } from './components/OpportunitiesView';
import { OverviewView } from './components/OverviewView';
import { ProfileSwitchModal } from './components/ProfileSwitchModal';
import { RoadmapView } from './components/RoadmapView';
import { Sidebar } from './components/Sidebar';
import { SkillsProjectsView } from './components/SkillsProjectsView';
import { TopBar } from './components/TopBar';
import { STAGE_METADATA } from './data/presets';
import { sendAgentMessage } from './lib/api';
import {
  exportCareerPlanJson,
  loadWorkspaceState,
  saveWorkspaceState,
} from './lib/storage';
import type {
  AlternativePathway,
  ApplicationStatus,
  CareerPathwayOption,
  CareerWorkspaceState,
  ProjectBlueprint,
  ProposedAgentAction,
  RoadmapPhase,
  SkillItem,
  StudentStage,
  WeeklyTask,
  WorkspaceTab,
} from './types/career';

export default function App() {
  const [state, setState] = useState<CareerWorkspaceState>(() =>
    loadWorkspaceState()
  );
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [switchModalOpen, setSwitchModalOpen] = useState(false);
  const [agentOpen, setAgentOpen] = useState(false);
  const [pendingAgentPrompt, setPendingAgentPrompt] = useState<string | null>(
    null
  );
  const [agentSending, setAgentSending] = useState(false);
  const [agentError, setAgentError] = useState<string | null>(null);

  useEffect(() => {
    saveWorkspaceState(state);
  }, [state]);

  const handleToggleTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      weeklyTasks: prev.weeklyTasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      ),
    }));
  };

  const handleAddTask = (task: WeeklyTask) => {
    setState((prev) => ({
      ...prev,
      weeklyTasks: [task, ...prev.weeklyTasks],
    }));
  };

  const handleDeleteTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      weeklyTasks: prev.weeklyTasks.filter((t) => t.id !== taskId),
    }));
  };

  const handleReplaceWeeklyPlan = (
    theme: string,
    nudge: string,
    tasks: WeeklyTask[]
  ) => {
    setState((prev) => ({
      ...prev,
      weeklyFocusTheme: theme,
      proactiveNudge: nudge,
      weeklyTasks: tasks,
    }));
  };

  const handleSaveDiscovery = (
    summary: string,
    pathways: CareerPathwayOption[],
    stage: StudentStage
  ) => {
    setState((prev) => ({
      ...prev,
      stage,
      discoverySummary: summary,
      discoveredPathways: pathways,
    }));
  };

  const handleAdoptPathway = (pathway: CareerPathwayOption) => {
    setState((prev) => {
      const existingSkillNames = new Set(
        prev.skills.map((s) => s.name.toLowerCase())
      );
      const newSkills: SkillItem[] = pathway.starterSkills
        .filter((name) => !existingSkillNames.has(name.toLowerCase()))
        .map((name, idx) => ({
          id: `sk-adopt-${Date.now()}-${idx}`,
          name,
          category: 'Pathway Foundation',
          currentLevel: 1,
          targetLevel: 4,
          resourceTitle: 'Curated Learning Track',
          resourceUrl: 'https://roadmap.sh/',
        }));

      return {
        ...prev,
        targetGoal: pathway.title,
        streamOrMajor: pathway.recommendedStream,
        skills: [...prev.skills, ...newSkills],
        proactiveNudge: `Goal updated to ${pathway.title}. First action this week: ${pathway.firstStepThisWeek}`,
      };
    });
  };

  const handleToggleMilestone = (phaseId: string, milestoneId: string) => {
    setState((prev) => ({
      ...prev,
      phases: prev.phases.map((p) =>
        p.id === phaseId
          ? {
              ...p,
              milestones: p.milestones.map((m) =>
                m.id === milestoneId ? { ...m, completed: !m.completed } : m
              ),
            }
          : p
      ),
    }));
  };

  const handleReplaceRoadmap = (
    targetRole: string,
    summary: string,
    phases: RoadmapPhase[],
    alternatives: AlternativePathway[]
  ) => {
    setState((prev) => ({
      ...prev,
      targetGoal: targetRole,
      roadmapSummary: summary,
      phases,
      alternativePathways: alternatives,
    }));
  };

  const handleUpdateSkillLevel = (skillId: string, nextLevel: number) => {
    setState((prev) => ({
      ...prev,
      skills: prev.skills.map((s) =>
        s.id === skillId ? { ...s, currentLevel: nextLevel } : s
      ),
    }));
  };

  const handleAddSkill = (skill: SkillItem) => {
    setState((prev) => ({
      ...prev,
      skills: [...prev.skills, skill],
    }));
  };

  const handleSaveProject = (project: ProjectBlueprint) => {
    setState((prev) => ({
      ...prev,
      savedProjects: [project, ...prev.savedProjects],
    }));
  };

  const handleToggleProjectStep = (projectId: string, stepNumber: number) => {
    setState((prev) => ({
      ...prev,
      savedProjects: prev.savedProjects.map((proj) =>
        proj.id === projectId
          ? {
              ...proj,
              buildSteps: proj.buildSteps.map((step) =>
                step.stepNumber === stepNumber
                  ? { ...step, done: !step.done }
                  : step
              ),
            }
          : proj
      ),
    }));
  };

  const handleUpdateOpportunityStatus = (
    opportunityId: string,
    status: ApplicationStatus
  ) => {
    setState((prev) => ({
      ...prev,
      opportunityStatuses: {
        ...prev.opportunityStatuses,
        [opportunityId]: status,
      },
    }));
  };

  const handleCreateCustomProfile = (params: {
    name: string;
    stage: StudentStage;
    streamOrMajor: string;
    hoursPerWeek: number;
  }) => {
    const fresh: CareerWorkspaceState = {
      profileId: `custom_${Date.now()}`,
      name: params.name,
      stage: params.stage,
      streamOrMajor: params.streamOrMajor,
      targetGoal: 'Exploring Target Career',
      hoursPerWeek: params.hoursPerWeek,
      interests: ['Problem Solving'],
      discoverySummary:
        'Complete the short assessment on the left to get personalised stream, degree, and career recommendations.',
      discoveredPathways: [],
      roadmapSummary:
        'Once you pick a target career in Career Discovery, rebuild your 4-phase roadmap here.',
      phases: [],
      alternativePathways: [],
      weeklyFocusTheme: 'Career Discovery & Goal Setting',
      proactiveNudge: `Welcome ${params.name}! Start in Career Discovery to match your interests at the ${STAGE_METADATA[params.stage].label} stage.`,
      weeklyTasks: [
        {
          id: `wt-start-${Date.now()}`,
          title: 'Complete the 4-question Career Discovery assessment',
          category: 'Learn',
          durationHours: 0.5,
          whyItMatters: 'Anchors your roadmap, skills, and weekly action plan.',
          completed: false,
        },
      ],
      skills: [
        {
          id: `sk-start-${Date.now()}`,
          name: 'Problem Framing',
          category: 'Foundation',
          currentLevel: 1,
          targetLevel: 4,
          resourceTitle: 'Roadmaps & Guides',
          resourceUrl: 'https://roadmap.sh/',
        },
      ],
      savedProjects: [],
      opportunityStatuses: {},
      agentMessages: [
        {
          id: `msg-init-${Date.now()}`,
          role: 'assistant',
          content: `Hi ${params.name}! I’m your Personal Career Agent. Tell me which subjects or activities excite you most, or jump straight into Career Discovery to explore paths for ${STAGE_METADATA[params.stage].label}.`,
          timestamp: 'Just now',
        },
      ],
    };
    setState(fresh);
    setActiveTab('discover');
  };

  const handleSendAgentMessage = useCallback(
    async (text: string) => {
      const userMsg = {
        id: `msg-u-${Date.now()}`,
        role: 'user' as const,
        content: text,
        timestamp: 'Just now',
      };

      setState((prev) => ({
        ...prev,
        agentMessages: [...prev.agentMessages, userMsg],
      }));
      setAgentSending(true);
      setAgentError(null);

      try {
        const result = await sendAgentMessage(state, text);
        const botMsg = {
          id: `msg-a-${Date.now()}`,
          role: 'assistant' as const,
          content: result.reply,
          timestamp: 'Just now',
          proposedActions: result.proposedActions ?? [],
        };
        setState((prev) => ({
          ...prev,
          agentMessages: [...prev.agentMessages, botMsg],
        }));
      } catch (err) {
        setAgentError(
          err instanceof Error
            ? err.message
            : 'Unable to reach your Career Agent right now.'
        );
      } finally {
        setAgentSending(false);
      }
    },
    [state]
  );

  const handleApplyAgentAction = (
    messageId: string,
    actionIndex: number,
    action: ProposedAgentAction
  ) => {
    setState((prev) => {
      let nextState = { ...prev };

      if (action.type === 'add_weekly_task') {
        const category = (['Learn', 'Build', 'Opportunity', 'Identity'].includes(
          action.category || ''
        )
          ? action.category
          : 'Learn') as WeeklyTask['category'];
        nextState = {
          ...nextState,
          weeklyTasks: [
            {
              id: `wt-agent-${Date.now()}`,
              title: action.value,
              category,
              durationHours: 2,
              whyItMatters: 'Approved from your Personal Career Agent.',
              completed: false,
            },
            ...nextState.weeklyTasks,
          ],
        };
      } else if (action.type === 'add_skill') {
        const exists = nextState.skills.some(
          (s) => s.name.toLowerCase() === action.value.toLowerCase()
        );
        if (!exists) {
          nextState = {
            ...nextState,
            skills: [
              ...nextState.skills,
              {
                id: `sk-agent-${Date.now()}`,
                name: action.value,
                category: 'Agent Recommended',
                currentLevel: 1,
                targetLevel: 4,
                resourceTitle: 'Curated Learning Track',
                resourceUrl: 'https://roadmap.sh/',
              },
            ],
          };
        }
      } else if (action.type === 'update_goal') {
        nextState = {
          ...nextState,
          targetGoal: action.value,
        };
      }

      nextState.agentMessages = nextState.agentMessages.map((msg) =>
        msg.id === messageId && msg.proposedActions
          ? {
              ...msg,
              proposedActions: msg.proposedActions.map((pa, idx) =>
                idx === actionIndex ? { ...pa, applied: true } : pa
              ),
            }
          : msg
      );

      return nextState;
    });
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        state={state}
        onOpenSwitchModal={() => setSwitchModalOpen(true)}
        onExportPlan={() => exportCareerPlanJson(state)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeTab={activeTab}
          targetGoal={state.targetGoal}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onToggleAgent={() => setAgentOpen((prev) => !prev)}
        />

        <main className="flex-1 p-4 sm:p-8 overflow-y-auto">
          {activeTab === 'overview' && (
            <OverviewView
              state={state}
              onToggleTask={handleToggleTask}
              onAddTask={handleAddTask}
              onDeleteTask={handleDeleteTask}
              onReplaceWeeklyPlan={handleReplaceWeeklyPlan}
              onNavigate={setActiveTab}
              onOpenAgentWithPrompt={(prompt) => {
                setPendingAgentPrompt(prompt);
                setAgentOpen(true);
              }}
            />
          )}

          {activeTab === 'discover' && (
            <DiscoverView
              state={state}
              onSaveDiscovery={handleSaveDiscovery}
              onAdoptPathway={(pathway) => {
                handleAdoptPathway(pathway);
                setActiveTab('roadmap');
              }}
            />
          )}

          {activeTab === 'roadmap' && (
            <RoadmapView
              state={state}
              onToggleMilestone={handleToggleMilestone}
              onReplaceRoadmap={handleReplaceRoadmap}
            />
          )}

          {activeTab === 'skills' && (
            <SkillsProjectsView
              state={state}
              onUpdateSkillLevel={handleUpdateSkillLevel}
              onAddSkill={handleAddSkill}
              onSaveProject={handleSaveProject}
              onToggleProjectStep={handleToggleProjectStep}
            />
          )}

          {activeTab === 'opportunities' && (
            <OpportunitiesView
              state={state}
              onUpdateStatus={handleUpdateOpportunityStatus}
            />
          )}

          {activeTab === 'identity' && <IdentityView state={state} />}
        </main>
      </div>

      <ProfileSwitchModal
        open={switchModalOpen}
        currentProfileId={state.profileId}
        onClose={() => setSwitchModalOpen(false)}
        onSelectPreset={(preset) => {
          setState(preset);
          setActiveTab('overview');
        }}
        onCreateCustom={handleCreateCustomProfile}
      />

      <AgentDrawer
        open={agentOpen}
        state={state}
        pendingPrompt={pendingAgentPrompt}
        sending={agentSending}
        errorMsg={agentError}
        onClose={() => setAgentOpen(false)}
        onSendMessage={handleSendAgentMessage}
        onApplyAction={handleApplyAgentAction}
        onClearPendingPrompt={() => setPendingAgentPrompt(null)}
      />
    </div>
  );
}
