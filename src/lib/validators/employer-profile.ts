import { z } from "zod/v4";

export const employerProfileSchema = z.object({
  responses: z.record(z.string(), z.union([z.string(), z.number(), z.array(z.string())])),
});

export type EmployerProfileInput = z.infer<typeof employerProfileSchema>;
