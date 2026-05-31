import type { LessonContent } from "../types";

export const clientBoundary: LessonContent = {
  slug: "frontiere-client",
  mentalModel:
    "Extract only the interactive part into a dedicated component — the rest of the page stays server-side and keeps direct access to Prisma.",
  sections: [
    {
      title: "When to use it",
      body: [
        "A component that uses `useState`, `useEffect`, events (`onClick`, `onChange`), or browser APIs (`window`, `localStorage`) must run on the client.",
        "The `\"use client\"` directive goes on the very first line of the file, before any imports.",
        "Every module imported by a Client Component also becomes client-side, even without the directive.",
      ],
    },
    {
      title: "The isolation technique",
      body: [
        "Instead of putting `\"use client\"` on an entire page, extract only the interactive part into a dedicated component.",
        "The page stays a Server Component. It imports the small client component and passes it the data it needs via props.",
      ],
      codeExample: {
        language: "tsx",
        code: `// Avoid: the entire page becomes client
"use client"
import { useState } from "react"
import { prisma } from "@/lib/prisma" // not possible on the client

export default function LessonPage() { ... }

// Prefer: only the interactive button is client
// src/components/lesson-completion-toggle.tsx
"use client"
import { useTransition } from "react"
import { updateLessonCompletion } from "@/actions/progress"

export function LessonCompletionToggle({
  lessonSlug,
  completed,
  labels,
}: {
  lessonSlug: string
  completed: boolean
  labels: {
    markComplete: string
    completed: string
  }
}) {
  const [isPending, startTransition] = useTransition()

  function toggleCompletion() {
    startTransition(async () => {
      await updateLessonCompletion({
        lessonSlug,
        completed: !completed,
      })
    })
  }

  return (
    <button type="button" onClick={toggleCompletion} disabled={isPending}>
      {completed ? labels.completed : labels.markComplete}
    </button>
  )
}

// src/app/[lang]/modules/[moduleSlug]/[lessonSlug]/page.tsx
// Server Component — no "use client"
import { notFound } from "next/navigation"
import { LessonCompletionToggle } from "@/components/lesson-completion-toggle"
import { getLessonWithModule } from "@/services/modules"
import { getLessonCompletionStatus } from "@/services/progress"
import { auth } from "@/lib/auth"

export default async function LessonPage(
  { params }: {
    params: Promise<{
      lang: string
      moduleSlug: string
      lessonSlug: string
    }>
  }
) {
  const { lang, lessonSlug } = await params
  const session = await auth()
  const lesson = getLessonWithModule(lang, lessonSlug)

  if (!lesson) notFound()

  const completed = session?.user?.id
    ? await getLessonCompletionStatus(session.user.id, lesson.slug)
    : false

  return (
    <div>
      <h1>{lesson.title}</h1>
      <LessonCompletionToggle
        lessonSlug={lesson.slug}
        completed={completed}
        labels={{
          markComplete: "Mark as completed",
          completed: "Lesson completed",
        }}
      />
    </div>
  )
}`,
      },
    },
    {
      title: "Third-party libraries and providers",
      body: [
        "Many popular libraries use browser APIs or React context — they do not support Server Components and require `\"use client\"`.",
        "The standard pattern is to wrap them in a dedicated component marked `\"use client\"` and place that wrapper in the layout rather than in individual pages.",
        "This way the library is initialised once on the client side, and child pages remain Server Components.",
      ],
      codeExample: {
        language: "tsx",
        code: `// src/components/providers.tsx
"use client"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ThemeProvider } from "next-themes"
import { useState } from "react"

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient())

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="system">
        {children}
      </ThemeProvider>
    </QueryClientProvider>
  )
}

// src/app/[lang]/layout.tsx — Server Component, no "use client"
import { Providers } from "@/components/providers"

export default function LocaleLayout({ children }: { children: React.ReactNode }) {
  return <Providers>{children}</Providers>
}`,
      },
    },
    {
      title: "What crosses the boundary",
      body: [
        "A Server Component can pass data (props) to a Client Component.",
        "A Client Component cannot import a server module (Prisma, secrets, `\"use server\"`).",
        "However, a Server Component parent can pass another Server Component as `children` to a Client Component. The Client Component receives already-rendered HTML — it has no idea where it came from.",
      ],
      codeExample: {
        language: "tsx",
        code: `// page.tsx — Server Component
import { ClientWrapper } from "./client-wrapper"
import { LessonList } from "./lesson-list"

export default async function Page() {
  return (
    <ClientWrapper>
      <LessonList /> {/* rendered server-side, passed as HTML to the client */}
    </ClientWrapper>
  )
}

// client-wrapper.tsx
"use client"
import { useState } from "react"

export function ClientWrapper({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(true)
  return (
    <div>
      <button onClick={() => setOpen(!open)}>Show / Hide</button>
      {open && children}
    </div>
  )
}

// lesson-list.tsx — normal Server Component, Prisma access works fine
export async function LessonList() {
  const lessons = await prisma.lesson.findMany()
  return <ul>{lessons.map((l) => <li key={l.id}>{l.title}</li>)}</ul>
}`,
      },
    },
  ],
  commonMistakes: [
    "Putting `\"use client\"` at the top of the whole page for convenience when only a small part needs it.",
    "Importing Prisma in a Client Component — this causes an error or exposes sensitive data.",
    "Thinking `\"use client\"` prevents server rendering: the component is still rendered as HTML on first load, then hydrated.",
    "Forgetting that all imports of a Client Component also become client-side.",
  ],
  bestPractices: [
    "Extract interactive parts into dedicated components instead of widening the boundary.",
    "Pass data from the server to the client via props rather than re-fetching on the client.",
    "Name client components clearly to distinguish them visually (e.g. `complete-button.tsx`).",
  ],
  whenToUse: [
    "For any component that uses `useState`, `useEffect`, custom hooks based on them, or browser APIs.",
    "For user event handlers like `onClick` or `onChange`.",
    "For third-party libraries that do not support Server Components.",
  ],
  whenToAvoid: [
    "Avoid if the component only displays static data or reads from a server source.",
    "Avoid widening the boundary to a parent when only a child needs it.",
  ],
  exercise: {
    prompt:
      "You have a lesson page that shows the title, content, and a form to leave a comment. The form has a text field and a submit button with a loading state. Where would you put `\"use client\"`?",
    correction: [
      "Only on the form component (`CommentForm` for example), not on the entire page.",
      "The page stays a Server Component and imports `CommentForm` like any other component.",
      "The lesson title and content remain server-rendered with direct Prisma access.",
      "The form manages its own state locally (`useState` for the text, the loading state) without affecting the rest of the page.",
    ],
  },
  quiz: [
    {
      id: "use-client-placement",
      question:
        "You have a lesson page that shows content and a small completion button. Where should `\"use client\"` go?",
      options: [
        "At the top of the lesson page file",
        "Only on the completion button component",
        "On every file in the project",
        "`\"use client\"` is not needed — buttons work anywhere",
      ],
      correctOptionIndex: 1,
      explanation:
        "Extract only the interactive button into a dedicated Client Component. The page stays a Server Component and keeps direct access to Prisma.",
    },
    {
      id: "client-cannot-import",
      question:
        "What happens if you import Prisma directly in a Client Component?",
      options: [
        "It works normally",
        "Next.js will throw a build error or expose database secrets to the browser",
        "Prisma automatically switches to a browser-compatible mode",
        "The component becomes a Server Component",
      ],
      correctOptionIndex: 1,
      explanation:
        "Prisma contains Node.js-specific code and secrets. Importing it in a Client Component causes a build error and would expose sensitive information.",
    },
    {
      id: "children-pattern",
      question:
        "Can a Server Component pass another Server Component as `children` to a Client Component?",
      options: [
        "No — children of a Client Component must also be Client Components",
        "Yes — the parent renders the child to HTML before passing it",
        "Only if the child uses `\"use client\"` as well",
        "Only via an API Route",
      ],
      correctOptionIndex: 1,
      explanation:
        "A Server Component parent can pass Server Component children to a Client Component. The client receives already-rendered HTML — it never sees the server code.",
    },
  ],
  checklist: [
    {
      id: "name-client-component-reasons",
      text: "I can name several reasons to use a Client Component.",
    },
    {
      id: "keep-client-boundary-small",
      text: "I know how to keep a client boundary small by extracting interactive parts.",
    },
    {
      id: "avoid-sensitive-server-imports",
      text: "I understand that a Client Component must not import sensitive server code.",
    },
    {
      id: "pass-data-via-props",
      text: "I know how to pass data from the server to a Client Component via props.",
    },
  ],
  resources: [
    "Next.js docs — Client Components",
    "Next.js docs — Composition patterns",
  ],
};
