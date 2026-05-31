"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateChecklistItemSchema } from "@/lib/validations/checklist";

export type UpdateChecklistItemResult =
  | { success: true }
  | { success: false; error: string };

export async function updateChecklistItemStatus(
  input: unknown,
): Promise<UpdateChecklistItemResult> {
  const parsedInput = updateChecklistItemSchema.safeParse(input);

  if (!parsedInput.success) {
    return { success: false, error: "INVALID_INPUT" };
  }

  const session = await auth();

  if (!session?.user?.id) {
    return { success: false, error: "UNAUTHENTICATED" };
  }

  const { lessonSlug, checklistItemId, status } = parsedInput.data;

  await prisma.userChecklistItem.upsert({
    where: {
      userId_lessonSlug_checklistItemId: {
        userId: session.user.id,
        lessonSlug,
        checklistItemId,
      },
    },
    update: { status },
    create: {
      userId: session.user.id,
      lessonSlug,
      checklistItemId,
      status,
    },
  });

  revalidatePath("/");

  return { success: true };
}
