import express from 'express';
import type { Request, Response } from 'express';
import {
  AgentChatRequestSchema,
  DiscoverRequestSchema,
  IdentityCoachRequestSchema,
  ProjectBlueprintRequestSchema,
  RoadmapRequestSchema,
  WeeklyPlanRequestSchema,
} from './schemas.ts';
import { classifyGeminiError, generateStructuredJson, Type } from './gemini.ts';
import { aiRateLimiter, sanitizeText } from './security.ts';

export const aiRouter = express.Router();

aiRouter.use(aiRateLimiter);

const STAGE_LABELS: Record<string, string> = {
  class_10: 'Just completed Class 10 (choosing Class 11-12 stream & foundational path)',
  intermediate: 'Intermediate / Class 11-12 student (choosing college degree, exams & early skills)',
  undergrad_early: 'Early College Undergraduate (1st/2nd year building core skills & projects)',
  undergrad_final: 'Pre-final / Final Year Undergraduate (targeting internships, placements & roles)',
};

function formatStudentSummary(student: {
  name: string;
  stage: string;
  streamOrMajor: string;
  targetGoal: string;
  interests: string[];
  skills: Array<{ name: string; currentLevel: number; targetLevel: number }>;
  completedMilestones: string[];
  trackedOpportunities: string[];
}): string {
  const stageDesc = STAGE_LABELS[student.stage] ?? student.stage;
  const skillLines =
    student.skills.length > 0
      ? student.skills
          .map((s) => `${s.name} (Level ${s.currentLevel}/${s.targetLevel})`)
          .join(', ')
      : 'No skills logged yet';

  return [
    `Student Name: ${sanitizeText(student.name)}`,
    `Academic Stage: ${stageDesc}`,
    `Current Stream/Major: ${sanitizeText(student.streamOrMajor || 'Undecided')}`,
    `Target Career Goal: ${sanitizeText(student.targetGoal || 'Exploring options')}`,
    `Interests: ${student.interests.map(sanitizeText).join(', ') || 'Exploring'}`,
    `Skill Matrix: ${skillLines}`,
    `Completed Milestones: ${student.completedMilestones.map(sanitizeText).join('; ') || 'None yet'}`,
    `Tracked Opportunities: ${student.trackedOpportunities.map(sanitizeText).join('; ') || 'None yet'}`,
  ].join('\n');
}

// 1. Block 1: Discover your career & stream
aiRouter.post('/discover', async (req: Request, res: Response) => {
  const parsed = DiscoverRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid discovery inputs.', details: parsed.error.flatten() });
    return;
  }

  const { stage, enjoyedSubjects, workStyle, curiosityPrompt, constraints } = parsed.data;

  const systemInstruction = `You are CareerOS Discovery Advisor, an empathetic, deeply practical mentor for students in India and globally.
Recommend 3 distinct, realistic career pathways tailored specifically to the student's academic stage (${STAGE_LABELS[stage]}).
If the student just completed Class 10, explicitly recommend the right Class 11-12 stream (e.g., MPC, BiPC, Commerce with Applied Math, Design/Humanities, or Polytechnic Diploma) and entrance/degree routes.
Keep advice concrete, non-generic, encouraging, and grounded in real skills and milestones.`;

  const prompt = `Student Stage: ${STAGE_LABELS[stage]}
Subjects Enjoyed: ${enjoyedSubjects.map(sanitizeText).join(', ')}
Preferred Problem-Solving Style: ${sanitizeText(workStyle)}
What excites or puzzles them: ${sanitizeText(curiosityPrompt)}
Constraints or preferences: ${sanitizeText(constraints || 'None stated')}

Return 3 personalised career pathway recommendations.`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      summaryInsight: {
        type: Type.STRING,
        description: 'A 2-sentence personalised reflection on the student strengths and curiosity.',
      },
      pathways: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING, description: 'Clear career title, e.g. Robotics & Autonomous Systems Engineer' },
            recommendedStream: { type: Type.STRING, description: 'Exact next academic stream or degree track' },
            fitRationale: { type: Type.STRING, description: 'Why this matches their subjects and work style' },
            fiveYearHorizon: { type: Type.STRING, description: 'Concrete picture of what they will do 5 years from now' },
            starterSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            firstStepThisWeek: { type: Type.STRING },
          },
          required: [
            'id',
            'title',
            'recommendedStream',
            'fitRationale',
            'fiveYearHorizon',
            'starterSkills',
            'firstStepThisWeek',
          ],
        },
      },
    },
    required: ['summaryInsight', 'pathways'],
  };

  try {
    const result = await generateStructuredJson(systemInstruction, prompt, schema);
    res.json(result);
  } catch (err) {
    const { status, message } = classifyGeminiError(err);
    res.status(status).json({ error: message });
  }
});

// 2. Block 2: Build career roadmap
aiRouter.post('/roadmap', async (req: Request, res: Response) => {
  const parsed = RoadmapRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid roadmap request.', details: parsed.error.flatten() });
    return;
  }

  const { student, targetRole, focusHorizon } = parsed.data;

  const systemInstruction = `You are CareerOS Roadmap Architect.
Design a clear, step-by-step 4-phase career roadmap bridging the student's current stage to their target goal.
Each phase must contain 3 concrete, actionable milestones (not vague advice), realistic timeframes, and recommended certifications or qualifications.
Also include 2 realistic alternative pathways in case their interests evolve or entrance exams vary.`;

  const prompt = `${formatStudentSummary(student)}
Requested Target Career: ${sanitizeText(targetRole)}
Planning Horizon: ${focusHorizon}

Generate a 4-phase personalised roadmap and 2 alternative pathways.`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      roadmapSummary: { type: Type.STRING },
      phases: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            phaseNumber: { type: Type.INTEGER },
            title: { type: Type.STRING },
            timeframe: { type: Type.STRING, description: 'e.g. Months 1-3 or Class 11' },
            objective: { type: Type.STRING },
            qualificationOrCert: { type: Type.STRING },
            milestones: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  detail: { type: Type.STRING },
                  estimatedHours: { type: Type.INTEGER },
                },
                required: ['id', 'title', 'detail', 'estimatedHours'],
              },
            },
          },
          required: ['id', 'phaseNumber', 'title', 'timeframe', 'objective', 'qualificationOrCert', 'milestones'],
        },
      },
      alternativePathways: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            whenToConsider: { type: Type.STRING },
            bridgeStep: { type: Type.STRING },
          },
          required: ['title', 'whenToConsider', 'bridgeStep'],
        },
      },
    },
    required: ['roadmapSummary', 'phases', 'alternativePathways'],
  };

  try {
    const result = await generateStructuredJson(systemInstruction, prompt, schema);
    res.json(result);
  } catch (err) {
    const { status, message } = classifyGeminiError(err);
    res.status(status).json({ error: message });
  }
});

// 3. Block 8: Personalised Weekly Career Action Plan
aiRouter.post('/weekly-plan', async (req: Request, res: Response) => {
  const parsed = WeeklyPlanRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid weekly plan request.', details: parsed.error.flatten() });
    return;
  }

  const { student, hoursPerWeek, upcomingDeadlines } = parsed.data;

  const systemInstruction = `You are CareerOS Personal AI Career Agent.
Generate a focused, realistic 5-task weekly action plan fitting within the student's available study hours (${hoursPerWeek} hrs/week).
Balance learning/skill-gaps, hands-on building/projects, and opportunity/career readiness so nothing feels overwhelming.`;

  const prompt = `${formatStudentSummary(student)}
Weekly Study Budget: ${hoursPerWeek} hours
Upcoming Deadlines: ${upcomingDeadlines.map(sanitizeText).join(', ') || 'None immediate'}

Create this week's personalised action plan and a single proactive recommendation.`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      weeklyFocusTheme: { type: Type.STRING },
      proactiveNudge: { type: Type.STRING, description: 'One concise proactive insight connecting their current gaps to upcoming opportunities.' },
      tasks: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            category: { type: Type.STRING, description: 'One of: Learn, Build, Opportunity, Identity' },
            durationHours: { type: Type.NUMBER },
            whyItMatters: { type: Type.STRING },
          },
          required: ['id', 'title', 'category', 'durationHours', 'whyItMatters'],
        },
      },
    },
    required: ['weeklyFocusTheme', 'proactiveNudge', 'tasks'],
  };

  try {
    const result = await generateStructuredJson(systemInstruction, prompt, schema);
    res.json(result);
  } catch (err) {
    const { status, message } = classifyGeminiError(err);
    res.status(status).json({ error: message });
  }
});

// 4. Blocks 3 & 4: AI Project Blueprint & Skill Builder
aiRouter.post('/project-blueprint', async (req: Request, res: Response) => {
  const parsed = ProjectBlueprintRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid project blueprint request.', details: parsed.error.flatten() });
    return;
  }

  const { student, focusSkill, customIdea } = parsed.data;

  const systemInstruction = `You are CareerOS Technical Project Mentor.
Design a practical, portfolio-worthy project tailored to the student's exact academic level and target career.
For Class 10 / Intermediate students, keep the setup approachable and rewarding. For college students, emphasize clean architecture, real-world utility, and GitHub showcase value.`;

  const prompt = `${formatStudentSummary(student)}
Target Skill to Master: ${sanitizeText(focusSkill)}
Student's Custom Idea (optional): ${sanitizeText(customIdea || 'Suggest the highest-impact project for their stage')}

Generate a complete project blueprint.`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      problemStatement: { type: Type.STRING },
      difficulty: { type: Type.STRING },
      estimatedWeeks: { type: Type.INTEGER },
      techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
      buildSteps: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            stepNumber: { type: Type.INTEGER },
            title: { type: Type.STRING },
            deliverable: { type: Type.STRING },
          },
          required: ['stepNumber', 'title', 'deliverable'],
        },
      },
      githubReadmeOutline: { type: Type.STRING },
      learningResourceTip: { type: Type.STRING },
    },
    required: [
      'title',
      'problemStatement',
      'difficulty',
      'estimatedWeeks',
      'techStack',
      'buildSteps',
      'githubReadmeOutline',
      'learningResourceTip',
    ],
  };

  try {
    const result = await generateStructuredJson(systemInstruction, prompt, schema);
    res.json(result);
  } catch (err) {
    const { status, message } = classifyGeminiError(err);
    res.status(status).json({ error: message });
  }
});

// 5. Block 6: Professional Identity & Interview Coach
aiRouter.post('/identity-coach', async (req: Request, res: Response) => {
  const parsed = IdentityCoachRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid identity coach request.', details: parsed.error.flatten() });
    return;
  }

  const payload = parsed.data;

  try {
    if (payload.mode === 'resume_bullets') {
      const systemInstruction = `You are CareerOS Resume & Portfolio Editor.
Rewrite the student's raw project, club, or academic experience into crisp, impact-driven resume bullets and a short LinkedIn spotlight paragraph. Never invent fake metrics—if metrics are missing, show placeholders like [X%] so the student fills in real numbers.`;

      const prompt = `${formatStudentSummary(payload.student)}
Target Opportunity/Role: ${sanitizeText(payload.targetOpportunity || payload.student.targetGoal)}
Raw Description: ${sanitizeText(payload.rawExperience)}`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          resumeBullets: { type: Type.ARRAY, items: { type: Type.STRING } },
          linkedinPostDraft: { type: Type.STRING },
          improvementTip: { type: Type.STRING },
        },
        required: ['resumeBullets', 'linkedinPostDraft', 'improvementTip'],
      };

      const result = await generateStructuredJson(systemInstruction, prompt, schema);
      res.json(result);
      return;
    }

    if (payload.mode === 'interview_question') {
      const systemInstruction = `You are CareerOS Interview Coach.
Ask one thoughtful, stage-appropriate interview or admission/scholarship question tailored to the student's background and chosen topic.`;

      const prompt = `${formatStudentSummary(payload.student)}
Interview Topic: ${sanitizeText(payload.topic)}`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          whatInterviewerLooksFor: { type: Type.STRING },
          suggestedFramework: { type: Type.STRING },
        },
        required: ['question', 'whatInterviewerLooksFor', 'suggestedFramework'],
      };

      const result = await generateStructuredJson(systemInstruction, prompt, schema);
      res.json(result);
      return;
    }

    // interview_feedback
    const systemInstruction = `You are CareerOS Interview Coach.
Give honest, encouraging, structured feedback on the student's answer. Highlight what worked, what was missing, and provide a sharper model phrasing.`;

    const prompt = `${formatStudentSummary(payload.student)}
Question Asked: ${sanitizeText(payload.question)}
Student's Answer: ${sanitizeText(payload.answer)}`;

    const schema = {
      type: Type.OBJECT,
      properties: {
        strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
        gapsToAddress: { type: Type.ARRAY, items: { type: Type.STRING } },
        polishedSampleAnswer: { type: Type.STRING },
        nextPracticePrompt: { type: Type.STRING },
      },
      required: ['strengths', 'gapsToAddress', 'polishedSampleAnswer', 'nextPracticePrompt'],
    };

    const result = await generateStructuredJson(systemInstruction, prompt, schema);
    res.json(result);
  } catch (err) {
    const { status, message } = classifyGeminiError(err);
    res.status(status).json({ error: message });
  }
});

// 6. Block 8: Context-Aware Personal AI Career Agent
aiRouter.post('/agent-chat', async (req: Request, res: Response) => {
  const parsed = AgentChatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid chat message.', details: parsed.error.flatten() });
    return;
  }

  const { student, userMessage, history } = parsed.data;

  const systemInstruction = `You are CareerOS Personal AI Career Agent — an intelligent, deeply attentive companion guiding this specific student step by step.
You have complete visibility into their current academic stage, target goal, skills, completed milestones, and tracked opportunities.
Always:
1. Give concise, tailored, step-by-step guidance (no generic fluff).
2. Connect what they ask to their actual stage and next milestone.
3. Optionally propose up to 2 concrete workspace actions the student can approve with one click (such as adding a task to their Weekly Plan, adding a skill to their Skill Matrix, or updating their Target Goal) so the student stays in full control.`;

  const historyText =
    history.length > 0
      ? history
          .map((m) => `${m.role === 'user' ? 'Student' : 'Career Agent'}: ${sanitizeText(m.content)}`)
          .join('\n')
      : 'No prior messages in this session.';

  const prompt = `CURRENT STUDENT CONTEXT:
${formatStudentSummary(student)}

RECENT CONVERSATION:
${historyText}

NEW STUDENT MESSAGE:
${sanitizeText(userMessage)}`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      reply: { type: Type.STRING, description: 'Clear, grounded response formatted in short readable paragraphs.' },
      proposedActions: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            type: { type: Type.STRING, description: 'One of: add_weekly_task, add_skill, update_goal' },
            label: { type: Type.STRING, description: 'Short button label, e.g. Add Python task to this week' },
            value: { type: Type.STRING, description: 'Task title, skill name, or new target goal' },
            category: { type: Type.STRING, description: 'Optional category: Learn, Build, Opportunity, Identity' },
          },
          required: ['type', 'label', 'value'],
        },
      },
    },
    required: ['reply', 'proposedActions'],
  };

  try {
    const result = await generateStructuredJson(systemInstruction, prompt, schema);
    res.json(result);
  } catch (err) {
    const { status, message } = classifyGeminiError(err);
    res.status(status).json({ error: message });
  }
});
