import type { LessonContent } from "../types";

export const appRouterIntroduction: LessonContent = {
  slug: "app-router-introduction",
  mentalModel:
    "The App Router organizes a Next.js application around route segments and special files. Folders describe the URL; files such as `page.tsx`, `layout.tsx`, `loading.tsx`, and `error.tsx` describe what happens at that segment.",
  sections: [
    {
      title: "The problem the App Router solves",
      body: [
        "A web application grows quickly: pages, layouts, loading states, errors, metadata, and data access all need to stay easy to locate.",
        "The App Router keeps those responsibilities close to the relevant route instead of scattering them across unrelated parts of the codebase.",
      ],
    },
    {
      title: "Key idea",
      body: [
        "Folders define the URL structure.",
        "Special files define the behavior of a route segment.",
        "A folder alone does not create a visible page. A route becomes public when it contains a `page.tsx` or `route.ts` file.",
      ],
    },
    {
      title: "Minimal example",
      body: [
        "`src/app/page.tsx` renders `/`.",
        "`src/app/modules/page.tsx` renders `/modules`.",
        "`src/app/modules/[moduleSlug]/page.tsx` renders a dynamic route such as `/modules/app-router`.",
      ],
      codeExample: {
        language: "tsx",
        code: `// src/app/modules/[moduleSlug]/page.tsx
export default async function ModulePage({
  params,
}: {
  params: Promise<{ moduleSlug: string }>
}) {
  const { moduleSlug } = await params

  return <h1>{moduleSlug}</h1>
}`,
      },
    },
    {
      title: "Realistic example in this project",
      body: [
        "This project already uses that structure: `/en/modules` lists modules, `/en/modules/app-router` displays a module, and `/en/modules/app-router/app-router-introduction` displays a lesson.",
        "The route is readable directly from the folder tree, which helps both learning and maintenance.",
      ],
    },
  ],
  commonMistakes: [
    "Thinking that a folder automatically creates an accessible page.",
    "Confusing a folder name with the actual content rendered by the route.",
    "Creating a very deep route hierarchy without a real need, then losing readability.",
  ],
  bestPractices: [
    "Name URL segments with stable, understandable terms.",
    "Keep files related to a route near that route when it improves readability.",
    "Use dynamic routes for repeated entities such as modules, lessons, or articles.",
  ],
  whenToUse: [
    "To organize a modern Next.js application with the App Router.",
    "When several routes share structure or behavior.",
    "When you want the file tree to explain the user journey naturally.",
  ],
  whenToAvoid: [
    "Avoid creating segments only to organize code without thinking about the resulting URL.",
    "Avoid multiplying nested segments when a simpler route is enough.",
  ],
  exercise: {
    prompt:
      "Imagine a course section with `/modules`, a detail page `/modules/app-router`, and a lesson `/modules/app-router/layouts-et-pages`. Which folders and `page.tsx` files would you create inside `app/`?",
    correction: [
      "`app/modules/page.tsx` for `/modules`.",
      "`app/modules/[moduleSlug]/page.tsx` for module details.",
      "`app/modules/[moduleSlug]/[lessonSlug]/page.tsx` for lessons.",
      "Dynamic segments avoid creating one manual folder per module or lesson.",
    ],
  },
  quiz: [
    {
      id: "folder-vs-page",
      question: "What does a folder alone create in the App Router?",
      options: [
        "A visible page accessible to users",
        "A route segment (not yet a public page)",
        "A layout wrapping all child routes",
        "A dynamic route for the entire application",
      ],
      correctOptionIndex: 1,
      explanation:
        "A folder alone creates a route segment. A `page.tsx` file inside it is needed to make a URL publicly accessible.",
    },
    {
      id: "file-makes-route-accessible",
      question: "Which file makes a route segment publicly accessible?",
      options: ["`route.tsx`", "`segment.tsx`", "`page.tsx`", "`index.tsx`"],
      correctOptionIndex: 2,
      explanation:
        "In the App Router, `page.tsx` (or `route.ts` for API routes) is the file that exposes a segment to visitors.",
    },
    {
      id: "dynamic-route-purpose",
      question: "When is a dynamic route like `[slug]` appropriate?",
      options: [
        "When a single page needs conditional rendering",
        "When many similar entities share the same page shape",
        "When a route should be private",
        "When a route needs its own layout",
      ],
      correctOptionIndex: 1,
      explanation:
        "Dynamic segments like `[moduleSlug]` or `[lessonSlug]` are designed for many similar entities — articles, users, products — that share the same component structure.",
    },
  ],
  checklist: [
    {
      id: "distinguish-route-segment-from-page",
      text: "I can distinguish a route segment from a visible page.",
    },
    {
      id: "explain-page-file-role",
      text: "I can explain the role of `page.tsx`.",
    },
    {
      id: "infer-app-structure-from-url",
      text: "I can read a URL and infer its likely structure inside `app/`.",
    },
    {
      id: "choose-dynamic-route-when-needed",
      text: "I know when a dynamic route is better than hand-written routes.",
    },
  ],
  resources: [
    "Next.js docs — Project structure",
    "Next.js docs — Layouts and pages",
  ],
};
