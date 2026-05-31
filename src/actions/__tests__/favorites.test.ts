import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    lesson: { findUnique: vi.fn() },
    favoriteLesson: {
      findUnique: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

vi.mock("@/lib/auth", () => ({ auth: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { toggleFavorite } from "@/actions/favorites";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

const mockSession = { user: { id: "user-1" } };
const mockLesson = { id: "lesson-1" };

describe("toggleFavorite", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("retourne INVALID_INPUT si le lessonSlug est vide", async () => {
    const result = await toggleFavorite({ lessonSlug: "" });
    expect(result).toEqual({ success: false, error: "INVALID_INPUT" });
  });

  it("retourne INVALID_INPUT si l'input n'est pas un objet valide", async () => {
    const result = await toggleFavorite(null);
    expect(result).toEqual({ success: false, error: "INVALID_INPUT" });
  });

  it("retourne UNAUTHENTICATED si aucune session", async () => {
    vi.mocked(auth).mockResolvedValue(null as never);
    const result = await toggleFavorite({ lessonSlug: "some-lesson" });
    expect(result).toEqual({ success: false, error: "UNAUTHENTICATED" });
  });

  it("retourne LESSON_NOT_FOUND si la leçon n'existe pas", async () => {
    vi.mocked(auth).mockResolvedValue(mockSession as never);
    vi.mocked(prisma.lesson.findUnique).mockResolvedValue(null);

    const result = await toggleFavorite({ lessonSlug: "missing-lesson" });
    expect(result).toEqual({ success: false, error: "LESSON_NOT_FOUND" });
  });

  it("crée un favori quand il n'en existe pas", async () => {
    vi.mocked(auth).mockResolvedValue(mockSession as never);
    vi.mocked(prisma.lesson.findUnique).mockResolvedValue(mockLesson as never);
    vi.mocked(prisma.favoriteLesson.findUnique).mockResolvedValue(null);
    vi.mocked(prisma.favoriteLesson.create).mockResolvedValue({} as never);

    const result = await toggleFavorite({ lessonSlug: "some-lesson" });

    expect(result).toEqual({ success: true, isFavorite: true });
    expect(prisma.favoriteLesson.create).toHaveBeenCalledOnce();
    expect(prisma.favoriteLesson.delete).not.toHaveBeenCalled();
  });

  it("supprime le favori quand il existe déjà", async () => {
    vi.mocked(auth).mockResolvedValue(mockSession as never);
    vi.mocked(prisma.lesson.findUnique).mockResolvedValue(mockLesson as never);
    vi.mocked(prisma.favoriteLesson.findUnique).mockResolvedValue({
      id: "fav-1",
    } as never);
    vi.mocked(prisma.favoriteLesson.delete).mockResolvedValue({} as never);

    const result = await toggleFavorite({ lessonSlug: "some-lesson" });

    expect(result).toEqual({ success: true, isFavorite: false });
    expect(prisma.favoriteLesson.delete).toHaveBeenCalledOnce();
    expect(prisma.favoriteLesson.create).not.toHaveBeenCalled();
  });
});
