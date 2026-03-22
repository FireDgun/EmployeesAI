import { z } from "zod/v4";

export const jobCriterionSchema = z.object({
  name: z.string().min(1),
  label: z.string().min(1),
  description: z.string().optional(),
  weight: z.number().min(0).max(1),
  category: z.enum(["technical", "behavioral", "cultural", "experience"]),
});

export const jobProfileSchema = z.object({
  title: z.string().min(1, "שם המשרה נדרש"),
  department: z.string().optional(),
  location: z.string().optional(),
  employmentType: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP"]).optional(),
  description: z.string().min(10, "תיאור המשרה חייב להכיל לפחות 10 תווים"),
  requirements: z.string().optional(),
  responsibilities: z.string().optional(),
  salaryRange: z
    .object({
      min: z.number().min(0).optional(),
      max: z.number().min(0).optional(),
      currency: z.string().optional(),
    })
    .optional(),
  criteria: z.array(jobCriterionSchema).min(1, "יש להוסיף לפחות קריטריון אחד"),
});

export type JobProfileInput = z.infer<typeof jobProfileSchema>;
