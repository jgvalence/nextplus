"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toggleFavoriteSchema } from "@/lib/validations/favorites";

export type ToggleFavoriteResult =
  | { success: true; isFavorite: boolean }
  | { success: false; error: string };

export async function toggleFavorite(
  input: unknown,
): Promise<ToggleFavoriteResult> {
  const parsed = toggleFavoriteSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "INVALID_INPUT" };

  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "UNAUTHENTICATED" };

  const { lessonSlug } = parsed.data;
  const lesson = await prisma.lesson.findUnique({
    where: { slug: lessonSlug },
    select: { id: true },
  });
  if (!lesson) return { success: false, error: "LESSON_NOT_FOUND" };

  const existing = await prisma.favoriteLesson.findUnique({
    where: {
      userId_lessonId: { userId: session.user.id, lessonId: lesson.id },
    },
    select: { id: true },
  });

  if (existing) {
    await prisma.favoriteLesson.delete({
      where: {
        userId_lessonId: { userId: session.user.id, lessonId: lesson.id },
      },
    });
    revalidatePath("/");
    return { success: true, isFavorite: false };
  }

  await prisma.favoriteLesson.create({
    data: { userId: session.user.id, lessonId: lesson.id },
  });
  revalidatePath("/");
  return { success: true, isFavorite: true };
}
