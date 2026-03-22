import { z } from "zod/v4";

export const referenceContactSchema = z.object({
  name: z.string().min(1, "שם הממליץ נדרש"),
  relationship: z.string().min(1, "יחס לממליץ נדרש"),
  company: z.string().optional(),
  position: z.string().optional(),
  phone: z.string().optional(),
  email: z.email("כתובת אימייל לא תקינה").optional().or(z.literal("")),
});

export const referenceCallSchema = z.object({
  summary: z.string().min(10, "סיכום השיחה חייב להכיל לפחות 10 תווים"),
  notes: z.string().optional(),
});

export type ReferenceContactInput = z.infer<typeof referenceContactSchema>;
export type ReferenceCallInput = z.infer<typeof referenceCallSchema>;
