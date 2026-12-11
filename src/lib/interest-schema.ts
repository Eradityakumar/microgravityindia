import { z } from "zod";
export const interestKinds = [
  "delegate",
  "exhibitor",
  "sponsor",
  "speaker",
  "company",
  "investment",
  "b2b",
  "workshop",
  "media",
  "contact",
] as const;
export const interestSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().trim().max(254),
  organization: z.string().trim().min(2).max(160),
  kind: z.enum(interestKinds),
  message: z.string().trim().max(3000),
  consent: z.literal(true),
  website: z.string().max(0),
});
export type InterestInput = z.infer<typeof interestSchema>;
