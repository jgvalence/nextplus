import { prisma } from "@/lib/prisma";

export async function getQuizAttemptsForLesson(userId: string, lessonSlug: string) {
  return prisma.quizAttempt.findMany({
    where: { userId, lessonSlug },
    select: { score: true, total: true, createdAt: true },
    orderBy: { createdAt: "desc" },
    take: 5,
  });
}

export async function getRecentQuizAttempts(userId: string) {
  return prisma.quizAttempt.findMany({
    where: { userId },
    select: { lessonSlug: true, score: true, total: true, createdAt: true },
    orderBy: { createdAt: "desc" },
    take: 10,
  });
}
