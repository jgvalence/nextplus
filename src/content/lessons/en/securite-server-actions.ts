import type { LessonContent } from "../types";

export const securiteServerActions: LessonContent = {
  slug: "securite-server-actions",
  mentalModel:
    "A Server Action is an HTTP endpoint — anyone can call it directly. It must therefore check **itself**: who is calling (session), what they can do (authorization), and that the data is valid (Zod). Next.js handles CSRF automatically for Server Actions, but nothing else. Defense in depth applies: each action is its own gatekeeper.",
  sections: [
    {
      title: "A Server Action is a public endpoint",
      body: [
        "A Server Action's code runs server-side, but it can be called by any HTTP POST request — not just from your React form.",
        "An attacker can discover a Server Action's URL (it's in the JavaScript bundle) and call it directly with `fetch` or `curl`.",
        "Consequence: **every** Server Action that reads or modifies data must verify the session and permissions, even if it's only used in a protected page.",
        "This is also why the `data` parameter must always be typed `unknown`, never with the Zod-inferred type. TypeScript types only exist at compile time — at runtime, anyone can send `{ content: null }` or `{ userId: '99' }` regardless of what TypeScript declares. `safeParse` is the only real guarantee.",
      ],
    },
    {
      title: "Session verification",
      body: [
        "The first line of a Server Action that touches user data: verify the session with `auth()`.",
        "If `session` is `null`, return immediately with an error — never continue without a session when the action requires one.",
        "Retrieve `session.user.id` for database operations — never trust a `userId` coming from form data.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/actions/notes.ts
"use server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { noteSchema } from "@/lib/validations/note"

type ActionResult = { success: true } | { success: false; errors: Record<string, string[]> }

export async function createNote(
  _prev: ActionResult,
  data: unknown
): Promise<ActionResult> {
  // 1. Session check — ALWAYS first
  const session = await auth()
  if (!session?.user?.id) {
    return { success: false, errors: { _form: ["Sign in required"] } }
  }

  // 2. Data validation
  const result = noteSchema.safeParse(data)
  if (!result.success) {
    return { success: false, errors: result.error.flatten().fieldErrors }
  }

  // 3. Mutation with session ID — never from the form
  await prisma.note.create({
    data: {
      ...result.data,
      userId: session.user.id, // ← from session, not from data
    },
  })

  return { success: true }
}`,
      },
    },
    {
      title: "Authorization check (ownership)",
      body: [
        "Verifying the session isn't enough — an authenticated user can only modify **their own** resources.",
        "Before any modification, fetch the resource from the database and verify that `resource.userId === session.user.id`.",
        "Never build an `UPDATE` query with `WHERE id = X AND userId = Y` without prior verification — return an explicit error if the resource doesn't belong to the user.",
      ],
      codeExample: {
        language: "ts",
        code: `export async function deleteNote(
  _prev: ActionResult,
  noteId: string
): Promise<ActionResult> {
  const session = await auth()
  if (!session?.user?.id) {
    return { success: false, errors: { _form: ["Sign in required"] } }
  }

  // Ownership check before deletion
  const note = await prisma.note.findUnique({ where: { id: noteId } })

  if (!note) {
    return { success: false, errors: { _form: ["Note not found"] } }
  }

  // The logged-in user can only delete their own notes
  if (note.userId !== session.user.id) {
    return { success: false, errors: { _form: ["Not authorized"] } }
  }

  await prisma.note.delete({ where: { id: noteId } })
  return { success: true }
}`,
      },
    },
    {
      title: "CSRF — what Next.js handles automatically",
      body: [
        "Next.js Server Actions include automatic CSRF protection: Next.js verifies that the request comes from the same origin as the application.",
        "Concretely, Next.js checks the `Origin` header to ensure the request doesn't come from another site (cross-site attack).",
        "This protection is active by default — no configuration needed. It doesn't replace session and authorization checks, but protects against malicious forms from other origins.",
      ],
      codeExample: {
        language: "ts",
        code: `// Next.js automatically handles CSRF verification for Server Actions
// No manual CSRF token needed, unlike classic API Routes

// What Next.js checks automatically:
// ✓ Origin header matches the app's domain
// ✓ The request uses POST (not GET)

// What you must always handle yourself:
// ✓ Session verification (auth())
// ✓ Authorization check (userId === session.user.id)
// ✓ Data validation (zodSchema.safeParse)`,
      },
    },
    {
      title: "Rate limiting",
      body: [
        "Without rate limiting, a Server Action can be called thousands of times per second — brute force attack on a login, spam on a contact form.",
        "Simple solution: Upstash Rate Limit (serverless Redis) or a rate limiting middleware using `next/headers` to read the IP.",
        "For sensitive actions (login, account creation, email sending), always limit calls per IP per time window.",
      ],
      codeExample: {
        language: "ts",
        code: `// Example with @upstash/ratelimit + @upstash/redis
import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"
import { headers } from "next/headers"

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(5, "1 m"), // 5 calls / minute
})

export async function login(
  _prev: ActionResult,
  data: unknown
): Promise<ActionResult> {
  // Rate limiting on IP
  const ip = (await headers()).get("x-forwarded-for") ?? "unknown"
  const { success: allowed } = await ratelimit.limit(ip)

  if (!allowed) {
    return {
      success: false,
      errors: { _form: ["Too many attempts. Try again in 1 minute."] },
    }
  }

  // Rest of login logic...
  const result = loginSchema.safeParse(data)
  // ...
}`,
      },
    },
  ],
  commonMistakes: [
    "Typing the `data` parameter with the Zod-inferred type (`z.infer<typeof schema>`) — this gives a false sense of security. Types don't exist at runtime: a caller can send anything. Always use `data: unknown` + `safeParse`.",
    "Trusting a `userId` coming from the form — always read the ID from `session.user.id`.",
    "Checking the session in the component but not in the Server Action — the component is client-side, the action can be called directly.",
    "Assuming Next.js's CSRF protection is enough — it protects against cross-origin requests, not against direct calls from an authenticated attacker.",
    "Not checking ownership before a modification — a user can modify another user's data by sending a different ID.",
    "Putting the session check at the end of the action — put it first to short-circuit as early as possible.",
  ],
  bestPractices: [
    "Canonical order in each action: session → authorization → Zod validation → mutation.",
    "Never trust IDs coming from form data for mutations — use `session.user.id`.",
    "For sensitive actions (login, sign-up), add rate limiting by IP.",
    "Return the same error message for 'not found' and 'not authorized' — avoid revealing whether a resource exists.",
    "Log unauthorized access attempts to detect suspicious behavior.",
  ],
  whenToUse: [
    "Session check: in every Server Action that reads or writes user-related data.",
    "Ownership check: before any modification or deletion of a resource.",
    "Rate limiting: for sensitive actions (authentication, email sending, account creation).",
  ],
  exercise: {
    prompt:
      "Create a Server Action `updateNote(_prev, { noteId, content })` in `src/actions/notes.ts`. It should: verify the session, validate the data with Zod (`noteId: z.string().cuid()`, `content: z.string().min(1).max(5000)`), fetch the note from the database, verify that `note.userId === session.user.id` (return `_form: ['Not authorized']` otherwise), then update the note. Return `{ success: true }` or `{ success: false, errors }`.",
    correction: [
      "Check `session?.user?.id` first.",
      "Validate with `updateNoteSchema.safeParse({ noteId, content })`.",
      "Fetch the note with `prisma.note.findUnique({ where: { id: noteId } })`.",
      "Compare `note.userId !== session.user.id` and return `{ _form: ['Not authorized'] }` if different.",
      "Call `prisma.note.update({ where: { id: noteId }, data: { content } })` only if everything is valid.",
    ],
  },
  quiz: [
    {
      id: "trust-userid",
      question:
        "An edit form sends `{ noteId, content, userId }` to a Server Action. Should we use the received `userId` for the update?",
      options: [
        "Yes — the form is in a page protected by middleware",
        "Yes — the userId is validated by Zod",
        "No — always use `session.user.id` from `auth()`, never a value coming from the client",
        "Yes if the user is an administrator",
      ],
      correctOptionIndex: 2,
      explanation:
        "Anyone can modify the `userId` value in a request — even from a protected page, developer tools allow manipulating sent data. The only reliable source for the user's identity is `session.user.id` returned by `auth()` server-side.",
    },
    {
      id: "csrf-protection",
      question: "Does Next.js automatically protect Server Actions against CSRF attacks?",
      options: [
        "No — you need to implement a CSRF token manually",
        "Yes — Next.js checks the Origin header to reject cross-origin requests",
        "Yes — Next.js encrypts all Server Actions",
        "Partially — only for forms with `<form action={action}>`",
      ],
      correctOptionIndex: 1,
      explanation:
        "Next.js automatically checks the `Origin` header on Server Action requests. If the request comes from a different origin (classic CSRF attack from another site), it's rejected. But this doesn't protect against direct calls from an attacker from the same origin or from tools like `curl`.",
    },
    {
      id: "ownership-check",
      question:
        "An authenticated user sends `noteId = '123'` to a delete action. What should the action do?",
      options: [
        "Delete the note `WHERE id = '123'` directly — the user is authenticated",
        "Fetch the note, verify `note.userId === session.user.id`, then delete only if true",
        "Validate that `noteId` is a valid CUID with Zod, then delete",
        "Check the user's role in the session",
      ],
      correctOptionIndex: 1,
      explanation:
        "An authenticated user can send any `noteId` — including one belonging to someone else. The action must fetch the resource from the database and compare `note.userId` with `session.user.id` before authorizing the deletion.",
    },
    {
      id: "security-order",
      question: "In what order should checks be performed in a Server Action?",
      options: [
        "Zod validation → session → authorization → mutation",
        "Mutation → session → Zod validation",
        "Session → authorization → Zod validation → mutation",
        "Order doesn't matter as long as all checks are present",
      ],
      correctOptionIndex: 2,
      explanation:
        "Session first: short-circuit as early as possible for unauthenticated users. Authorization next: verify rights before processing data. Zod validation: ensure data is well-formed. Mutation last: only if everything is validated. This order minimizes wasted work and follows the fail-fast principle.",
    },
  ],
  checklist: [
    {
      id: "session-first",
      text: "My first instruction in every Server Action that touches data is `const session = await auth()` followed by an immediate return if `null`.",
    },
    {
      id: "no-trust-client-id",
      text: "I never use a `userId` or other identifier coming from form data — only `session.user.id`.",
    },
    {
      id: "ownership-check",
      text: "Before any modification or deletion, I fetch the resource and verify `resource.userId === session.user.id`.",
    },
    {
      id: "csrf-awareness",
      text: "I know Next.js handles CSRF automatically for Server Actions, but session verification is still mandatory.",
    },
    {
      id: "canonical-order",
      text: "I apply the canonical order: session → authorization → validation → mutation.",
    },
  ],
};
