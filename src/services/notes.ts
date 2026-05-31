import { prisma } from "@/lib/prisma";

export async function getPersonalNoteForLesson(userId: string, lessonSlug: string) {
  return prisma.personalNote.findUnique({
    where: { userId_lessonSlug: { userId, lessonSlug } },
    select: { content: true },
  });
}

export async function getUserPersonalNotes(userId: string) {
  return prisma.personalNote.findMany({
    where: { userId },
    select: { lessonSlug: true, content: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
  });
}
