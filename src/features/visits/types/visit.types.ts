import { z } from "zod";
export const visitForm = z.object({
  shop: z.string().trim().min(1, "visits:required").max(120),
  outcome: z.string().trim().min(1, "visits:required").max(120),
  note: z.string().trim().max(2000),
});
export const visitSchema = visitForm.extend({
  id: z.string().min(1),
  createdAt: z.number().int().positive(),
  synced: z.boolean(),
});
export type Visit = z.infer<typeof visitSchema>;
export type VisitInput = z.infer<typeof visitForm>;
