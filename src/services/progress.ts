import { prisma } from "@/lib/prisma";

export async function getLessonCompletionStatus(
  userId: string,
  lessonSlug: string,
) {
  const lesson = await prisma.lesson.findUnique({
    where: { slug: lessonSlug },
    select: { id: true },
  });

  if (!lesson) return false;

  const progress = await prisma.userProgress.findUnique({
    where: {
      userId_lessonId: {
        userId,
        lessonId: lesson.id,
      },
    },
    select: {
      completedAt: true,
    },
  });

  return Boolean(progress?.completedAt);
}

export async function getUserProgressStats(userId: string) {
  const completedCount = await prisma.userProgress.count({
    where: { userId, completedAt: { not: null } },
  });
  return { completedCount };
}
