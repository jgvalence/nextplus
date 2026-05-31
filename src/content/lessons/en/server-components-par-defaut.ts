import type { LessonContent } from "../types";

export const serverComponentsByDefault: LessonContent = {
  slug: "server-components-par-defaut",
  mentalModel:
    "In the App Router, the server is the natural starting point: keep components on the server unless a client need requires otherwise.",
  sections: [
    {
      title: "Why it helps",
      body: [
        "Server Components can read data directly from a database or service without exposing secrets to the browser.",
        "Their code is not part of the JavaScript bundle sent to the client: they disappear after rendering and leave only HTML.",
        "They can be `async` and use `await` directly, without `useEffect` or loading state to manage.",
      ],
    },
    {
      title: "Realistic example",
      body: [
        "A page that lists modules can call Prisma directly inside the component and render the result without any client-side logic.",
      ],
      codeExample: {
        language: "tsx",
        code: `// src/app/[lang]/modules/page.tsx
import { prisma } from "@/lib/prisma"

export default async function ModulesPage() {
  const modules = await prisma.module.findMany({
    orderBy: { position: "asc" },
  })

  return (
    <ul>
      {modules.map((mod) => (
        <li key={mod.id}>{mod.title}</li>
      ))}
    </ul>
  )
}`,
      },
    },
    {
      title: "Parallel fetching with `Promise.all`",
      body: [
        "If a component needs several independent pieces of data, sequential `await` calls create a waterfall: each call waits for the previous one to finish.",
        "Firing all calls simultaneously with `Promise.all` reduces total wait time to the slowest call.",
        "Use this pattern whenever the pieces of data are independent of each other.",
      ],
      codeExample: {
        language: "tsx",
        code: `// Avoid: calls run in sequence (waterfall)
export default async function DashboardPage() {
  const user     = await prisma.user.findUnique({ where: { id: userId } }) // 50ms
  const modules  = await prisma.module.findMany()                           // 40ms
  const progress = await prisma.userProgress.findMany({ where: { userId } }) // 30ms
  // Total: ~120ms — each call waits for the previous
}

// Prefer: calls fire in parallel
export default async function DashboardPage() {
  const [user, modules, progress] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.module.findMany(),
    prisma.userProgress.findMany({ where: { userId } }),
  ])
  // Total: ~50ms — limited only by the slowest call
}`,
      },
    },
    {
      title: "What you cannot do on the server",
      body: [
        "Client-side state, effect, or navigation hooks like `useState`, `useEffect`, or `useRouter` only work in Client Components.",
        "Event handlers like `onClick` cannot be attached directly in a Server Component.",
        "Browser APIs (`window`, `document`, `localStorage`) are not available on the server.",
      ],
    },
  ],
  commonMistakes: [
    "Adding `\"use client\"` to an entire page by reflex when only a small interactive piece needs it.",
    "Using Prisma in a Client Component, which would expose raw data and secrets to the browser.",
    "Calling a REST API in a Server Component when a direct Prisma query would be simpler and safer.",
  ],
  bestPractices: [
    "Start with a Server Component and only add `\"use client\"` when a real interactive need arises.",
    "Read data as close as possible to where it is displayed.",
    "Extract the interactive part into a dedicated child component instead of making the entire parent a client.",
  ],
  whenToUse: [
    "To display data read from a database, file, or external API.",
    "For pages or sections with no direct interactivity.",
    "To keep data access secrets on the server.",
  ],
  whenToAvoid: [
    "As soon as a client-side state, effect, or navigation hook like `useState`, `useEffect`, or `useRouter` is needed in this component.",
    "As soon as a user event (`onClick`, `onChange`) must be handled in this component.",
  ],
  exercise: {
    prompt:
      "You have a `/modules` page that displays a list of modules and a `Refresh` button that reloads the data client-side. Which part can stay as a Server Component? Which part must become a Client Component?",
    correction: [
      "The module list can stay a Server Component: it reads data and renders HTML.",
      "The `Refresh` button must be a Client Component if it triggers a client-side reload — for example with `router.refresh()`.",
      "The clean solution: extract only the button into a `RefreshButton` component with `\"use client\"`, and leave the page and the list on the server.",
    ],
  },
  quiz: [
    {
      id: "default-component-type",
      question: "What is the default component type in the App Router?",
      options: [
        "Client Component",
        "Server Component",
        "Hybrid Component",
        "Static Component",
      ],
      correctOptionIndex: 1,
      explanation:
        "In the App Router, all components are Server Components by default. You opt into the client with `\"use client\"`.",
    },
    {
      id: "use-state-requirement",
      question: "What must you add to a file to use `useState`?",
      options: [
        '`"use server"` at the top',
        '`"use client"` at the top',
        'A `"use state"` directive',
        "Nothing — `useState` works in Server Components too",
      ],
      correctOptionIndex: 1,
      explanation:
        "`useState` is a client-only hook. Adding `\"use client\"` tells Next.js to include this component in the browser bundle.",
    },
    {
      id: "server-component-advantage",
      question: "Which of these is an advantage of Server Components?",
      options: [
        "They can handle user events like `onClick`",
        "Their code is not sent to the browser",
        "They support `localStorage` access",
        "They run in the browser after hydration",
      ],
      correctOptionIndex: 1,
      explanation:
        "Server Components render to HTML on the server and their code is not included in the client bundle, reducing JavaScript sent to the browser.",
    },
  ],
  checklist: [
    {
      id: "explain-server-default",
      text: "I know why a component can stay server-side by default.",
    },
    {
      id: "keep-prisma-server-side",
      text: "I know Prisma belongs on the server.",
    },
    {
      id: "identify-real-client-need",
      text: "I can identify a case that really needs the client.",
    },
    {
      id: "use-async-server-component",
      text: "I know how to write an async Server Component that reads data.",
    },
  ],
  resources: [
    "Next.js docs — Server Components",
    "Next.js docs — Data fetching patterns",
  ],
};
