import { z } from "zod/v4";

export const referenceQuestionsSchema = z.object({
  questions: z.array(
    z.object({
      id: z.string(),
      question: z.string(),
      targetConcern: z.string(),
      source: z.enum(["interview_gap", "resume_gap", "general"]),
    })
  ),
});

export type ReferenceQuestionsResult = z.infer<typeof referenceQuestionsSchema>;
