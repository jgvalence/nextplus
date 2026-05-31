import type { LessonContent } from "../types";

export const architectureBestPractices: LessonContent = {
  slug: "architecture-bonnes-pratiques",
  mentalModel:
    "Good Next.js architecture follows a simple rule: each layer has a single responsibility. Components display, Server Actions mutate, libs encapsulate utilities. Mixing these roles creates code that is hard to test, debug, and evolve.",
  sections: [
    {
      title: "Application layers",
      body: [
        "A well-structured Next.js application is divided into layers with clear responsibilities. `src/app/` contains routes and layouts — nothing else. `src/components/` contains display components. `src/actions/` contains Server Actions. `src/lib/` contains utilities and clients (Prisma, auth). `src/store/` contains shared UI state.",
        "The essential rule: each layer only depends on the layer below it, never above. A component can call an action, but an action must not depend on a component.",
        "Respecting this separation allows each layer to be tested independently and modified without impacting the others.",
      ],
      codeExample: {
        language: "ts",
        code: `src/
├── app/             // Routes, layouts, pages — display only
├── components/      // Reusable business components
│   └── ui/          // shadcn primitives (do not modify)
├── actions/         // Server Actions — validated mutations
├── lib/             // Utilities: prisma.ts, auth.ts, utils.ts
├── store/           // Zustand — shared UI state
├── i18n/            // Translation dictionaries
├── content/         // Static educational content
└── types/           // Shared global types`,
      },
    },
    {
      title: "Server Components by default",
      body: [
        "Every component is a Server Component by default in the App Router. Add `\"use client\"` only when necessary: `useState`, `useEffect`, event handlers, Web APIs (`localStorage`, `window`).",
        "A Server Component can call Prisma directly, read the file system, call private APIs. It cannot have local state or react to events.",
        "The client boundary (`\"use client\"`) should be placed as low as possible in the tree — on the component that actually needs interactivity, not its parent.",
      ],
      codeExample: {
        language: "tsx",
        code: `// ✅ Server Component — reads DB directly, no "use client"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { FavoriteButton } from "./favorite-button" // Client Component

export async function LessonHeader({ lessonSlug }: { lessonSlug: string }) {
  const session = await auth()
  const lesson = await prisma.lesson.findUnique({ where: { slug: lessonSlug } })

  return (
    <header>
      <h1>{lesson?.title}</h1>
      {/* Only the interactive button is a Client Component */}
      {session && <FavoriteButton lessonSlug={lessonSlug} />}
    </header>
  )
}`,
      },
    },
    {
      title: "Server Actions — systematic validation",
      body: [
        "Every Server Action follows the same pattern: check session, validate inputs with Zod, run mutation, revalidate cache, return typed result.",
        "Use Zod's `safeParse` to return exploitable errors without `throw`. Throwing should be reserved for unexpected system errors.",
        "Explicitly type the return type — `Promise<{ success: true } | { error: string }>` — so the calling component can handle both cases.",
      ],
      codeExample: {
        language: "ts",
        code: `"use server"

import { z } from "zod"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"

const schema = z.object({
  content: z.string().min(1).max(2000),
  lessonSlug: z.string().min(1),
})

export async function saveNote(
  formData: unknown
): Promise<{ success: true } | { error: string }> {
  // 1. Auth
  const session = await auth()
  if (!session?.user?.id) return { error: "Not authenticated" }

  // 2. Validation
  const result = schema.safeParse(formData)
  if (!result.success) return { error: result.error.issues[0].message }

  // 3. Mutation
  const { content, lessonSlug } = result.data
  await prisma.personalNote.upsert({
    where: { userId_lessonSlug: { userId: session.user.id, lessonSlug } },
    update: { content },
    create: { userId: session.user.id, lessonSlug, content },
  })

  // 4. Revalidation
  revalidatePath(\`/en/modules/\${lessonSlug}\`)
  return { success: true }
}`,
      },
    },
    {
      title: "No business logic in components",
      body: [
        "A React component has one responsibility: transform data into JSX. Business logic (calculations, rules, transformations) belongs in actions or utility functions in `lib/`.",
        "A component with complex `if/else` chains, calculations, or Prisma calls is a warning sign. Extract that logic into a testable pure function.",
        "Page components (`page.tsx`) are allowed to call `auth()` and Prisma to fetch initial data — that's their role as the route entry point.",
      ],
      codeExample: {
        language: "tsx",
        code: `// ❌ Business logic inside the component
function ProgressBar({ attempts }: { attempts: QuizAttempt[] }) {
  const bestScore = attempts.reduce((best, a) =>
    a.score / a.total > best ? a.score / a.total : best, 0
  )
  const level = bestScore > 0.8 ? "expert" : bestScore > 0.5 ? "intermediate" : "beginner"
  // ...
}

// ✅ Logic in lib/, component only displays
// src/lib/quiz-utils.ts
export function getBestScore(attempts: QuizAttempt[]) {
  return attempts.reduce((best, a) =>
    a.score / a.total > best ? a.score / a.total : best, 0
  )
}
export function getLevel(score: number) {
  return score > 0.8 ? "expert" : score > 0.5 ? "intermediate" : "beginner"
}

function ProgressBar({ attempts }: { attempts: QuizAttempt[] }) {
  const level = getLevel(getBestScore(attempts))
  // ...
}`,
      },
    },
    {
      title: "Naming and consistency",
      body: [
        "Name files in kebab-case (`lesson-card.tsx`), components in PascalCase (`LessonCard`), utility functions in camelCase (`getBestScore`), Server Actions in camelCase (`saveNote`).",
        "One file = one main export. Avoid barrel files (`index.ts`) except for content indexes — they hide dependencies and slow down the bundler.",
        "Group by business domain, not by technical type. `components/lesson/` with `lesson-card.tsx`, `lesson-header.tsx` is more maintainable than `components/cards/`, `components/headers/`.",
      ],
    },
  ],
  commonMistakes: [
    "Calling Prisma directly from a Client Component — impossible in the browser, and a DB connection leak if it were.",
    "Putting `\"use client\"` on a parent component because a child needs it — unnecessarily raising the client boundary blocks server optimization.",
    "Validating data only on the client — server validation inside the Server Action is mandatory.",
    "Letting pages (`page.tsx`) grow with business logic — pages should remain simple orchestrators.",
  ],
  bestPractices: [
    "Start with Server Component, move to Client Component only when necessary.",
    "One Server Action = auth + Zod validation + mutation + revalidation + typed return — always in that order.",
    "Extract all reusable logic into `src/lib/` as pure functions.",
    "Keep `src/app/` lean: pages fetch data and pass it to components. Nothing more.",
  ],
  whenToUse: [
    "Server Component: displaying data, pages, layouts, composition.",
    "Client Component: interactivity (state, events), Web APIs.",
    "Server Action: any mutation (create, update, delete) server-side.",
    "`lib/`: reusable logic, utilities, clients (Prisma, auth).",
  ],
  whenToAvoid: [
    "Don't call Prisma from a Client Component.",
    "Don't put complex business logic in components — `lib/` is made for that.",
    "Don't create Server Actions for reads — prefer Server Components or `useQuery`.",
  ],
  exercise: {
    prompt:
      "You have a `/modules/[slug]` page that displays the lesson list, the user's progress, and a button to mark a lesson as complete. Describe which layer (page, component, action, lib) handles each responsibility and why.",
    correction: [
      "The `page.tsx`: fetches the session (`auth()`), loads the module data and progress via Prisma. Passes everything via props to components.",
      "`LessonList` component (Server Component): displays the lesson list with their completion state. Receives data via props.",
      "`CompletionToggle` component (Client Component): interactive button with `useState` for optimistic state. Calls the Server Action on click.",
      "Server Action `markLessonComplete`: checks session, validates input, upserts progress, revalidates cache.",
    ],
  },
  quiz: [
    {
      id: "arch-server-component-prisma",
      question: "In which situation is it correct to call Prisma directly?",
      options: [
        "In any React component",
        "In a Client Component with useEffect",
        "In a Server Component or a Server Action",
        "In a custom hook",
      ],
      correctOptionIndex: 2,
      explanation:
        "Prisma runs server-side (Node.js). Only Server Components and Server Actions execute on the server — Client Components and hooks run in the browser and cannot access Prisma.",
    },
    {
      id: "arch-use-client-placement",
      question: "Where should `\"use client\"` be placed to minimize its impact?",
      options: [
        "On the root layout to cover everything",
        "On the page containing the interactive component",
        "On the leaf component that actually needs interactivity",
        "On every component that receives props",
      ],
      correctOptionIndex: 2,
      explanation:
        "The client boundary should be placed as low as possible in the tree. Putting `\"use client\"` on a parent component turns all its children into Client Components, losing server rendering benefits for components that don't need it.",
    },
    {
      id: "arch-server-action-order",
      question: "What is the correct order in a Server Action?",
      options: [
        "Mutation → Validation → Auth → Revalidation",
        "Auth → Validation → Mutation → Revalidation",
        "Validation → Auth → Mutation → Revalidation",
        "Auth → Mutation → Validation → Revalidation",
      ],
      correctOptionIndex: 1,
      explanation:
        "Auth first avoids running expensive validation for an unauthenticated user. Validation before mutation ensures the DB is never touched with invalid data. Revalidation after mutation invalidates the cache with the new data.",
    },
  ],
  checklist: [
    {
      id: "layers",
      text: "I can distinguish the responsibilities of each layer: app/, components/, actions/, lib/, store/.",
    },
    {
      id: "server-first",
      text: "I start with Server Component and only add `\"use client\"` when there is a real need.",
    },
    {
      id: "action-pattern",
      text: "My Server Actions follow the pattern: auth → Zod validation → mutation → revalidation → typed return.",
    },
    {
      id: "no-logic-in-components",
      text: "I don't write business logic in components — it goes in lib/ as pure functions.",
    },
  ],
  resources: [
    "Next.js Documentation — Project Structure",
    "Next.js Documentation — Server and Client Components",
    "Next.js Documentation — Server Actions and Mutations",
  ],
};
