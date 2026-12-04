import { z } from 'zod';

const ShortText = z.string().trim().min(1).max(160);
const MediumText = z.string().trim().min(1).max(600);
const LongText = z.string().trim().min(1).max(2500);

export const StageSchema = z.enum([
  'class_10',
  'intermediate',
  'undergrad_early',
  'undergrad_final',
]);

export const StudentContextSchema = z.object({
  name: ShortText,
  stage: StageSchema,
  streamOrMajor: z.string().trim().max(160),
  targetGoal: z.string().trim().max(200),
  interests: z.array(ShortText).max(12),
  skills: z
    .array(
      z.object({
        name: ShortText,
        currentLevel: z.number().int().min(0).max(5),
        targetLevel: z.number().int().min(1).max(5),
      })
    )
    .max(25),
  completedMilestones: z.array(ShortText).max(30),
  trackedOpportunities: z.array(ShortText).max(20),
});

export const DiscoverRequestSchema = z.object({
  stage: StageSchema,
  enjoyedSubjects: z.array(ShortText).min(1).max(8),
  workStyle: ShortText,
  curiosityPrompt: MediumText,
  constraints: z.string().trim().max(400).optional().default(''),
});

export const RoadmapRequestSchema = z.object({
  student: StudentContextSchema,
  targetRole: ShortText,
  focusHorizon: z.enum(['6_months', '2_years', 'full_degree']).default('full_degree'),
});

export const WeeklyPlanRequestSchema = z.object({
  student: StudentContextSchema,
  hoursPerWeek: z.number().int().min(2).max(45).default(10),
  upcomingDeadlines: z.array(ShortText).max(8).default([]),
});

export const ProjectBlueprintRequestSchema = z.object({
  student: StudentContextSchema,
  focusSkill: ShortText,
  customIdea: z.string().trim().max(400).optional().default(''),
});

export const IdentityCoachRequestSchema = z.discriminatedUnion('mode', [
  z.object({
    mode: z.literal('resume_bullets'),
    student: StudentContextSchema,
    rawExperience: LongText,
    targetOpportunity: z.string().trim().max(200).optional().default(''),
  }),
  z.object({
    mode: z.literal('interview_question'),
    student: StudentContextSchema,
    topic: ShortText,
  }),
  z.object({
    mode: z.literal('interview_feedback'),
    student: StudentContextSchema,
    question: MediumText,
    answer: LongText,
  }),
]);

export const AgentChatRequestSchema = z.object({
  student: StudentContextSchema,
  userMessage: LongText,
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: LongText,
      })
    )
    .max(12)
    .default([]),
});
