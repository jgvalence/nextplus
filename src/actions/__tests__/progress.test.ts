import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    lesson: { findUnique: vi.fn() },
    userProgress: { upsert: vi.fn() },
  },
}));

vi.mock("@/lib/auth", () => ({ auth: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { updateLessonCompletion } from "@/actions/progress";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

const mockSession = { user: { id: "user-1" } };
const mockLesson = { id: "lesson-1" };

describe("updateLessonCompletion", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("retourne INVALID_INPUT si les données sont invalides", async () => {
    const result = await updateLessonCompletion({ lessonSlug: "", completed: true });
    expect(result).toEqual({ success: false, error: "INVALID_INPUT" });
  });

  it("retourne INVALID_INPUT si completed n'est pas un booléen", async () => {
    const result = await updateLessonCompletion({
      lessonSlug: "some-lesson",
      completed: "yes",
    });
    expect(result).toEqual({ success: false, error: "INVALID_INPUT" });
  });

  it("retourne UNAUTHENTICATED si aucune session", async () => {
    vi.mocked(auth).mockResolvedValue(null as never);
    const result = await updateLessonCompletion({
      lessonSlug: "some-lesson",
      completed: true,
    });
    expect(result).toEqual({ success: false, error: "UNAUTHENTICATED" });
  });

  it("retourne LESSON_NOT_FOUND si la leçon n'existe pas", async () => {
    vi.mocked(auth).mockResolvedValue(mockSession as never);
    vi.mocked(prisma.lesson.findUnique).mockResolvedValue(null);

    const result = await updateLessonCompletion({
      lessonSlug: "missing-lesson",
      completed: true,
    });
    expect(result).toEqual({ success: false, error: "LESSON_NOT_FOUND" });
  });

  it("marque une leçon comme terminée", async () => {
    vi.mocked(auth).mockResolvedValue(mockSession as never);
    vi.mocked(prisma.lesson.findUnique).mockResolvedValue(mockLesson as never);
    vi.mocked(prisma.userProgress.upsert).mockResolvedValue({} as never);

    const result = await updateLessonCompletion({
      lessonSlug: "some-lesson",
      completed: true,
    });

    expect(result).toEqual({ success: true });
    expect(prisma.userProgress.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        update: expect.objectContaining({ completedAt: expect.any(Date) }),
      }),
    );
  });

  it("retire la complétion d'une leçon", async () => {
    vi.mocked(auth).mockResolvedValue(mockSession as never);
    vi.mocked(prisma.lesson.findUnique).mockResolvedValue(mockLesson as never);
    vi.mocked(prisma.userProgress.upsert).mockResolvedValue({} as never);

    const result = await updateLessonCompletion({
      lessonSlug: "some-lesson",
      completed: false,
    });

    expect(result).toEqual({ success: true });
    expect(prisma.userProgress.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        update: { completedAt: null },
      }),
    );
  });
});
