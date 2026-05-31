import { z } from "zod";

export const updateLessonCompletionSchema = z.object({
  lessonSlug: z.string().min(1),
  completed: z.boolean(),
});

export type UpdateLessonCompletionInput = z.infer<
  typeof updateLessonCompletionSchema
>;
