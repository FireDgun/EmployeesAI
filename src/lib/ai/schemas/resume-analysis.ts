import { z } from "zod/v4";

export const resumeAnalysisSchema = z.object({
  summary: z.string(),
  experienceYears: z.number(),
  skills: z.array(z.string()),
  education: z.string(),
  gaps: z.array(
    z.object({
      period: z.string(),
      explanation: z.string(),
    })
  ),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  scoresByCriteria: z.record(z.string(), z.number().min(0).max(100)),
  overallScore: z.number().min(0).max(100),
  identifiedGaps: z.array(
    z.object({
      type: z.enum([
        "frequent_moves",
        "unexplained_gap",
        "skill_mismatch",
        "overqualified",
        "inconsistent_progression",
        "missing_experience",
      ]),
      description: z.string(),
      severity: z.enum(["low", "medium", "high"]),
    })
  ),
});

export type ResumeAnalysisResult = z.infer<typeof resumeAnalysisSchema>;
