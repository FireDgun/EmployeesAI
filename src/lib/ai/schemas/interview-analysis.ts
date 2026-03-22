import { z } from "zod/v4";

export const interviewAnalysisSchema = z.object({
  summary: z.string(),
  strengths: z.array(
    z.object({ area: z.string(), evidence: z.string() })
  ),
  weaknesses: z.array(
    z.object({ area: z.string(), evidence: z.string() })
  ),
  risks: z.array(
    z.object({
      risk: z.string(),
      severity: z.enum(["low", "medium", "high", "critical"]),
      evidence: z.string(),
    })
  ),
  scoresByCriteria: z.record(z.string(), z.number().min(0).max(100)),
  overallScore: z.number().min(0).max(100),
  concernsForReferences: z.array(
    z.object({
      concern: z.string(),
      suggestedReferenceQuestion: z.string(),
      priority: z.enum(["high", "medium", "low"]),
    })
  ),
  interviewerMetrics: z.object({
    insightDepth: z.number().min(0).max(100),
    questionQuality: z.number().min(0).max(100),
    coverageScore: z.number().min(0).max(100),
    improvementSuggestions: z.array(z.string()),
  }),
});

export type InterviewAnalysisResult = z.infer<typeof interviewAnalysisSchema>;
