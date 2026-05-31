import type { LessonContent } from "../types";

export const outilsDebugNextjs: LessonContent = {
  slug: "outils-debug-nextjs",
  mentalModel:
    "Debugging a Next.js app requires several layers: React DevTools for the component tree and state, the Network tab for requests and responses, Prisma query logs for SQL queries, and Next.js logs in `--inspect` mode for server-side Node.js. Each tool has its domain — knowing them avoids looking in the wrong place.",
  sections: [
    {
      title: "React DevTools — components and state",
      body: [
        "React DevTools (Chrome/Firefox extension) lets you inspect the component tree, read each component's state and props, and identify re-renders.",
        "The **Components** tab shows the hierarchy. Clicking a component shows its state, props, and used hooks. Hovering highlights it in the page.",
        "The **Profiler** tab records renders and shows which components re-rendered, how many times, and why — essential for identifying performance problems.",
      ],
      codeExample: {
        language: "tsx",
        code: `// Tip: naming components explicitly helps React DevTools
// ❌ Anonymous components — hard to identify in DevTools
export default () => <div>...</div>
const List = ({ items }) => items.map(i => <div key={i.id}>{i.name}</div>)

// ✅ Named components — clearly visible in the DevTools tree
export default function HomePage() { return <div>...</div> }
const ItemList = function ItemList({ items }) {
  return items.map(i => <div key={i.id}>{i.name}</div>)
}

// Tip: displayName for HOC or memo components
const MemoizedList = memo(function ItemList({ items }) { ... })
// Appears as "ItemList" in DevTools, not "Anonymous"`,
      },
    },
    {
      title: "Network tab — inspecting requests",
      body: [
        "The browser DevTools Network tab shows all HTTP requests: API routes, Server Actions, fetches from client components.",
        "For Server Actions: they appear as POST requests to the page's route. Inspect the payload (Payload tab) and the response (Preview tab) to debug.",
        "Filter by type: `Fetch/XHR` for programmatic requests, `Doc` for navigations. Use search to find a specific request.",
      ],
      codeExample: {
        language: "ts",
        code: `// Add logs in Server Actions to see them in server logs
"use server"
export async function createNote(data: unknown) {
  console.log("[createNote] Received data:", data) // visible in the Next.js terminal

  const result = noteSchema.safeParse(data)
  if (!result.success) {
    console.log("[createNote] Validation error:", result.error.flatten())
    return { success: false, errors: result.error.flatten().fieldErrors }
  }

  // Server logs appear in the terminal, not in the browser console
  console.log("[createNote] Validated data:", result.data)
}`,
      },
    },
    {
      title: "Prisma query logs — seeing the generated SQL",
      body: [
        "Enable Prisma logs to see each executed SQL query, its execution time, and parameters. Essential for detecting N+1 queries and slow queries.",
        "Configure in `src/lib/prisma.ts` with `log: ['query', 'warn', 'error']`.",
        "Development only — never enable query logs in production (performance and data confidentiality).",
      ],
      codeExample: {
        language: "ts",
        code: `// src/lib/prisma.ts — enable logs in development
import { PrismaClient } from "@/generated/prisma/client"
import { PrismaLibSQL } from "@prisma/adapter-libsql"
import { createClient } from "@libsql/client"

const globalForPrisma = global as unknown as { prisma: PrismaClient }

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development"
      ? ["query", "warn", "error"]  // SQL logs in dev
      : ["warn", "error"],           // Only errors in prod
  })

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma

// Terminal output:
// prisma:query SELECT "User"."id", "User"."email" FROM "User" WHERE "User"."id" = $1 LIMIT $2 OFFSET $3
// prisma:query   17ms`,
      },
    },
    {
      title: "Debugging Server Components and Actions",
      body: [
        "Server Components and Actions run server-side — their logs are in the **Next.js terminal**, not in the browser console.",
        "`console.log` in a Server Component appears in the development terminal. In production, use a logging service (Vercel logs, Datadog, etc.).",
        "To inspect a complex value server-side, `console.dir(obj, { depth: null })` shows the full object without truncation.",
      ],
      codeExample: {
        language: "ts",
        code: `// Server Component — logs in the terminal
async function UserDashboard({ userId }: { userId: string }) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { notes: true },
  })

  // Visible in the next dev terminal, NOT in the browser console
  console.log("User:", user?.name, "Notes:", user?.notes.length)

  // For deep objects
  console.dir(user, { depth: null })

  return <div>{user?.name}</div>
}

// Tip: environment variable to enable/disable logs
if (process.env.DEBUG === "true") {
  console.log("[DEBUG] Prisma query result:", result)
}`,
      },
    },
    {
      title: "Inspect mode — server-side debugging with breakpoints",
      body: [
        "Launch Next.js with `NODE_OPTIONS='--inspect' npm run dev` to open a Node.js debugging port. Connect from Chrome DevTools (`chrome://inspect`) or VS Code.",
        "Add `debugger;` in server code or set breakpoints in VS Code to pause execution and inspect variables.",
        "VS Code configuration in `.vscode/launch.json` to automatically attach the debugger.",
      ],
      codeExample: {
        language: "json",
        code: `// .vscode/launch.json — debug Next.js server-side
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Next.js: debug server-side",
      "type": "node-terminal",
      "request": "launch",
      "command": "npm run dev",
      "env": { "NODE_OPTIONS": "--inspect" },
      "serverReadyAction": {
        "pattern": "started server on .+, url: (https?://.+)",
        "uriFormat": "%s",
        "action": "debugWithChrome"
      }
    }
  ]
}

// In code — set a programmatic breakpoint
export async function createNote(data: unknown) {
  debugger // Execution stops here if the debugger is attached
  const result = noteSchema.safeParse(data)
}`,
      },
    },
  ],
  commonMistakes: [
    "Looking for Server Component logs in the browser console — they're in the server terminal.",
    "Enabling Prisma query logs in production — performance degradation and data exposure in logs.",
    "Not naming components — the React DevTools tree shows \"Anonymous\" everywhere.",
    "Forgetting to remove `debugger` before committing — execution stops if the debugger is active.",
  ],
  bestPractices: [
    "Name all components explicitly (no anonymous arrow functions as default exports).",
    "Enable Prisma logs only in development with `process.env.NODE_ENV === 'development'`.",
    "Use React DevTools Profiler before optimizing with `useMemo`/`useCallback` — measure before optimizing.",
    "Add `.vscode/launch.json` to the project to facilitate server-side debugging.",
  ],
  whenToUse: [
    "React DevTools Components: debug a component's state, props, and hooks.",
    "React DevTools Profiler: identify components that re-render too often.",
    "Network tab: inspect API requests, Server Actions, headers, and responses.",
    "Prisma logs: identify N+1 queries, slow queries, verify generated SQL.",
    "Node inspect: set server-side breakpoints in Server Actions.",
  ],
  exercise: {
    prompt:
      "Reproduce a debugging situation: in a Server Action `getNotesWithAuthor()`, enable Prisma logs in dev, add a `console.log` with the number of notes returned, and identify whether the query generates an N+1 (one query per note to load the author). Fix by adding `include: { user: true }` to load the author in a single query.",
    correction: [
      "Enable `log: ['query']` in the Prisma client.",
      "Observe in the terminal: if N notes → N+1 queries, it's an N+1.",
      "Fix with `prisma.note.findMany({ include: { user: true } })`.",
      "Verify in the terminal that a single SQL query with JOIN is generated.",
    ],
  },
  quiz: [
    {
      id: "server-component-logs",
      question: "Where do `console.log` calls written in a Server Component appear?",
      options: [
        "In the browser console (DevTools)",
        "In the Next.js terminal (server-side)",
        "In both — Next.js syncs logs",
        "Nowhere — `console.log` is ignored in Server Components",
      ],
      correctOptionIndex: 1,
      explanation:
        "Server Components run server-side. Their logs appear in the terminal where `next dev` (or `next start`) is running — not in the browser console. In production, they appear in the server logs (Vercel, AWS, etc.).",
    },
    {
      id: "n-plus-one",
      question: "What is an N+1 query problem with Prisma and how do you fix it?",
      options: [
        "A query that returns N+1 too many results — fix with `.take(N)`",
        "N queries to load N relations from a list — fix with `include: { relation: true }`",
        "A query that runs N times in a row — fix with `useMemo`",
        "A migration that adds N+1 columns — fix with `prisma migrate reset`",
      ],
      correctOptionIndex: 1,
      explanation:
        "The N+1 problem: if you load 10 posts and access `post.author` without `include`, Prisma executes 1 query for posts + 10 queries for authors = 11 queries. Fix: `prisma.post.findMany({ include: { author: true } })` — a single query with JOIN.",
    },
    {
      id: "prisma-logs-production",
      question: "Why shouldn't you enable Prisma `query` logs in production?",
      options: [
        "Prisma doesn't support logs in production",
        "Performance degradation and potential exposure of sensitive data in logs",
        "Query logs crash the Next.js server",
        "They increase the JavaScript bundle size",
      ],
      correctOptionIndex: 1,
      explanation:
        "Each logged SQL query has a CPU and I/O cost. Under production load, this can degrade performance. Moreover, SQL logs contain parameter values — user data can end up in external logging systems. Limit production logs to `['warn', 'error']`.",
    },
  ],
  checklist: [
    {
      id: "know-devtools",
      text: "I know how to use React DevTools Components to inspect state/props and Profiler to identify costly re-renders.",
    },
    {
      id: "know-server-logs",
      text: "I look for Server Component and Server Action logs in the terminal, not the browser console.",
    },
    {
      id: "know-prisma-logs",
      text: "I enable Prisma logs only in development and use them to detect N+1 queries.",
    },
    {
      id: "know-network-tab",
      text: "I use the Network tab to inspect Server Actions (POST) and their payloads.",
    },
  ],
};
