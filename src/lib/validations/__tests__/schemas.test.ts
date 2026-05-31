import { describe, it, expect } from "vitest";
import { toggleFavoriteSchema } from "@/lib/validations/favorites";
import { updateLessonCompletionSchema } from "@/lib/validations/progress";
import { updateChecklistItemSchema } from "@/lib/validations/checklist";

describe("toggleFavoriteSchema", () => {
  it("accepts a valid lessonSlug", () => {
    const result = toggleFavoriteSchema.safeParse({
      lessonSlug: "app-router-introduction",
    });
    expect(result.success).toBe(true);
  });

  it("rejects an empty lessonSlug", () => {
    const result = toggleFavoriteSchema.safeParse({ lessonSlug: "" });
    expect(result.success).toBe(false);
  });

  it("rejects missing lessonSlug", () => {
    const result = toggleFavoriteSchema.safeParse({});
    expect(result.success).toBe(false);
  });
});

describe("updateLessonCompletionSchema", () => {
  it("accepts valid input", () => {
    const result = updateLessonCompletionSchema.safeParse({
      lessonSlug: "layouts-et-pages",
      completed: true,
    });
    expect(result.success).toBe(true);
  });

  it("accepts completed: false", () => {
    const result = updateLessonCompletionSchema.safeParse({
      lessonSlug: "layouts-et-pages",
      completed: false,
    });
    expect(result.success).toBe(true);
  });

  it("rejects non-boolean completed", () => {
    const result = updateLessonCompletionSchema.safeParse({
      lessonSlug: "layouts-et-pages",
      completed: "yes",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty lessonSlug", () => {
    const result = updateLessonCompletionSchema.safeParse({
      lessonSlug: "",
      completed: true,
    });
    expect(result.success).toBe(false);
  });
});

describe("updateChecklistItemSchema", () => {
  it("accepts UNDERSTOOD status", () => {
    const result = updateChecklistItemSchema.safeParse({
      lessonSlug: "directives-nextjs",
      checklistItemId: "explain-both-directives",
      status: "UNDERSTOOD",
    });
    expect(result.success).toBe(true);
  });

  it("accepts REVIEW status", () => {
    const result = updateChecklistItemSchema.safeParse({
      lessonSlug: "directives-nextjs",
      checklistItemId: "explain-both-directives",
      status: "REVIEW",
    });
    expect(result.success).toBe(true);
  });

  it("rejects an unknown status", () => {
    const result = updateChecklistItemSchema.safeParse({
      lessonSlug: "directives-nextjs",
      checklistItemId: "explain-both-directives",
      status: "DONE",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty lessonSlug", () => {
    const result = updateChecklistItemSchema.safeParse({
      lessonSlug: "",
      checklistItemId: "some-id",
      status: "UNDERSTOOD",
    });
    expect(result.success).toBe(false);
  });
});
