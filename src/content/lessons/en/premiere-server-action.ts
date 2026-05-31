import type { LessonContent } from "../types";

export const firstServerAction: LessonContent = {
  slug: "premiere-server-action",
  mentalModel:
    "A Server Action is a server-side mutation triggered from the UI; it must remain validated, typed, and secure.",
  sections: [
    {
      title: "The structure of a healthy Server Action",
      body: [
        "A Server Action always follows the same path: receive the input, validate on the server with Zod, check the session if the data belongs to a user, run the mutation, return a usable result.",
        "Server-side validation is essential even if the client form already validates: the HTTP call can be forged independently of the form.",
        "Returning a typed object (success or error) rather than throwing an exception lets the client component handle all cases without `try/catch`.",
      ],
    },
    {
      title: "Full example",
      body: [
        "Marking a lesson as complete is a good Server Action: the user triggers it from the browser, but the database is updated on the server with a session check.",
        "In this project, the action receives the `lessonSlug`, looks up the lesson's internal id, then writes to the Prisma `userProgress` model.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/actions/progress.ts
"use server"

import { revalidatePath } from "next/cache"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { updateLessonCompletionSchema } from "@/lib/validations/progress"

export type UpdateLessonCompletionResult =
  | { success: true }
  | { success: false; error: string }

export async function updateLessonCompletion(
  input: unknown
): Promise<UpdateLessonCompletionResult> {
  // 1. Validate the input
  const parsedInput = updateLessonCompletionSchema.safeParse(input)
  if (!parsedInput.success) {
    return { success: false, error: "INVALID_INPUT" }
  }

  // 2. Check the session
  const session = await auth()
  if (!session?.user?.id) {
    return { success: false, error: "UNAUTHENTICATED" }
  }

  // 3. Check that the lesson exists
  const { lessonSlug, completed } = parsedInput.data
  const lesson = await prisma.lesson.findUnique({
    where: { slug: lessonSlug },
    select: { id: true },
  })

  if (!lesson) {
    return { success: false, error: "LESSON_NOT_FOUND" }
  }

  // 4. Run the mutation
  await prisma.userProgress.upsert({
    where: {
      userId_lessonId: {
        userId: session.user.id,
        lessonId: lesson.id,
      },
    },
    create: {
      userId: session.user.id,
      lessonId: lesson.id,
      completedAt: completed ? new Date() : null,
    },
    update: {
      completedAt: completed ? new Date() : null,
    },
  })

  revalidatePath("/")

  return { success: true }
}`,
      },
    },
    {
      title: "Calling it from a Client Component",
      body: [
        "The Server Action is imported directly and called like a normal function on the client.",
        "Next.js handles the HTTP transport in the background. The client component keeps only the UI state it needs.",
      ],
      codeExample: {
        language: "tsx",
        code: `// src/components/lesson-completion-toggle.tsx
"use client"

import { useTransition } from "react"
import { updateLessonCompletion } from "@/actions/progress"

export function LessonCompletionToggle({
  lessonSlug,
  completed,
}: {
  lessonSlug: string
  completed: boolean
}) {
  const [isPending, startTransition] = useTransition()

  function toggleCompletion() {
    startTransition(async () => {
      const result = await updateLessonCompletion({
        lessonSlug,
        completed: !completed,
      })

      if (!result.success) {
        // Here, you could display an error message.
      }
    })
  }

  return (
    <button type="button" onClick={toggleCompletion} disabled={isPending}>
      {completed ? "Lesson completed" : "Mark as completed"}
    </button>
  )
}`,
      },
    },
    {
      title: "Calling via a hook",
      body: [
        "Calling a Server Action directly from an event works for a simple local mutation.",
        "When the mutation needs richer error states or client-side cache invalidation, you can wrap it in TanStack Query's `useMutation`.",
        "The hook lives in a Client Component (`\"use client\"`). The Server Action stays in `src/actions/` and keeps the same server-side validation.",
      ],
      codeExample: {
        language: "tsx",
        code: `// Variant with TanStack Query
"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { updateLessonCompletion } from "@/actions/progress"

export function LessonCompletionToggle({
  lessonSlug,
  completed,
}: {
  lessonSlug: string
  completed: boolean
}) {
  const queryClient = useQueryClient()

  const { mutate, isPending } = useMutation({
    mutationFn: (input: { lessonSlug: string; completed: boolean }) =>
      updateLessonCompletion(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["progress"] })
    },
  })

  return (
    <button
      type="button"
      onClick={() => mutate({ lessonSlug, completed: !completed })}
      disabled={isPending}
    >
      {completed ? "Lesson completed" : "Mark as completed"}
    </button>
  )
}`,
      },
    },
    {
      title: "Why `safeParse` instead of `parse`",
      body: [
        "`parse` throws an exception if validation fails. In a Server Action, that would return an uncontrolled 500 error.",
        "`safeParse` returns `{ success: true, data }` or `{ success: false, error }`: you stay in control of the response and can return a clear message to the client.",
      ],
    },
  ],
  commonMistakes: [
    "Trusting only the client-side form and writing to the database without server-side validation.",
    "Forgetting to check the session before a mutation tied to a user.",
    "Using `parse` instead of `safeParse` and letting unhandled exceptions bubble up.",
    "Returning sensitive data (token, hash) in the Server Action result.",
  ],
  bestPractices: [
    "Group Server Actions in `src/actions/` with one file per domain (`progress.ts`, `auth.ts`).",
    "Explicitly type the return value of each Server Action so the client component knows what to expect.",
    "Reuse the same Zod schema between client validation (React Hook Form) and server validation.",
    "Check that the targeted resource exists before writing to the database.",
  ],
  whenToUse: [
    "For any mutation that modifies data in the database (create, update, delete).",
    "For user-triggered actions that require server access.",
    "As a replacement for an API Route for simple mutations.",
  ],
  whenToAvoid: [
    "For simple reads: prefer a Server Component that reads directly, or an API Route for a public endpoint.",
    "For long or background mutations: prefer an API Route with asynchronous processing.",
  ],
  exercise: {
    prompt:
      "Write an `updateLessonNote` Server Action that receives a `lessonSlug` and a `note` string, checks that the user is logged in, validates that the note is between 1 and 500 characters, looks up the lesson, then upserts the note in the database.",
    correction: [
      "Zod schema: `z.object({ lessonSlug: z.string().min(1), note: z.string().min(1).max(500) })`.",
      "Call `safeParse` on the raw input — return `{ success: false, error: 'INVALID_INPUT' }` on failure.",
      "Call `auth()` then check `session?.user?.id` — return `{ success: false, error: 'UNAUTHENTICATED' }` if missing.",
      "Look up the lesson with `prisma.lesson.findUnique({ where: { slug: lessonSlug } })` — return `LESSON_NOT_FOUND` if missing.",
      "Prisma upsert on the composite key `userId_lessonId` with the new note text.",
      "Return `{ success: true }` at the end of the function.",
    ],
  },
  quiz: [
    {
      id: "safeParse-vs-parse",
      question:
        "Why use `safeParse` instead of `parse` in a Server Action?",
      options: [
        "`safeParse` is faster for large objects",
        "`safeParse` returns a result object instead of throwing, letting you control the error response",
        "`parse` does not work in server-side code",
        "They are identical — it is just a style preference",
      ],
      correctOptionIndex: 1,
      explanation:
        "`parse` throws an exception on failure, which would return an uncontrolled 500 error. `safeParse` returns `{ success, data/error }` so you can return a clear typed response to the client.",
    },
    {
      id: "session-check-necessity",
      question:
        "A Server Action modifies a user's data. At which step must you check the session?",
      options: [
        "Only when the action is called from a protected page",
        "Always, before running any database mutation",
        "Only if the action is called via a form",
        "Never — the route is already protected by middleware",
      ],
      correctOptionIndex: 1,
      explanation:
        "Server Actions are HTTP endpoints that can be called directly. You must always verify `session.user.id` before writing user-specific data, regardless of how the action is triggered.",
    },
    {
      id: "server-action-return-type",
      question:
        "What return type should a Server Action expose to the client?",
      options: [
        "Always `void`",
        "A typed discriminated union like `{ success: true } | { success: false; error: string }`",
        "A raw Prisma model",
        "A thrown exception caught by an error boundary",
      ],
      correctOptionIndex: 1,
      explanation:
        "Returning a typed discriminated union lets the Client Component handle success and error cases without `try/catch` and without exposing internal error details.",
    },
  ],
  checklist: [
    {
      id: "list-healthy-server-action-steps",
      text: "I can list the steps of a healthy Server Action.",
    },
    {
      id: "explain-safe-parse",
      text: "I know why `safeParse` is preferable to `parse` in a Server Action.",
    },
    {
      id: "verify-session-for-user-mutation",
      text: "I know a user mutation must verify the session.",
    },
    {
      id: "type-server-action-return",
      text: "I know how to type the return value of a Server Action for the client component.",
    },
  ],
  resources: [
    "Next.js docs — Server Actions and mutations",
    "Zod docs — safeParse",
    "Next.js docs — forms and mutations",
  ],
};
