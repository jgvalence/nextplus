"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  updateExternalCourseStatusSchema,
  updateExternalCourseNoteSchema,
} from "@/lib/validations/external-course-progress";

export type ExternalCourseProgressResult =
  | { success: true }
  | { success: false; error: string };

export async function updateExternalCourseStatus(
  input: unknown,
): Promise<ExternalCourseProgressResult> {
  const parsed = updateExternalCourseStatusSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "INVALID_INPUT" };

  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "UNAUTHENTICATED" };

  const { courseSlug, status } = parsed.data;

  await prisma.externalCourseProgress.upsert({
    where: { userId_courseSlug: { userId: session.user.id, courseSlug } },
    create: { userId: session.user.id, courseSlug, status },
    update: { status },
  });

  revalidatePath("/[lang]/academy", "page");
  revalidatePath("/[lang]/dashboard", "page");

  return { success: true };
}

export async function updateExternalCourseNote(
  input: unknown,
): Promise<ExternalCourseProgressResult> {
  const parsed = updateExternalCourseNoteSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "INVALID_INPUT" };

  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "UNAUTHENTICATED" };

  const { courseSlug, note } = parsed.data;

  await prisma.externalCourseProgress.upsert({
    where: { userId_courseSlug: { userId: session.user.id, courseSlug } },
    create: { userId: session.user.id, courseSlug, status: "NOT_STARTED", note },
    update: { note },
  });

  revalidatePath("/[lang]/dashboard", "page");

  return { success: true };
}
