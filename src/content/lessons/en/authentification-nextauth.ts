import type { LessonContent } from "../types";

export const authenticationNextauth: LessonContent = {
  slug: "authentification-nextauth",
  mentalModel:
    "Auth.js v5 centralizes authentication in a single config file (`src/lib/auth.ts`). The `auth()` function gives access to the session anywhere — Server Component, Server Action, Route Handler — without passing props. The session is stored in a signed JWT, so no sessions table in the database is needed by default.",
  sections: [
    {
      title: "How Auth.js v5 works in Next.js",
      body: [
        "Auth.js (formerly NextAuth) integrates with Next.js via a Route Handler at `src/app/api/auth/[...nextauth]/route.ts`. This handler automatically manages the `/api/auth/signin`, `/api/auth/signout`, `/api/auth/callback/[provider]`, and `/api/auth/session` routes.",
        "The config is exported from `src/lib/auth.ts`: `export const { handlers, auth, signIn, signOut } = NextAuth({...})`. These four exports are used throughout the application.",
        "The session is a JWT signed with `AUTH_SECRET`. It never travels in plain text — only data explicitly stored in it is accessible client-side.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/lib/auth.ts
import NextAuth from "next-auth"
import GitHub from "next-auth/providers/github"

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID!,
      clientSecret: process.env.AUTH_GITHUB_SECRET!,
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    jwt({ token, user }) {
      if (user) token.id = user.id
      return token
    },
    session({ session, token }) {
      if (token.id) session.user.id = token.id as string
      return session
    },
  },
})`,
      },
    },
    {
      title: "Route Handler and basic setup",
      body: [
        "The Route Handler simply re-exports `{ GET, POST }` from `handlers`. It contains no logic — everything is in `src/lib/auth.ts`.",
        "Required environment variables: `AUTH_SECRET` (generate with `openssl rand -base64 32`) and the OAuth provider credentials (`AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`).",
        "`AUTH_SECRET` is mandatory in production. Auth.js will refuse to start without it.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/app/api/auth/[...nextauth]/route.ts
import { handlers } from "@/lib/auth"
export const { GET, POST } = handlers`,
      },
    },
    {
      title: "Accessing the session in a Server Component",
      body: [
        "`auth()` is an async function that returns the current session or `null` if the user is not logged in. It can be called directly in any Server Component.",
        "This is the recommended way to personalize a page based on the logged-in user — no props, no Context, no hook.",
        "Note that `auth()` does not redirect automatically — you must handle the redirect manually if the page is protected.",
      ],
      codeExample: {
        language: "tsx",
        code: `// src/app/[lang]/dashboard/page.tsx
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function DashboardPage() {
  const session = await auth()

  if (!session) {
    redirect("/en/login")
  }

  return (
    <div>
      <h1>Hello, {session.user?.name}</h1>
      <p>ID: {session.user?.id}</p>
    </div>
  )
}`,
      },
    },
    {
      title: "Protecting a Server Action",
      body: [
        "Any Server Action that touches user data must check the session first. An unauthenticated user can call a Server Action directly — the component is not a sufficient barrier.",
        "Use `auth()` at the top of the function and return an error (or throw) if the session is missing.",
        "Never trust a `userId` passed from the client — always read the id from `session.user.id` on the server side.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/actions/progress.ts
"use server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function markLessonComplete(lessonSlug: string) {
  const session = await auth()

  if (!session?.user?.id) {
    return { error: "Not authenticated" }
  }

  const userId = session.user.id

  await prisma.userProgress.upsert({
    where: { userId_lessonId: { userId, lessonId: lessonSlug } },
    update: { completedAt: new Date() },
    create: { userId, lessonId: lessonSlug, completedAt: new Date() },
  })

  return { success: true }
}`,
      },
    },
    {
      title: "Sign in and sign out",
      body: [
        "`signIn()` and `signOut()` are Server Actions provided by Auth.js. They can be called from a Server Component (via a `<form>`) or from a Client Component.",
        "Pass the provider name to `signIn` to directly trigger the OAuth flow: `signIn('github')`.",
        "Pass `{ redirectTo: '/en/dashboard' }` to redirect after sign in or sign out.",
      ],
      codeExample: {
        language: "tsx",
        code: `// Inside a Server Component — direct usage
import { signIn, signOut } from "@/lib/auth"

export function LoginButton() {
  return (
    <form
      action={async () => {
        "use server"
        await signIn("github", { redirectTo: "/en/dashboard" })
      }}
    >
      <button type="submit">Sign in with GitHub</button>
    </form>
  )
}

export function LogoutButton() {
  return (
    <form
      action={async () => {
        "use server"
        await signOut({ redirectTo: "/en/login" })
      }}
    >
      <button type="submit">Sign out</button>
    </form>
  )
}`,
      },
    },
    {
      title: "Typing the session with next-auth.d.ts",
      body: [
        "By default, `session.user.id` does not exist in Auth.js types. To add it, declare a type augmentation module in `src/types/next-auth.d.ts`.",
        "This file tells TypeScript that `session.user` contains an `id` field of type `string`, and so does the JWT token.",
        "Without this declaration, TypeScript complains on every access to `session.user.id` — with it, the type is correctly inferred throughout the application.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/types/next-auth.d.ts
import type { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
    } & DefaultSession["user"]
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string
  }
}`,
      },
    },
  ],
  commonMistakes: [
    "Importing `{ auth }` from `next-auth` instead of `@/lib/auth` — Auth.js exports come from the local config file, not from the package directly.",
    "Forgetting to check the session in a Server Action that touches user data — a hidden component is not a protection.",
    "Trusting a `userId` passed from the client — always read the id from `session.user.id` on the server side.",
    "Using the Auth.js v4 API (`getServerSession`, `useSession` without `SessionProvider`) — in v5, `auth()` replaces all of that.",
  ],
  bestPractices: [
    "Centralize everything in `src/lib/auth.ts` — never configure NextAuth in multiple places.",
    "Always check `session?.user?.id` (not just `session`) in Server Actions — the session can exist without `id` if callbacks are not configured correctly.",
    "Store the minimum in the JWT — tokens are sent with every request. Don't put bulky data in them.",
    "Use Next.js `redirect()` to protect a page, not `signIn()` — `signIn()` launches an OAuth flow, `redirect()` sends the user to the login page.",
  ],
  whenToUse: [
    "`auth()`: in any Server Component or Server Action that needs to know the current user.",
    "`signIn()` / `signOut()`: to trigger sign-in or sign-out from a button.",
    "`session.user.id`: as the ownership key in all user-related DB queries.",
  ],
  whenToAvoid: [
    "Don't call `auth()` in a Client Component — it's not possible. On the client, pass the session from a Server Component parent via props, or use `useSession` with a `SessionProvider`.",
    "Don't store sensitive data (API tokens, secrets) in the JWT session — it can be decoded client-side.",
  ],
  exercise: {
    prompt:
      "Create a Server Action `saveNote(lessonSlug: string, content: string)` that saves a personal note. It must: (1) check the session, (2) use `session.user.id` as the ownership key, (3) return a typed error if the user is not logged in, (4) use `upsert` to create or update the note.",
    correction: [
      "`const session = await auth()` first. Return `{ error: 'Not authenticated' }` if `!session?.user?.id`.",
      "Use `prisma.personalNote.upsert({ where: { userId_lessonSlug: { userId: session.user.id, lessonSlug } }, ... })`.",
      "Explicit return type: `Promise<{ success: true } | { error: string }>`.",
      "Call `revalidatePath` after the upsert if the note is displayed on a server page.",
    ],
  },
  quiz: [
    {
      id: "auth-import-source",
      question: "Where should `auth`, `signIn`, and `signOut` be imported from in the application?",
      options: [
        "Directly from `next-auth`",
        "From `next-auth/react`",
        "From `@/lib/auth` (the local config file)",
        "From `next-auth/server`",
      ],
      correctOptionIndex: 2,
      explanation:
        "In Auth.js v5, `NextAuth()` returns the `auth`, `signIn`, `signOut`, and `handlers` functions. These exports come from the config file (`src/lib/auth.ts`), not directly from the package.",
    },
    {
      id: "auth-server-action",
      question: "Why must you always check the session in a Server Action?",
      options: [
        "To avoid a TypeScript error",
        "Because the component displaying the button is not a barrier — a Server Action is accessible directly via HTTP",
        "Because Auth.js does not automatically secure Server Actions",
        "Only if the Server Action modifies admin data",
      ],
      correctOptionIndex: 1,
      explanation:
        "A Server Action is an HTTP POST endpoint. Anyone can call it directly, regardless of what the component shows or hides. The session check is the only reliable barrier.",
    },
    {
      id: "auth-jwt-content",
      question: "What should NOT be stored in the Auth.js session JWT?",
      options: [
        "The user's id",
        "The user's name and email",
        "Secret API tokens or bulky data",
        "The user's role",
      ],
      correctOptionIndex: 2,
      explanation:
        "The JWT is sent in a cookie with every request and can be decoded (not decrypted) client-side. It should only contain non-sensitive, lightweight data. Secrets must never leave the server.",
    },
  ],
  checklist: [
    {
      id: "import-from-lib",
      text: "I import `auth`, `signIn`, `signOut` from `@/lib/auth`, not from `next-auth`.",
    },
    {
      id: "protect-server-action",
      text: "I check `session?.user?.id` first in every Server Action that touches user data.",
    },
    {
      id: "no-client-userid",
      text: "I never use a `userId` passed from the client — I always read from `session.user.id`.",
    },
    {
      id: "type-augmentation",
      text: "I know that `session.user.id` must be declared in `src/types/next-auth.d.ts` to be correctly typed.",
    },
  ],
  resources: [
    "Auth.js v5 Documentation — Next.js integration",
    "Auth.js v5 Documentation — Protecting routes",
    "Auth.js v5 Documentation — Session callbacks",
  ],
};
