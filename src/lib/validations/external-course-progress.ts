import { z } from "zod";

export const updateExternalCourseStatusSchema = z.object({
  courseSlug: z.string().min(1),
  status: z.enum(["NOT_STARTED", "IN_PROGRESS", "COMPLETED"]),
});

export const updateExternalCourseNoteSchema = z.object({
  courseSlug: z.string().min(1),
  note: z.string().max(2000),
});
