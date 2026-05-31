import { prisma } from "@/lib/prisma";

export type ChecklistItemStatusMap = Record<string, "UNDERSTOOD" | "REVIEW">;

export async function getChecklistStatusesForLesson(
  userId: string,
  lessonSlug: string,
) {
  const statuses = await prisma.userChecklistItem.findMany({
    where: {
      userId,
      lessonSlug,
    },
    select: {
      checklistItemId: true,
      status: true,
    },
  });

  return statuses.reduce<ChecklistItemStatusMap>((accumulator, item) => {
    accumulator[item.checklistItemId] = item.status;
    return accumulator;
  }, {});
}

export async function getReviewChecklistItems(userId: string) {
  return prisma.userChecklistItem.findMany({
    where: {
      userId,
      status: "REVIEW",
    },
    orderBy: {
      updatedAt: "desc",
    },
    select: {
      lessonSlug: true,
      checklistItemId: true,
      updatedAt: true,
    },
  });
}
