import { z } from "zod";

export const updateChecklistItemSchema = z.object({
  lessonSlug: z.string().min(1),
  checklistItemId: z.string().min(1),
  status: z.enum(["UNDERSTOOD", "REVIEW"]),
});

export type UpdateChecklistItemInput = z.infer<
  typeof updateChecklistItemSchema
>;
