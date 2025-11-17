import { z } from 'zod';

export const WorkExperienceSchema = z.object({
  company: z.string().min(1),
  position: z.string().min(1),
  startDate: z.string().refine((s) => !isNaN(Date.parse(s)), { message: 'Invalid startDate' }),
  endDate: z.string().optional(),
});

export const KnowledgeSchema = z.object({
  school: z.string().min(1),
  degree: z.string().min(1),
  startDate: z.string().refine((s) => !isNaN(Date.parse(s)), { message: 'Invalid startDate' }),
  endDate: z.string().optional(),
});

export const SkillSchema = z.object({
  skill: z.string().min(1),
  level: z.number().min(1).max(5).optional(),
});

export const AchievementSchema = z.object({
  company: z.string().min(1),
  date: z.string().refine((s) => !isNaN(Date.parse(s)), { message: 'Invalid date' }),
  achievement: z.string().min(1),
});

export const CandidateCreateSchema = z.object({
  name: z.string().min(1),
  surname: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  statusId: z.string().or(z.number()).optional(),
  stateId: z.string().or(z.number()).optional(),
  source: z.string().optional(),
  cvFilePath: z.string().optional(),
  // Accept either a JSON string (from multipart/form-data) or an array of objects (application/json)
  workExperiences: z.union([z.string(), z.array(WorkExperienceSchema)]).optional(),
  knowledges: z.union([z.string(), z.array(KnowledgeSchema)]).optional(),
  skills: z.union([z.string(), z.array(SkillSchema)]).optional(),
  achievements: z.union([z.string(), z.array(AchievementSchema)]).optional(),
});

export type CandidateCreateInput = z.infer<typeof CandidateCreateSchema>;

export const CandidateUpdateSchema = CandidateCreateSchema.partial();

export default CandidateCreateSchema;
