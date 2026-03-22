import { z } from "zod/v4";

export const candidateSchema = z.object({
  firstName: z.string().min(1, "שם פרטי נדרש"),
  lastName: z.string().min(1, "שם משפחה נדרש"),
  email: z.email("כתובת אימייל לא תקינה").optional().or(z.literal("")),
  phone: z.string().optional(),
  linkedinUrl: z.url("כתובת URL לא תקינה").optional().or(z.literal("")),
});

export type CandidateInput = z.infer<typeof candidateSchema>;
