"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateLessonCompletionSchema } from "@/lib/validations/progress";

export type UpdateLessonCompletionResult =
  | { success: true }
  | { success: false; error: string };

export async function updateLessonCompletion(
  input: unknown,
): Promise<UpdateLessonCompletionResult> {
  const parsedInput = updateLessonCompletionSchema.safeParse(input);

  if (!parsedInput.success) {
    return { success: false, error: "INVALID_INPUT" };
  }

  const session = await auth();

  if (!session?.user?.id) {
    return { success: false, error: "UNAUTHENTICATED" };
  }

  const { lessonSlug, completed } = parsedInput.data;
  const lesson = await prisma.lesson.findUnique({
    where: { slug: lessonSlug },
    select: { id: true },
  });

  if (!lesson) {
    return { success: false, error: "LESSON_NOT_FOUND" };
  }

  await prisma.userProgress.upsert({
    where: {
      userId_lessonId: {
        userId: session.user.id,
        lessonId: lesson.id,
      },
    },
    update: {
      completedAt: completed ? new Date() : null,
    },
    create: {
      userId: session.user.id,
      lessonId: lesson.id,
      completedAt: completed ? new Date() : null,
    },
  });

  revalidatePath("/");

  return { success: true };
}
