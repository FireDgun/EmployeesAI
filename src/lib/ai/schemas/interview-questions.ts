import { z } from "zod/v4";

export const interviewQuestionsSchema = z.object({
  questions: z.array(
    z.object({
      id: z.string(),
      category: z.enum([
        "gap_investigation",
        "competency",
        "behavioral",
        "cultural_fit",
      ]),
      question: z.string(),
      followUp: z.string(),
      rationale: z.string(),
      targetCriterion: z.string(),
      targetGap: z.string().optional(),
      lookFor: z.string(),
      redFlags: z.string(),
    })
  ),
  interviewStrategy: z.string(),
});

export type InterviewQuestionsResult = z.infer<typeof interviewQuestionsSchema>;
