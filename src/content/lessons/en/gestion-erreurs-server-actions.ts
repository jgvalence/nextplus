import type { LessonContent } from "../types";

export const gestionErreursServerActions: LessonContent = {
  slug: "gestion-erreurs-server-actions",
  mentalModel:
    "A Server Action always returns a structured object: `{ success, data, errors }`. It never `throws` to the client. `useActionState(action, initialState)` exposes this return in `state` and `isPending` for loading state. Validation errors (Zod) and business errors (email already taken) are distinguished by their key: `errors.field` for fields, `errors._form` for global errors.",
  sections: [
    {
      title: "Why not throw from a Server Action",
      body: [
        "When a Server Action throws an uncaught error, Next.js displays the nearest `error.tsx` boundary — a blank error page, not a message inside the form.",
        "For validation or business errors (invalid form, email already in use), you want to return the message to the user **inside** the form — not redirect to an error page.",
        "The rule: `throw` only for truly unexpected and unrecoverable errors (database outage, missing environment variable). For everything else, return an error object.",
      ],
    },
    {
      title: "The shape of a Server Action return value",
      body: [
        "Recommended convention: a Server Action returns `{ success: true, data? }` on success or `{ success: false, errors }` on failure.",
        "`errors` is an object whose keys are field names (`email`, `password`) or `_form` for global errors (access denied, quota exceeded).",
        "Explicitly type the return with `Promise<ActionResult>` — TypeScript ensures all code paths return the right type.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/actions/register.ts
"use server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { registerSchema } from "@/lib/validations/register"

type ActionResult =
  | { success: true }
  | { success: false; errors: Record<string, string[]> }

export async function registerUser(
  _prev: ActionResult,
  data: unknown
): Promise<ActionResult> {
  // 1. Zod validation
  const result = registerSchema.safeParse(data)
  if (!result.success) {
    return { success: false, errors: result.error.flatten().fieldErrors }
  }

  // 2. Business rule: unique email
  const existing = await prisma.user.findUnique({
    where: { email: result.data.email },
  })
  if (existing) {
    return {
      success: false,
      errors: { email: ["This email is already in use"] },
    }
  }

  // 3. Mutation
  await prisma.user.create({ data: result.data })
  return { success: true }
}`,
      },
    },
    {
      title: "useActionState — surfacing the result in the UI",
      body: [
        "`useActionState(action, initialState)` is a React hook that wraps a Server Action. It returns `[state, dispatch, isPending]`.",
        "`state` is the last return value from the action — initially `initialState`, then updated after each call.",
        "`isPending` is `true` while the action is running — useful for disabling the button and showing a spinner.",
        "The action signature must accept the previous state as its first parameter (`_prev`), since `useActionState` always passes it.",
      ],
      codeExample: {
        language: "tsx",
        code: `"use client"
import { useActionState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { registerUser } from "@/actions/register"
import { registerSchema, type RegisterData } from "@/lib/validations/register"

type ActionResult =
  | { success: true }
  | { success: false; errors: Record<string, string[]> }

const INITIAL: ActionResult = { success: false, errors: {} }

export function RegisterForm() {
  const [state, dispatch, isPending] = useActionState(registerUser, INITIAL)

  const { register, handleSubmit, formState: { errors }, reset } = useForm<RegisterData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: "", password: "", name: "" },
  })

  useEffect(() => {
    if (state.success) reset()
  }, [state.success, reset])

  return (
    <form onSubmit={handleSubmit(data => dispatch(data))}>
      {/* Global error */}
      {"errors" in state && state.errors._form && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {state.errors._form[0]}
        </div>
      )}

      {/* Email field */}
      <div>
        <input {...register("email")} type="email" />
        {(errors.email || ("errors" in state && state.errors.email)) && (
          <p className="text-sm text-destructive">
            {errors.email?.message ?? state.errors?.email?.[0]}
          </p>
        )}
      </div>

      <button type="submit" disabled={isPending}>
        {isPending ? "Registering..." : "Sign up"}
      </button>

      {state.success && (
        <p className="text-sm text-green-600">Account created successfully!</p>
      )}
    </form>
  )
}`,
      },
    },
    {
      title: "Distinguishing validation errors from business errors",
      body: [
        "Zod validation errors (`result.error.flatten().fieldErrors`) concern the shape of data: missing field, invalid format. They occur before even touching the database.",
        "Business errors concern application rules: email already taken, quota exceeded, unauthorized action. They occur after validation.",
        "Both types use the same `{ errors }` return format — which simplifies client-side display. The difference is in the message, not the structure.",
      ],
      codeExample: {
        language: "ts",
        code: `export async function createPost(
  _prev: ActionResult,
  data: unknown
): Promise<ActionResult> {
  const session = await auth()
  if (!session) {
    // Access error — _form key
    return { success: false, errors: { _form: ["Sign in required"] } }
  }

  const result = postSchema.safeParse(data)
  if (!result.success) {
    // Zod errors — keys = field names
    return { success: false, errors: result.error.flatten().fieldErrors }
  }

  const postsCount = await prisma.post.count({ where: { userId: session.user.id } })
  if (postsCount >= 10) {
    // Business rule — _form key
    return { success: false, errors: { _form: ["10 article limit reached"] } }
  }

  await prisma.post.create({ data: { ...result.data, userId: session.user.id } })
  return { success: true }
}`,
      },
    },
    {
      title: "Redirecting after success",
      body: [
        "To redirect after a successful action, use Next.js's `redirect()` inside the Server Action — it throws a special error that Next.js intercepts.",
        "Important: `redirect()` must not be inside a `try/catch` block — the error it throws would be caught. Call it after the mutation, outside any `catch` block.",
        "Client-side alternative: detect `state.success` in a `useEffect` and call `router.push()`.",
      ],
      codeExample: {
        language: "ts",
        code: `import { redirect } from "next/navigation"

export async function createPost(
  _prev: ActionResult,
  data: unknown
): Promise<ActionResult> {
  const result = postSchema.safeParse(data)
  if (!result.success) {
    return { success: false, errors: result.error.flatten().fieldErrors }
  }

  const post = await prisma.post.create({ data: result.data })

  // redirect() throws an internal error — do not put in try/catch
  redirect(\`/posts/\${post.id}\`)
  // TypeScript requires an explicit return even though redirect() never returns
}`,
      },
    },
  ],
  commonMistakes: [
    "Returning a string or boolean from a Server Action instead of a structured object — impossible to display per-field errors.",
    "Putting `redirect()` in a `try/catch` — Next.js's internal error is caught and the redirect never happens.",
    "Forgetting the `_prev` parameter in the action signature used with `useActionState` — the hook always passes the previous state first.",
    "Displaying `JSON.stringify(state.errors)` in the UI — always read the specific field key (`state.errors.email?.[0]`).",
    "Using `throw new Error()` to return validation errors — this triggers the Next.js error boundary instead of showing the message in the form.",
  ],
  bestPractices: [
    "Always type the Server Action return with `Promise<ActionResult>` — TypeScript verifies exhaustiveness.",
    "Use `_form` as the key for errors not tied to a specific field.",
    "Keep the initial state (`INITIAL`) in a constant outside the component to avoid recreating it on every render.",
    "Clearly separate validation errors (Zod) from business errors in the code — even if they share the same return format.",
  ],
  exercise: {
    prompt:
      "Create a Server Action `updateUsername(_prev, data)` in `src/actions/profile.ts`. It should: verify the session (return `_form: ['Not authenticated']` if absent), validate that `username` is a 3–20 character string (Zod), check that the name isn't already taken in the database (return `username: ['Name already taken']`), then update the user. Return `{ success: true }` or `{ success: false, errors }`. Then create a `UsernameForm` component using `useActionState` that displays errors under the field.",
    correction: [
      "Define `type ActionResult = { success: true } | { success: false; errors: Record<string, string[]> }`.",
      "Sign the action `async function updateUsername(_prev: ActionResult, data: unknown): Promise<ActionResult>`.",
      "Call `auth()`, then `usernameSchema.safeParse(data)`, then check uniqueness in the database.",
      "In the component, `const [state, dispatch, isPending] = useActionState(updateUsername, { success: false, errors: {} })`.",
      "Display `state.errors?.username?.[0]` under the field and `state.errors?._form?.[0]` in a global banner.",
    ],
  },
  quiz: [
    {
      id: "throw-vs-return",
      question: "When should you `throw` from a Server Action rather than returning `{ errors }`?",
      options: [
        "For all errors — `throw` is simpler",
        "Only for Zod validation errors",
        "For unrecoverable errors (DB outage, missing config) — never for validation or business errors",
        "When the component doesn't use `useActionState`",
      ],
      correctOptionIndex: 2,
      explanation:
        "`throw` triggers the nearest `error.tsx` boundary — an error page, not a message in the form. For errors the user can fix (invalid field, email already taken), return `{ errors }` that surfaces in `state` via `useActionState`.",
    },
    {
      id: "useactionstate-signature",
      question: "Why must the Server Action used with `useActionState` have `_prev` as its first parameter?",
      options: [
        "It's a style convention — `_prev` can be named anything",
        "`useActionState` always passes the previous state as the first argument to the action",
        "Next.js automatically injects session data into `_prev`",
        "This lets React memoize the action between renders",
      ],
      correctOptionIndex: 1,
      explanation:
        "`useActionState` calls the action with `(previousState, ...args)`. If you omit `_prev`, form data arrives in the wrong parameter. The underscore (`_prev`) signals by convention that this parameter is received but not used in the function body.",
    },
    {
      id: "redirect-in-action",
      question: "Why must `redirect()` not be placed in a `try/catch` block?",
      options: [
        "`redirect()` is not available in Server Actions",
        "`redirect()` throws an internal error that Next.js intercepts — a `catch` would catch it before Next.js",
        "It would cause an infinite redirect loop",
        "`redirect()` is synchronous and cannot be in async code",
      ],
      correctOptionIndex: 1,
      explanation:
        "`redirect()` works by throwing a special error (`NEXT_REDIRECT`) that Next.js intercepts to trigger the redirect. If it's inside a `try/catch`, the `catch` catches it before Next.js and the redirect never happens. Always call `redirect()` after the mutation, outside any `catch` block.",
    },
  ],
  checklist: [
    {
      id: "return-not-throw",
      text: "My Server Actions return `{ success: false, errors }` for validation and business errors — they never `throw` to the client.",
    },
    {
      id: "typed-return",
      text: "I explicitly type my Server Action returns with `Promise<ActionResult>`.",
    },
    {
      id: "form-key",
      text: "I use the `_form` key for global errors not tied to a specific field.",
    },
    {
      id: "useactionstate-usage",
      text: "I use `useActionState` to expose `state`, `dispatch`, and `isPending` in my form components.",
    },
    {
      id: "redirect-outside-catch",
      text: "I place `redirect()` after the mutation, outside any `try/catch` block.",
    },
  ],
};
