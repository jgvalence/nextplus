import type { LessonContent } from "../types";

export const revalidationCache: LessonContent = {
  slug: "revalidation-cache",
  mentalModel:
    "After a mutation, pages displaying the changed data must be invalidated in the Next.js cache — that's what `revalidatePath` and `revalidateTag` are for.",
  sections: [
    {
      title: "Why the cache is a problem after a mutation",
      body: [
        "Next.js caches Server Component results to avoid re-running database queries on every visit. That's great for performance, but it means that after a mutation, stale data can remain visible.",
        "Without explicit invalidation, a user who marks a lesson as complete might see their dashboard unchanged until the cache expires.",
        "The two functions to solve this are `revalidatePath` and `revalidateTag`. They are called from a Server Action, right after the mutation.",
      ],
    },
    {
      title: "revalidatePath — invalidate an entire route",
      body: [
        "`revalidatePath(path)` invalidates the cache for a specific route. On the next access, Next.js re-executes the Server Components for that page.",
        "You can target a specific page or a layout with the second argument `'layout'`. `'layout'` invalidates the route AND all its children.",
      ],
      codeExample: {
        language: "ts",
        code: `import { revalidatePath } from "next/cache"

// Invalidate a specific page
revalidatePath("/en/dashboard")

// Invalidate a layout segment and all its children
// (e.g. all pages under /en/modules)
revalidatePath("/en/modules", "layout")

// Invalidate all localized versions of the same page
revalidatePath("/[lang]/dashboard", "page")`,
      },
    },
    {
      title: "revalidateTag — invalidate by tag",
      body: [
        "`revalidateTag` is more precise: you tag `fetch` requests at the source, then invalidate all pages using that tag in a single call.",
        "This avoids listing every route affected by a mutation — you invalidate the data, not the paths.",
      ],
      codeExample: {
        language: "ts",
        code: `// 1. Tag the fetch in a Server Component
const data = await fetch("/api/progress", {
  next: { tags: ["user-progress"] },
})

// 2. Invalidate the tag from the Server Action
import { revalidateTag } from "next/cache"

revalidateTag("user-progress")
// All pages that fetched with this tag are invalidated`,
      },
    },
    {
      title: "Concrete example in a Server Action",
      body: [
        "In this project, `updateLessonCompletion` modifies user progress. Both the dashboard and the lesson page display that progress — both need to be invalidated.",
        "With `revalidatePath`, you target each route. With `revalidateTag`, you centralize invalidation on the `'progress'` tag placed on all relevant fetches.",
      ],
      codeExample: {
        language: "ts",
        code: `"use server"

import { revalidatePath } from "next/cache"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function updateLessonCompletion(input: unknown) {
  // ... validation and mutation ...

  await prisma.userProgress.upsert({ /* ... */ })

  // Invalidate all routes that display progress
  revalidatePath("/[lang]/dashboard", "page")
  revalidatePath("/[lang]/modules/[moduleSlug]/[lessonSlug]", "page")

  return { success: true }
}`,
      },
    },
    {
      title: "revalidatePath or revalidateTag?",
      body: [
        "Use `revalidatePath` when the affected routes are few and stable — it's direct and readable.",
        "Use `revalidateTag` when multiple unrelated pages display the same data, or when the route list might change. Tagging at the fetch level is more robust long-term.",
        "Both approaches are correct. A simple rule: if you're calling `revalidatePath` three or more times in the same action, a tag would be a better fit.",
      ],
    },
  ],
  commonMistakes: [
    "Forgetting invalidation after a mutation — data is written, but the cache keeps returning the old version.",
    "Invalidating `/en/dashboard` but not `/fr/dashboard` in a bilingual app — use `[lang]` as a dynamic segment.",
    "Calling `revalidatePath` with a path that matches no route — no error is thrown, but invalidation never happens.",
    "Confusing `revalidatePath` (invalidates the render cache) with `router.refresh()` (re-fetches the page client-side without a full reload).",
  ],
  bestPractices: [
    "Call `revalidatePath` or `revalidateTag` at the end of the Server Action, after a successful mutation.",
    "Use consistent, reusable tags: `'progress'`, `'favorites'`, `'notes'` rather than ad hoc strings.",
    "In a bilingual app, use dynamic segments (`/[lang]/...`) in `revalidatePath` to cover all locales.",
    "Document tags in a centralized file (`src/lib/cache-tags.ts`) to avoid typos.",
  ],
  whenToUse: [
    "After any database mutation that changes data displayed in a Server Component.",
    "When an external API is updated and its result is cached.",
  ],
  whenToAvoid: [
    "In a Client Component — `revalidatePath` and `revalidateTag` are server functions. Calling them client-side throws an error.",
    "For optimistic updates — managing client state with TanStack Query `invalidateQueries` is better suited.",
  ],
  exercise: {
    prompt:
      "In `src/actions/favorites.ts`, the `toggleFavorite` function modifies user favorites but does not invalidate any cache. Add the appropriate revalidation calls so that the dashboard and lesson page immediately reflect the change.",
    correction: [
      "Import `revalidatePath` from `'next/cache'`.",
      "Call `revalidatePath('/[lang]/dashboard', 'page')` after the mutation.",
      "Call `revalidatePath('/[lang]/modules/[moduleSlug]/[lessonSlug]', 'page')` for the lesson page.",
      "Alternative: tag the relevant fetches with `'favorites'` and call `revalidateTag('favorites')`.",
    ],
  },
  quiz: [
    {
      id: "revalidate-when",
      question:
        "When should you call `revalidatePath` or `revalidateTag` in a Server Action?",
      options: [
        "Before the mutation, to clear the cache upfront",
        "After a successful mutation, to invalidate stale cached data",
        "Only if the page uses `generateStaticParams`",
        "It's not necessary — Next.js invalidates automatically after every Server Action",
      ],
      correctOptionIndex: 1,
      explanation:
        "Invalidation happens after the mutation: you first ensure the data is written to the database, then ask Next.js to regenerate the affected pages on next access.",
    },
    {
      id: "revalidatePath-vs-revalidateTag",
      question:
        "What is the main difference between `revalidatePath` and `revalidateTag`?",
      options: [
        "`revalidatePath` is faster because it targets a single page",
        "`revalidateTag` invalidates by tag placed on a fetch — useful when multiple unrelated routes display the same data",
        "`revalidateTag` only works with API Routes, not Server Components",
        "They are identical — `revalidateTag` is just an alias",
      ],
      correctOptionIndex: 1,
      explanation:
        "`revalidatePath` targets a route. `revalidateTag` targets all pages that used a fetch tagged with that value — more flexible when the same data appears across multiple pages.",
    },
    {
      id: "revalidate-client-component",
      question: "Can you call `revalidatePath` from a Client Component?",
      options: [
        "Yes, if you import it correctly",
        "Yes, but only with `useTransition`",
        "No — it's a server function and must be called from a Server Action or Route Handler",
        "Yes, but only client-side, not during SSR",
      ],
      correctOptionIndex: 2,
      explanation:
        "`revalidatePath` and `revalidateTag` are Next.js server APIs. Calling them in a Client Component throws a runtime error. Revalidation must always go through a Server Action.",
    },
  ],
  checklist: [
    {
      id: "understand-why-cache-needs-revalidation",
      text: "I understand why the Next.js cache must be invalidated after a mutation.",
    },
    {
      id: "know-revalidatePath",
      text: "I know how to use `revalidatePath` to invalidate a specific route.",
    },
    {
      id: "know-revalidateTag",
      text: "I know how to tag a fetch and invalidate with `revalidateTag`.",
    },
    {
      id: "choose-revalidate-strategy",
      text: "I know how to choose between `revalidatePath` and `revalidateTag` based on context.",
    },
    {
      id: "server-only-revalidate",
      text: "I know that `revalidatePath` and `revalidateTag` are server-only functions.",
    },
  ],
  resources: [
    "Next.js docs — revalidatePath",
    "Next.js docs — revalidateTag",
    "Next.js docs — Data fetching and caching",
  ],
};
