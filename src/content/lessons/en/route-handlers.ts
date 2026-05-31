import type { LessonContent } from "../types";

export const routeHandlers: LessonContent = {
  slug: "route-handlers",
  mentalModel:
    "A Route Handler is a `route.ts` file inside `app/` that exports functions named after HTTP methods (`GET`, `POST`, `PUT`, `DELETE`…). It returns a standard Web `Response`. It's the App Router's API Route. Key difference from Server Actions: Route Handlers return an HTTP response (JSON, binary, stream), Server Actions return a TypeScript value.",
  sections: [
    {
      title: "route.ts — anatomy of a Route Handler",
      body: [
        "A `route.ts` file placed at `app/api/posts/route.ts` responds to `GET /api/posts` and `POST /api/posts` based on the exported functions.",
        "Each function receives a standard Web `Request` object and returns a `Response` — or `NextResponse` to access Next.js helpers.",
        "Constraint: a route can't have both a `page.tsx` and a `route.ts` at the same path — they conflict.",
      ],
      codeExample: {
        language: "ts",
        code: `// app/api/posts/route.ts
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

// GET /api/posts
export async function GET() {
  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
  })
  return NextResponse.json(posts)
}

// POST /api/posts
export async function POST(request: Request) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  const body = await request.json()
  const post = await prisma.post.create({
    data: { ...body, userId: session.user.id },
  })
  return NextResponse.json(post, { status: 201 })
}`,
      },
    },
    {
      title: "Route params and query params",
      body: [
        "For a dynamic route `app/api/posts/[id]/route.ts`, the second argument of each handler is an object `{ params: Promise<{ id: string }> }`.",
        "Query params are read from `request.url` via `new URL(request.url).searchParams`.",
        "Always validate params with Zod before using them — they're external data.",
      ],
      codeExample: {
        language: "ts",
        code: `// app/api/posts/[id]/route.ts
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

type Params = { params: Promise<{ id: string }> }

// GET /api/posts/123
export async function GET(request: Request, { params }: Params) {
  const { id } = await params

  const post = await prisma.post.findUnique({ where: { id } })
  if (!post) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 })
  }
  return NextResponse.json(post)
}

// DELETE /api/posts/123
export async function DELETE(request: Request, { params }: Params) {
  const { id } = await params
  await prisma.post.delete({ where: { id } })
  return new Response(null, { status: 204 })
}

// GET /api/posts?page=2&limit=10
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const page = z.coerce.number().min(1).default(1).parse(searchParams.get("page"))
  const limit = z.coerce.number().min(1).max(50).default(10).parse(searchParams.get("limit"))

  const posts = await prisma.post.findMany({
    skip: (page - 1) * limit,
    take: limit,
  })
  return NextResponse.json({ posts, page, limit })
}`,
      },
    },
    {
      title: "Route Handler vs Server Action — when to choose",
      body: [
        "**Server Action**: mutation from a React form, UI-triggered operation, result displayed in the component. No public URL.",
        "**Route Handler**: data consumed by `useQuery` (TanStack Query), external webhook (Stripe, GitHub), non-JSON response (PDF, image, CSV), public or mobile API.",
        "The practical rule: if the consumer is a React component, prefer a Server Action. If the consumer is `fetch`/TanStack Query or an external service, use a Route Handler.",
      ],
      codeExample: {
        language: "ts",
        code: `// ✅ Server Action — mutation from a form, result in the component
// src/actions/notes.ts
"use server"
export async function createNote(_prev: ActionResult, data: unknown) {
  // No URL, called directly from the component
  const result = noteSchema.safeParse(data)
  if (!result.success) return { errors: result.error.flatten().fieldErrors }
  await prisma.note.create({ data: result.data })
  return { success: true }
}

// ✅ Route Handler — data for TanStack Query (useQuery can't call a SA directly)
// app/api/notes/route.ts
export async function GET() {
  const session = await auth()
  if (!session) return NextResponse.json([], { status: 401 })
  const notes = await prisma.note.findMany({ where: { userId: session.user.id } })
  return NextResponse.json(notes)
}

// Client-side usage with TanStack Query
const { data: notes } = useQuery({
  queryKey: ["notes"],
  queryFn: () => fetch("/api/notes").then(r => r.json()),
})`,
      },
    },
    {
      title: "Returning different response types",
      body: [
        "Route Handlers return a standard Web `Response` — you can send any type: JSON, plain text, binary, stream.",
        "For JSON: `NextResponse.json(data, { status })`. For binary: `new Response(buffer, { headers: { 'Content-Type': '...' } })`.",
        "Response headers let you control cache, CORS, MIME type, etc.",
      ],
      codeExample: {
        language: "ts",
        code: `// Return JSON with custom status
return NextResponse.json({ error: "Not found" }, { status: 404 })

// Return plain text
return new Response("OK", { status: 200, headers: { "Content-Type": "text/plain" } })

// Return a CSV
const csv = "name,email\\nAlice,alice@example.com"
return new Response(csv, {
  headers: {
    "Content-Type": "text/csv",
    "Content-Disposition": 'attachment; filename="export.csv"',
  },
})

// Webhook — read the raw body (not .json())
export async function POST(request: Request) {
  const rawBody = await request.text() // raw body to verify the signature
  const signature = request.headers.get("x-webhook-signature")
  // verify signature with webhook secret...
  return new Response("OK")
}`,
      },
    },
    {
      title: "Caching and revalidation",
      body: [
        "By default, `GET` Route Handlers are not cached in Next.js 15. To enable static caching, export `export const dynamic = 'force-static'`.",
        "To invalidate a Route Handler's cache from a Server Action: `revalidatePath('/api/posts')` or `revalidateTag('posts')`.",
        "Add HTTP cache headers to control browser and CDN caching: `Cache-Control: s-maxage=60, stale-while-revalidate`.",
      ],
      codeExample: {
        language: "ts",
        code: `// app/api/posts/route.ts

// Force dynamic rendering (default in Next.js 15)
export const dynamic = "force-dynamic"

// Or enable static caching (rebuild needed to update)
export const dynamic = "force-static"

// Revalidation with tags
export async function GET() {
  const posts = await prisma.post.findMany()
  return NextResponse.json(posts, {
    headers: {
      // Tell browser and CDN to cache for 60s
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=30",
    },
  })
}

// In a Server Action — invalidate the Route Handler cache
import { revalidatePath } from "next/cache"

export async function createPost(data: unknown) {
  "use server"
  await prisma.post.create({ data })
  revalidatePath("/api/posts") // invalidates the GET /api/posts cache
}`,
      },
    },
  ],
  commonMistakes: [
    "Creating a `page.tsx` and a `route.ts` in the same folder — Next.js rejects the combination.",
    "Forgetting to check the session in a Route Handler — like Server Actions, they're public endpoints.",
    "Using `request.json()` for a webhook — read the raw body with `request.text()` to verify the signature.",
    "Calling a Route Handler from a Server Action — use Prisma directly instead.",
    "Not validating query params and route params with Zod before using them.",
  ],
  bestPractices: [
    "Organize Route Handlers in `app/api/` to distinguish them from pages.",
    "Always check the session first, before any operation.",
    "Validate incoming data (body, params, query) with Zod.",
    "Return appropriate HTTP status codes: 200 (OK), 201 (Created), 400 (Bad Request), 401 (Unauthorized), 404 (Not Found), 409 (Conflict).",
    "Prefer Server Actions for mutations from React components — keep Route Handlers for cases that need a URL.",
  ],
  whenToUse: [
    "Exposing data to TanStack Query's `useQuery` (`useQuery` can't call a Server Action directly).",
    "Receiving webhooks from external services (Stripe, GitHub, SendGrid).",
    "Returning files or streams: CSV, generated PDF, images.",
    "Building an API consumed by a mobile app or third-party service.",
  ],
  whenToAvoid: [
    "For mutations from React forms — use Server Actions.",
    "For reads in Server Components — call Prisma directly.",
    "To call other Server Actions — Server Actions are called directly.",
  ],
  exercise: {
    prompt:
      "Create a Route Handler `GET /api/lessons` in `app/api/lessons/route.ts` that returns the list of lessons for the logged-in user with their completion status. Check the session, fetch lessons with Prisma including `UserProgress`, and return `{ slug, title, completed: boolean }[]`. Handle the unauthenticated case with a 401.",
    correction: [
      "Check `const session = await auth()` — return `NextResponse.json([], { status: 401 })` if null.",
      "Fetch lessons: `prisma.lesson.findMany({ include: { progresses: { where: { userId: session.user.id } } } })`.",
      "Map over lessons: `{ slug, title, completed: lesson.progresses.length > 0 }`.",
      "Return `NextResponse.json(lessons)`.",
    ],
  },
  quiz: [
    {
      id: "route-vs-action",
      question:
        "You use TanStack Query's `useQuery` to display a list of notes. Which approach is correct?",
      options: [
        "Call a Server Action directly in `queryFn`",
        "Create a `GET /api/notes` Route Handler and call it with `fetch` in `queryFn`",
        "Use `getServerSideProps` to pass data to the Client Component",
        "Put notes in a Zustand store and initialize them on mount",
      ],
      correctOptionIndex: 1,
      explanation:
        "`useQuery` needs a `queryFn` that returns a promise — typically a `fetch`. Server Actions return TypeScript values, not HTTP Responses. For client-side reads with TanStack Query, creating a `GET` Route Handler that returns JSON is the correct approach.",
    },
    {
      id: "route-conflict",
      question: "Can you have both a `page.tsx` and a `route.ts` in the same `app/posts/` folder?",
      options: [
        "Yes — `page.tsx` handles navigation, `route.ts` handles API requests",
        "No — Next.js rejects the combination, they conflict on the same URL",
        "Yes, but you need to configure the matcher in `next.config.ts`",
        "Yes, but only for POST and PUT methods",
      ],
      correctOptionIndex: 1,
      explanation:
        "Both `page.tsx` and `route.ts` respond to the same URL (`/posts`). Next.js doesn't allow them to coexist in the same folder — you must choose one or the other. To have both a page AND an API, place the Route Handler in a subfolder: `app/api/posts/route.ts` responds to `/api/posts`.",
    },
    {
      id: "webhook-body",
      question: "For a Stripe webhook, why use `request.text()` instead of `request.json()`?",
      options: [
        "Stripe sends text, not JSON",
        "To verify the HMAC signature on the raw body — `.json()` parses and may alter the representation",
        "`request.json()` is slower than `request.text()`",
        "To avoid errors if the JSON is malformed",
      ],
      correctOptionIndex: 1,
      explanation:
        "Webhook signature verification (Stripe, GitHub…) calculates an HMAC on the **exact raw body** as received. Calling `.json()` parses then re-serializes, which can alter the representation (whitespace, key order). Reading with `.text()` preserves the body byte-for-byte so the signature matches.",
    },
    {
      id: "status-codes",
      question: "Which HTTP status should you return when a resource is created successfully?",
      options: [
        "200 OK — standard success",
        "201 Created — resource created successfully",
        "204 No Content — successful operation without response body",
        "202 Accepted — operation in progress",
      ],
      correctOptionIndex: 1,
      explanation:
        "201 Created is the semantically correct status for a successful creation (POST). 200 OK is for a read or update. 204 No Content is right for a deletion (DELETE with no response body). Using the right HTTP status helps clients (and developers) understand the operation result.",
    },
  ],
  checklist: [
    {
      id: "know-route-anatomy",
      text: "I know how to create a `route.ts` with `GET`, `POST`, `DELETE` functions that return a `Response` or `NextResponse`.",
    },
    {
      id: "know-when-route",
      text: "I choose a Route Handler when the consumer is `fetch`/TanStack Query or an external service, and a Server Action for UI mutations.",
    },
    {
      id: "know-params",
      text: "I read dynamic params from the handler's second argument and query params from `new URL(request.url).searchParams`.",
    },
    {
      id: "know-auth-route",
      text: "I always check the session in a Route Handler before any operation — it's a public endpoint.",
    },
    {
      id: "know-status-codes",
      text: "I return appropriate HTTP status codes: 201 for creation, 401 for unauthenticated, 404 for not found.",
    },
  ],
};
