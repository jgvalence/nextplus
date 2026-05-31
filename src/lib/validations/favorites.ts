import { z } from "zod";

export const toggleFavoriteSchema = z.object({
  lessonSlug: z.string().min(1),
});
