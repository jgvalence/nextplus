import { prisma } from "@/lib/prisma";

export async function isFavoriteLesson(userId: string, lessonSlug: string) {
  const lesson = await prisma.lesson.findUnique({
    where: { slug: lessonSlug },
    select: { id: true },
  });
  if (!lesson) return false;

  const favorite = await prisma.favoriteLesson.findUnique({
    where: { userId_lessonId: { userId, lessonId: lesson.id } },
    select: { id: true },
  });

  return Boolean(favorite);
}

export async function getUserFavoriteLessons(userId: string) {
  return prisma.favoriteLesson.findMany({
    where: { userId },
    include: {
      lesson: {
        select: {
          slug: true,
          title: true,
          module: { select: { slug: true, title: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}
