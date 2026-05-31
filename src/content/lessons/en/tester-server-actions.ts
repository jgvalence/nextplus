import type { LessonContent } from "../types";

export const testerServerActions: LessonContent = {
  slug: "tester-server-actions",
  mentalModel:
    "A well-structured Server Action has three layers: input validation (Zod), auth check, database operation. With `vi.mock`, you replace Prisma and auth with controllable functions. Each layer can then be tested independently — no server to start, no real database needed.",
  sections: [
    {
      title: "The architecture of a testable Server Action",
      body: [
        "To be testable, a Server Action should clearly separate its responsibilities: first validate input with Zod, then verify the session, then access the database.",
        "If Prisma and auth are imported from dedicated modules (`@/lib/prisma`, `@/lib/auth`), Vitest can replace them with module-level mocks.",
        "The action's return value should be a structured object (`{ success: true }` or `{ success: false, error: 'CODE' }`) — never `throw`. This makes tests direct: just check the returned object.",
      ],
    },
    {
      title: "vi.mock — replacing modules",
      body: [
        "`vi.mock('path/to/module', factory)` replaces an entire module with mock objects. **Important**: `vi.mock` calls must be placed before the imports of the tested module — Vitest hoists them automatically to the top of the file.",
        "The factory passed to `vi.mock` must return an object that mirrors the real module's shape. For Prisma: `{ prisma: { lesson: { findUnique: vi.fn() }, ... } }`.",
        "`vi.mocked(fn)` returns the mock with its type, giving access to `.mockResolvedValue()`, `.mockReturnValue()`, etc. without losing type safety.",
      ],
      codeExample: {
        language: "ts",
        code: `import { describe, it, expect, vi, beforeEach } from "vitest"

// vi.mock calls are hoisted before imports — write them first
vi.mock("@/lib/prisma", () => ({
  prisma: {
    lesson: { findUnique: vi.fn() },
    userProgress: { upsert: vi.fn() },
  },
}))

vi.mock("@/lib/auth", () => ({ auth: vi.fn() }))
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }))

// Imports of the action and mocks come after
import { updateLessonCompletion } from "@/actions/progress"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"`,
      },
    },
    {
      title: "Testing input validation",
      body: [
        "The first layer to test: Zod validation. Pass invalid data to the action — it must return `{ success: false, error: 'INVALID_INPUT' }` without touching the database.",
        "Test variants: missing field, empty field, wrong type. Each variant confirms that Zod does its job before any business logic runs.",
      ],
      codeExample: {
        language: "ts",
        code: `describe("updateLessonCompletion — validation", () => {
  it("returns INVALID_INPUT when lessonSlug is empty", async () => {
    const result = await updateLessonCompletion({ lessonSlug: "", completed: true })
    expect(result).toEqual({ success: false, error: "INVALID_INPUT" })
  })

  it("returns INVALID_INPUT when completed is not a boolean", async () => {
    const result = await updateLessonCompletion({
      lessonSlug: "some-lesson",
      completed: "yes",  // string instead of boolean
    })
    expect(result).toEqual({ success: false, error: "INVALID_INPUT" })
  })
})`,
      },
    },
    {
      title: "Testing authentication",
      body: [
        "Set `vi.mocked(auth).mockResolvedValue(null)` to simulate a missing session. The action must return `{ success: false, error: 'UNAUTHENTICATED' }` without calling Prisma.",
        "Use `expect(prisma.lesson.findUnique).not.toHaveBeenCalled()` to confirm the database was not touched when the session is invalid.",
      ],
      codeExample: {
        language: "ts",
        code: `describe("updateLessonCompletion — authentication", () => {
  it("returns UNAUTHENTICATED when there is no session", async () => {
    vi.mocked(auth).mockResolvedValue(null as never)

    const result = await updateLessonCompletion({
      lessonSlug: "some-lesson",
      completed: true,
    })

    expect(result).toEqual({ success: false, error: "UNAUTHENTICATED" })
    // Prisma must not be called
    expect(prisma.lesson.findUnique).not.toHaveBeenCalled()
  })
})`,
      },
    },
    {
      title: "Testing business logic",
      body: [
        "For happy-path tests, configure all needed mocks: a valid session, a found lesson, a successful Prisma operation.",
        "Verify not only the returned value, but also that Prisma was called with the right arguments. `toHaveBeenCalledWith(expect.objectContaining({...}))` is ideal for checking only the relevant fields.",
        "Also test internal error paths: resource not found (`LESSON_NOT_FOUND`), toggle on vs off for favorites.",
      ],
      codeExample: {
        language: "ts",
        code: `const mockSession = { user: { id: "user-1" } }
const mockLesson = { id: "lesson-1" }

describe("updateLessonCompletion — business logic", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("returns LESSON_NOT_FOUND when the lesson doesn't exist", async () => {
    vi.mocked(auth).mockResolvedValue(mockSession as never)
    vi.mocked(prisma.lesson.findUnique).mockResolvedValue(null)

    const result = await updateLessonCompletion({
      lessonSlug: "missing-lesson",
      completed: true,
    })
    expect(result).toEqual({ success: false, error: "LESSON_NOT_FOUND" })
  })

  it("marks the lesson as complete and calls upsert", async () => {
    vi.mocked(auth).mockResolvedValue(mockSession as never)
    vi.mocked(prisma.lesson.findUnique).mockResolvedValue(mockLesson as never)
    vi.mocked(prisma.userProgress.upsert).mockResolvedValue({} as never)

    const result = await updateLessonCompletion({
      lessonSlug: "some-lesson",
      completed: true,
    })

    expect(result).toEqual({ success: true })
    expect(prisma.userProgress.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        update: expect.objectContaining({ completedAt: expect.any(Date) }),
      })
    )
  })
})`,
      },
    },
  ],
  commonMistakes: [
    "Placing `vi.mock` calls after imports — they must come first because Vitest hoists them before execution. Otherwise the mock has no effect.",
    "Forgetting `vi.clearAllMocks()` in `beforeEach` — a `mockResolvedValue` set in one test contaminates the next ones.",
    "Not testing error paths (invalid input, null session, missing resource) — that's often where production bugs hide.",
    "Using `as any` for mocks — prefer `as never` or a minimal type to preserve type safety.",
  ],
  bestPractices: [
    "Order tests by layer: first validation, then auth, then business logic.",
    "Name each test like a specification: `it('returns UNAUTHENTICATED when no session', ...)`.",
    "Also verify what should *not* be called: `expect(prisma.upsert).not.toHaveBeenCalled()` when auth fails.",
    "Keep mocks minimal: only mock the methods actually called by the tested action.",
  ],
  whenToUse: [
    "For all Server Actions that touch the database or the session.",
    "To test error cases that are hard to reproduce manually (expired session, missing resource).",
    "To document the action's contract: which inputs produce which outputs.",
  ],
  whenToAvoid: [
    "To test the UI effect of a Server Action — use a Playwright E2E test instead.",
    "To test the Zod schema logic — write a dedicated schema test, which is more direct.",
  ],
  exercise: {
    prompt:
      "Write a test for the `toggleFavorite` action in `src/actions/__tests__/favorites.test.ts`. Add a test that verifies the case where the lesson exists and there's no existing favorite: the action must return `{ success: true, isFavorite: true }` and `prisma.favoriteLesson.create` must have been called once. Configure the mocks: `auth` returns a valid session, `prisma.lesson.findUnique` returns `{ id: 'lesson-1' }`, `prisma.favoriteLesson.findUnique` returns `null`.",
    correction: [
      "Verify that `vi.mock` blocks for `@/lib/prisma`, `@/lib/auth`, and `next/cache` are already in place.",
      "In the `describe` block, add `it('creates a favorite when none exists', async () => {...})`.",
      "Configure: `vi.mocked(auth).mockResolvedValue(mockSession as never)`.",
      "Configure: `vi.mocked(prisma.lesson.findUnique).mockResolvedValue({ id: 'lesson-1' } as never)`.",
      "Configure: `vi.mocked(prisma.favoriteLesson.findUnique).mockResolvedValue(null)`.",
      "Configure: `vi.mocked(prisma.favoriteLesson.create).mockResolvedValue({} as never)`.",
      "Call `const result = await toggleFavorite({ lessonSlug: 'some-lesson' })`.",
      "Assert `expect(result).toEqual({ success: true, isFavorite: true })`.",
      "Assert `expect(prisma.favoriteLesson.create).toHaveBeenCalledOnce()`.",
    ],
  },
  quiz: [
    {
      id: "mock-order",
      question: "Where should `vi.mock` calls be placed in a test file?",
      options: [
        "Anywhere — Vitest executes them in import order",
        "After all imports of the tested module",
        "Before imports — Vitest hoists them automatically to the top of the file",
        "Inside the `beforeEach` block",
      ],
      correctOptionIndex: 2,
      explanation:
        "Vitest hoists `vi.mock` calls before `import` statements during compilation. In practice, write them first in the file so their order is clear. If a `vi.mock` is placed after the import of the tested module, the real module will be loaded before the mock takes effect.",
    },
    {
      id: "clear-mocks",
      question: "Why call `vi.clearAllMocks()` in `beforeEach`?",
      options: [
        "To reset mocked imports between test files",
        "To prevent a `mockResolvedValue` set in one test from polluting the next test",
        "To clear errors captured by `vi.spyOn`",
        "To force Vitest to reload modules",
      ],
      correctOptionIndex: 1,
      explanation:
        "Vitest mocks retain their configuration (`mockResolvedValue`, `mockReturnValue`) between tests in the same file. Without `clearAllMocks()` in `beforeEach`, a mock configured in one test affects all subsequent tests. This is the most common cause of tests that pass individually but fail as a suite.",
    },
    {
      id: "objectContaining",
      question: "Why use `expect.objectContaining({...})` in `toHaveBeenCalledWith`?",
      options: [
        "To verify the object is strictly equal, with all its properties",
        "To verify only the specified properties, ignoring the rest",
        "To completely ignore the call arguments",
        "To compare nested objects with `toEqual`",
      ],
      correctOptionIndex: 1,
      explanation:
        "`expect.objectContaining({ update: { completedAt: expect.any(Date) } })` verifies that the object passed to Prisma contains at least those properties. This is more robust than strict equality: if Prisma receives other fields (like `where`, `create`), the test won't break.",
    },
    {
      id: "test-layers",
      question: "In what order should you test the layers of a Server Action?",
      options: [
        "Business logic → auth → validation",
        "Validation → auth → business logic",
        "Auth → business logic → validation",
        "Order doesn't matter",
      ],
      correctOptionIndex: 1,
      explanation:
        "Test in the order of execution: first Zod validation (fastest tests, no mocks needed), then auth (null session mock), then business logic (complete Prisma mocks). This order matches the code structure and reads like a specification.",
    },
  ],
  checklist: [
    {
      id: "vi-mock-order",
      text: "I place `vi.mock` calls before imports of the tested module.",
    },
    {
      id: "clear-all-mocks",
      text: "I call `vi.clearAllMocks()` in `beforeEach` to isolate each test.",
    },
    {
      id: "test-invalid-input",
      text: "I test invalid input cases — they must return `INVALID_INPUT` without touching Prisma.",
    },
    {
      id: "test-unauthenticated",
      text: "I test the case where `auth()` returns `null` — the action must return `UNAUTHENTICATED`.",
    },
    {
      id: "test-not-found",
      text: "I test the case where the database resource doesn't exist — the action must return the right error code.",
    },
    {
      id: "verify-prisma-call",
      text: "I verify that Prisma was called with the right arguments in happy-path cases.",
    },
  ],
  resources: [
    "Vitest Documentation — vi.mock and vi.mocked",
    "Vitest Documentation — beforeEach and clearAllMocks",
    "Testing Server Actions in Next.js",
  ],
};
