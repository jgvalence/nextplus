"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { upsertNoteSchema, deleteNoteSchema } from "@/lib/validations/notes";

export type NoteActionResult = { success: true } | { success: false; error: string };

export async function upsertPersonalNote(input: unknown): Promise<NoteActionResult> {
  const parsed = upsertNoteSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "INVALID_INPUT" };

  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "UNAUTHENTICATED" };

  const { lessonSlug, content } = parsed.data;

  if (content.trim() === "") {
    await prisma.personalNote.deleteMany({
      where: { userId: session.user.id, lessonSlug },
    });
  } else {
    await prisma.personalNote.upsert({
      where: { userId_lessonSlug: { userId: session.user.id, lessonSlug } },
      update: { content },
      create: { userId: session.user.id, lessonSlug, content },
    });
  }

  revalidatePath("/");
  return { success: true };
}

export async function deletePersonalNote(input: unknown): Promise<NoteActionResult> {
  const parsed = deleteNoteSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "INVALID_INPUT" };

  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "UNAUTHENTICATED" };

  await prisma.personalNote.deleteMany({
    where: { userId: session.user.id, lessonSlug: parsed.data.lessonSlug },
  });

  revalidatePath("/");
  return { success: true };
}
