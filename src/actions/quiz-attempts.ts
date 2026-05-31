"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveQuizAttemptSchema } from "@/lib/validations/quiz-attempts";

export type SaveQuizAttemptResult =
  | { success: true }
  | { success: false; error: string };

export async function saveQuizAttempt(input: unknown): Promise<SaveQuizAttemptResult> {
  const parsed = saveQuizAttemptSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "INVALID_INPUT" };

  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "UNAUTHENTICATED" };

  const { lessonSlug, score, total } = parsed.data;

  await prisma.quizAttempt.create({
    data: { userId: session.user.id, lessonSlug, score, total },
  });

  return { success: true };
}
