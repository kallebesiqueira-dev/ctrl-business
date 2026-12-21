import { z } from "zod";

/* Typed segment filter vocabulary (spec §16) — shared by actions and UI. */
export const segmentFilterSchema = z.object({
  status: z
    .enum([
      "new",
      "to_verify",
      "qualified",
      "contacted",
      "interested",
      "negotiation",
      "customer",
      "not_interested",
    ])
    .optional(),
  city: z.string().trim().max(100).optional(),
  industry: z.string().trim().max(120).optional(),
  hasWebsite: z.boolean().optional(),
  hasEmail: z.boolean().optional(),
  minScore: z.number().int().min(0).max(100).optional(),
});

export type SegmentFilter = z.infer<typeof segmentFilterSchema>;
