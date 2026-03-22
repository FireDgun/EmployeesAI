import { z } from "zod/v4";

export const onboardingPlanSchema = z.object({
  weaknessAreas: z.array(
    z.object({
      area: z.string(),
      source: z.string(),
      recommendations: z.array(z.string()),
    })
  ),

  managerCoaching: z.object({
    candidatePersonalityProfile: z.string(),
    howToStart: z.string(),
    warnings: z.array(z.string()),
    managementTips: z.array(z.string()),
    softSkillsMitigation: z.array(
      z.object({
        weakness: z.string(),
        source: z.string(),
        mitigationStrategy: z.string(),
        avoidScenarios: z.array(z.string()),
        progressIndicators: z.array(z.string()),
      })
    ),
  }),

  days: z.array(
    z.object({
      day: z.number(),
      title: z.string(),
      activities: z.array(z.string()),
      focusAreas: z.array(z.string()),
      managerTips: z.array(z.string()),
      milestone: z.string().optional(),
    })
  ),
});

export type OnboardingPlanResult = z.infer<typeof onboardingPlanSchema>;
