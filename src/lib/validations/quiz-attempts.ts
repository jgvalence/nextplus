import { z } from "zod";

export const saveQuizAttemptSchema = z.object({
  lessonSlug: z.string().min(1),
  score: z.number().int().min(0),
  total: z.number().int().min(1),
});

export type SaveQuizAttemptInput = z.infer<typeof saveQuizAttemptSchema>;
