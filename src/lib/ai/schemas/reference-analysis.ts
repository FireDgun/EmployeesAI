import { z } from "zod/v4";

export const referenceAnalysisSchema = z.object({
  summary: z.string(),
  overallCredibility: z.number().min(0).max(100),
  confirmations: z.array(z.string()),
  discrepancies: z.array(z.string()),
  redFlags: z.array(z.string()),
  positiveEndorsements: z.array(z.string()),
  readingBetweenLines: z.string(),
  scoresByCriteria: z.record(z.string(), z.number().min(0).max(100)),
  overallScore: z.number().min(0).max(100),
});

export type ReferenceAnalysisResult = z.infer<typeof referenceAnalysisSchema>;
