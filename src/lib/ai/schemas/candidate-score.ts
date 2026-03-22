import { z } from "zod/v4";

export const candidateScoreSchema = z.object({
  scores: z.array(
    z.object({
      criterionId: z.string(),
      criterionName: z.string(),
      resumeScore: z.number().min(0).max(100).optional(),
      interviewScore: z.number().min(0).max(100).optional(),
      referenceScore: z.number().min(0).max(100).optional(),
      compositeScore: z.number().min(0).max(100),
      confidence: z.number().min(0).max(1),
      explanation: z.string(),
    })
  ),
  overallScore: z.number().min(0).max(100),
  matchPercentage: z.number().min(0).max(100),
  recommendation: z.enum(["HIRE", "BORDERLINE", "DONT_HIRE"]),
  culturalMismatchAlerts: z.array(
    z.object({
      trait: z.string(),
      employerExpectation: z.number(),
      candidateScore: z.number(),
      gap: z.number(),
      alertMessage: z.string(),
      impactOnOverallScore: z.number(),
    })
  ),
  summary: z.string(),
});

export type CandidateScoreResult = z.infer<typeof candidateScoreSchema>;
