import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    userChecklistItem: { upsert: vi.fn() },
  },
}));

vi.mock("@/lib/auth", () => ({ auth: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { updateChecklistItemStatus } from "@/actions/checklist";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

const mockSession = { user: { id: "user-1" } };

describe("updateChecklistItemStatus", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("retourne INVALID_INPUT pour un statut inconnu", async () => {
    const result = await updateChecklistItemStatus({
      lessonSlug: "some-lesson",
      checklistItemId: "some-id",
      status: "DONE",
    });
    expect(result).toEqual({ success: false, error: "INVALID_INPUT" });
  });

  it("retourne INVALID_INPUT si lessonSlug est vide", async () => {
    const result = await updateChecklistItemStatus({
      lessonSlug: "",
      checklistItemId: "some-id",
      status: "UNDERSTOOD",
    });
    expect(result).toEqual({ success: false, error: "INVALID_INPUT" });
  });

  it("retourne UNAUTHENTICATED si aucune session", async () => {
    vi.mocked(auth).mockResolvedValue(null as never);
    const result = await updateChecklistItemStatus({
      lessonSlug: "some-lesson",
      checklistItemId: "some-id",
      status: "UNDERSTOOD",
    });
    expect(result).toEqual({ success: false, error: "UNAUTHENTICATED" });
  });

  it("sauvegarde le statut UNDERSTOOD", async () => {
    vi.mocked(auth).mockResolvedValue(mockSession as never);
    vi.mocked(prisma.userChecklistItem.upsert).mockResolvedValue({} as never);

    const result = await updateChecklistItemStatus({
      lessonSlug: "directives-nextjs",
      checklistItemId: "explain-both-directives",
      status: "UNDERSTOOD",
    });

    expect(result).toEqual({ success: true });
    expect(prisma.userChecklistItem.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        update: { status: "UNDERSTOOD" },
        create: expect.objectContaining({ status: "UNDERSTOOD" }),
      }),
    );
  });

  it("sauvegarde le statut REVIEW", async () => {
    vi.mocked(auth).mockResolvedValue(mockSession as never);
    vi.mocked(prisma.userChecklistItem.upsert).mockResolvedValue({} as never);

    const result = await updateChecklistItemStatus({
      lessonSlug: "directives-nextjs",
      checklistItemId: "explain-both-directives",
      status: "REVIEW",
    });

    expect(result).toEqual({ success: true });
    expect(prisma.userChecklistItem.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ update: { status: "REVIEW" } }),
    );
  });
});
