import { z } from "zod/v4";

export const employerDNASchema = z.object({
  managementStyle: z.enum([
    "hands_on", "delegative", "collaborative", "directive", "coaching",
  ]),
  communicationStyle: z.enum(["direct", "diplomatic", "structured", "informal"]),
  culturePriorities: z.record(z.string(), z.number().min(0).max(1)),
  idealEmployeeTraits: z.array(
    z.object({
      trait: z.string(),
      importance: z.number().min(0).max(1),
      explanation: z.string(),
    })
  ),
  redFlagTraits: z.array(
    z.object({
      trait: z.string(),
      severity: z.number().min(0).max(1),
      explanation: z.string(),
    })
  ),
  workPatterns: z.object({
    overtimeExpectation: z.enum(["never", "rare", "occasional", "frequent"]),
    flexibilityLevel: z.enum(["rigid", "moderate", "flexible", "fully_remote"]),
    pressureTolerance: z.enum(["low", "medium", "high"]),
    autonomyLevel: z.enum(["supervised", "guided", "autonomous", "entrepreneurial"]),
  }),
  valuesProfile: z.record(z.string(), z.number().min(0).max(1)),
  dealBreakers: z.array(
    z.object({
      trait: z.string(),
      minimumScore: z.number().min(0).max(1),
      alertMessage: z.string(),
    })
  ),
  summary: z.string(),
});

export type EmployerDNAResult = z.infer<typeof employerDNASchema>;
