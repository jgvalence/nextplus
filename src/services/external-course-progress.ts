import { prisma } from "@/lib/prisma";
import type { ExternalCourseStatus } from "@/content/external-courses";

export type CourseProgressEntry = {
  courseSlug: string;
  status: ExternalCourseStatus;
  note: string | null;
};

export async function getExternalCourseProgressMap(
  userId: string,
): Promise<Record<string, CourseProgressEntry>> {
  const entries = await prisma.externalCourseProgress.findMany({
    where: { userId },
    select: { courseSlug: true, status: true, note: true },
  });

  return Object.fromEntries(entries.map((e) => [e.courseSlug, e]));
}

export async function getExternalCourseProgressSummary(userId: string) {
  const entries = await prisma.externalCourseProgress.findMany({
    where: { userId, status: { not: "NOT_STARTED" } },
    select: { courseSlug: true, status: true },
    orderBy: { updatedAt: "desc" },
  });
  return entries;
}
