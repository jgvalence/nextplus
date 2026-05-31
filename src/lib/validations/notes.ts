import { z } from "zod";

export const upsertNoteSchema = z.object({
  lessonSlug: z.string().min(1),
  content: z.string().max(5000),
});

export const deleteNoteSchema = z.object({
  lessonSlug: z.string().min(1),
});

export type UpsertNoteInput = z.infer<typeof upsertNoteSchema>;
