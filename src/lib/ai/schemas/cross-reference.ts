import { z } from "zod/v4";

export const crossReferenceSchema = z.object({
  consistencyScore: z.number().min(0).max(100),
  factualDiscrepancies: z.array(
    z.object({
      field: z.string(),
      candidateClaim: z.string(),
      referenceEvidence: z.string(),
      source: z.string(),
      severity: z.enum(["minor", "major", "critical"]),
    })
  ),
  behavioralContradictions: z.array(
    z.object({
      candidateTrait: z.string(),
      referenceObservation: z.string(),
      impactOnCriteria: z.string(),
      severity: z.enum(["low", "medium", "high", "critical"]),
    })
  ),
  confirmedStrengths: z.array(
    z.object({
      trait: z.string(),
      candidateEvidence: z.string(),
      referenceEvidence: z.string(),
    })
  ),
  riskSummary: z.object({
    overallRisk: z.enum(["low", "moderate", "high", "very_high"]),
    riskFactors: z.array(z.string()),
    mitigatingFactors: z.array(z.string()),
  }),
  adjustedScores: z.record(
    z.string(),
    z.object({
      previous: z.number(),
      adjusted: z.number(),
      reason: z.string(),
    })
  ),
  summary: z.string(),
});

export type CrossReferenceResult = z.infer<typeof crossReferenceSchema>;
