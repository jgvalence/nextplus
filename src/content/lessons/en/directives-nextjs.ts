import type { LessonContent } from "../types";

export const nextjsDirectives: LessonContent = {
  slug: "directives-nextjs",
  mentalModel:
    "`\"use client\"` defines where client code starts; `\"use server\"` marks code that must remain executable on the server.",
  sections: [
    {
      title: "`\"use client\"` — the interactive boundary",
      body: [
        "`\"use client\"` at the top of a file signals that this module and everything it imports are part of the JavaScript bundle sent to the browser.",
        "This does not mean the component is never rendered on the server: Next.js renders it as HTML on first load (SSR), then hydrates it on the client.",
        "The difference from a Server Component: the JavaScript code stays present in the browser and can react to user interactions.",
      ],
      codeExample: {
        language: "tsx",
        code: `"use client" // ← must be the first line, before any imports

import { useState } from "react"

export function Counter() {
  const [count, setCount] = useState(0)
  return <button onClick={() => setCount(count + 1)}>{count}</button>
}`,
      },
    },
    {
      title: "`\"use server\"` — Server Actions",
      body: [
        "`\"use server\"` at the top of a file marks all exported functions as Server Actions.",
        "Placed inside an async function, it marks only that function as a Server Action.",
        "A Server Action is called from the client but always executes on the server: it can access Prisma, the session, or secrets.",
        "Next.js automatically generates the HTTP mechanism that lets the client invoke the Server Action.",
      ],
      codeExample: {
        language: "ts",
        code: `"use server" // ← every exported function in this file is a Server Action

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function markLessonComplete(lessonId: string) {
  const session = await auth()
  if (!session?.user?.id) return { error: "Not authenticated" }

  await prisma.progress.upsert({
    where: { userId_lessonId: { userId: session.user.id, lessonId } },
    create: { userId: session.user.id, lessonId, completedAt: new Date() },
    update: { completedAt: new Date() },
  })

  return { success: true }
}`,
      },
    },
    {
      title: "What not to confuse",
      body: [
        "`\"use client\"` does not disable server rendering: the component is rendered as HTML on first load, then hydrated.",
        "`\"use server\"` does not automatically make a mutation safe: data validation and session checks remain required.",
        "A file cannot have both directives at the same time.",
      ],
    },
  ],
  commonMistakes: [
    "Thinking `\"use client\"` means the component never runs on the server.",
    "Thinking `\"use server\"` automatically protects data without checking the session.",
    "Forgetting to place the directive on the very first line of the file, before any imports.",
    "Putting `\"use server\"` on a React component instead of an async function.",
  ],
  bestPractices: [
    "Group Server Actions in dedicated files (`src/actions/`) to keep components clean.",
    "Always validate inputs in a Server Action, even if the client form already validates.",
    "Choose the directive based on the real need, not by habit.",
  ],
  whenToUse: [
    "`\"use client\"`: when the component needs interactivity, hooks, or browser APIs.",
    "`\"use server\"`: when a function must execute on the server and be callable from a Client Component.",
  ],
  whenToAvoid: [
    "Do not use `\"use client\"` on a component that has no interactive needs.",
    "Do not use `\"use server\"` as a substitute for real validation and authorization.",
  ],
  exercise: {
    prompt:
      "A sign-up form has an email field and a password field. The submit button calls a `createAccount` function. Which directive would you use for the form component? And for the `createAccount` function? Why?",
    correction: [
      "The form component uses `\"use client\"`: it manages field state, visual validations, and the `onSubmit` handler.",
      "The `createAccount` function lives in a separate file with `\"use server\"`: it validates data server-side with Zod, hashes the password, and creates the user in the database.",
      "This separation keeps hashing and user creation on the server. Server-side validation is still required because client-side validation can be bypassed.",
    ],
  },
  quiz: [
    {
      id: "use-client-ssr",
      question:
        'Does `"use client"` prevent the component from being rendered on the server?',
      options: [
        "Yes — it runs only in the browser",
        "No — Next.js still renders it as HTML on first load, then hydrates it",
        "Only for pages, not for child components",
        "Yes, unless `ssr: true` is explicitly set",
      ],
      correctOptionIndex: 1,
      explanation:
        '`"use client"` does not disable server rendering. The component is rendered as HTML on first load (SSR), then hydrated on the client so it can react to interactions.',
    },
    {
      id: "use-server-safety",
      question:
        'Does `"use server"` automatically make a mutation safe from unauthorized access?',
      options: [
        "Yes — server-side functions are always protected",
        "No — input validation and session checks are still required",
        "Only for POST requests",
        "Yes, if the function is inside `src/actions/`",
      ],
      correctOptionIndex: 1,
      explanation:
        'A Server Action is an HTTP endpoint. `"use server"` only marks it as server-executable. You must still validate inputs and check the session to protect against forged requests.',
    },
    {
      id: "directive-placement",
      question: "Where must the directive be placed in the file?",
      options: [
        "After all imports",
        "Before any imports, on the very first line",
        "Anywhere in the file",
        "Inside the exported function",
      ],
      correctOptionIndex: 1,
      explanation:
        "The directive must be the first statement of the file, before any import. Placing it elsewhere will cause it to be ignored or trigger a build error.",
    },
  ],
  checklist: [
    {
      id: "explain-both-directives",
      text: "I can explain both directives in my own words.",
    },
    {
      id: "ssr-still-happens-use-client",
      text: "I know that `\"use client\"` does not prevent the initial server render.",
    },
    {
      id: "protect-server-action-entrypoints",
      text: "I know a Server Action remains an entry point that must be protected.",
    },
    {
      id: "avoid-directive-by-habit",
      text: "I do not choose directives by habit.",
    },
  ],
  resources: [
    "Next.js docs — use client directive",
    "Next.js docs — use server directive",
    "Next.js docs — Server Actions and mutations",
  ],
};
