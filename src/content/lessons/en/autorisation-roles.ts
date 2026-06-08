import type { LessonContent } from "../types";

export const autorisationRoles: LessonContent = {
  slug: "autorisation-roles",
  mentalModel:
    "**Authentication** answers \"who are you?\" (session, JWT). **Authorization** answers \"what are you allowed to do?\" (roles, ownership). Next.js has no built-in authorization system — you build it in two complementary layers. Middleware blocks route access by role before the page even renders. Server Actions verify role AND resource ownership before every mutation. Both layers are necessary — one does not replace the other.",
  sections: [
    {
      title: "Two distinct questions",
      body: [
        "Authentication and authorization are often confused because they appear in the same place in code, but they answer different questions.",
        "**Authentication**: is this person really who they claim to be? → `auth()` returns `null` if not signed in.",
        "**Authorization**: does this person have the right to perform this action on this resource? → yours to implement.",
        "Checking the session is not enough: a signed-in user doesn't necessarily have the right to do everything. A user may be authenticated but not authorized to access an admin resource, or to edit another user's note.",
      ],
    },
    {
      title: "Adding roles: Prisma + JWT",
      body: [
        "The first step is adding a `role` field to the `User` model in Prisma with an enum.",
        "Then propagate that role into the JWT via the `jwt` callback in `src/lib/auth.ts` — otherwise `session.user.role` will always be `undefined`.",
        "Finally, declare `role` in the `Session` type via `src/types/next-auth.d.ts` so TypeScript recognizes the property.",
      ],
      codeExample: {
        language: "ts",
        code: `// prisma/schema.prisma
enum Role {
  USER
  ADMIN
}

model User {
  id    String  @id @default(cuid())
  email String? @unique
  role  Role    @default(USER)
  // ... other fields
}

// ---

// src/lib/auth.ts — propagate role into JWT
export const { handlers, auth, signIn, signOut } = NextAuth({
  // ...
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        // Read role from database at sign-in
        const dbUser = await prisma.user.findUnique({
          where: { id: user.id },
          select: { role: true },
        })
        token.role = dbUser?.role ?? "USER"
      }
      return token
    },
    session({ session, token }) {
      if (token.id) session.user.id = token.id as string
      if (token.role) session.user.role = token.role as string
      return session
    },
  },
})

// ---

// src/types/next-auth.d.ts — augment Session type
import "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role: "USER" | "ADMIN"
      name?: string | null
      email?: string | null
      image?: string | null
    }
  }
}`,
      },
    },
    {
      title: "Checking a role in middleware",
      body: [
        "Middleware is the most efficient layer for protecting entire routes by role: it short-circuits the request before the page starts rendering.",
        "Access the role via `req.auth?.user?.role` (Auth.js v5 exposes the session in `req.auth` when middleware wraps `auth`).",
        "Middleware protects route access. It does not replace verification in Server Actions — an attacker can still call an action directly without going through the route.",
      ],
      codeExample: {
        language: "ts",
        code: `// middleware.ts
import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"

export default auth((req) => {
  const { nextUrl, auth: session } = req

  // Protect all /admin routes
  if (nextUrl.pathname.startsWith("/admin")) {
    if (!session) {
      return NextResponse.redirect(new URL("/login", nextUrl))
    }
    if (session.user.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/403", nextUrl))
    }
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}`,
      },
    },
    {
      title: "Checking a role in a Server Action",
      body: [
        "Middleware blocks routes, but a Server Action is an HTTP endpoint that can be called directly — even without going through the protected page.",
        "Every sensitive Server Action must verify the role itself, independently of middleware.",
        "The canonical order remains: session → authorization (role) → Zod validation → mutation.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/actions/admin.ts
"use server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

type ActionResult = { success: true } | { success: false; error: string }

export async function deleteLesson(lessonId: string): Promise<ActionResult> {
  // 1. Session
  const session = await auth()
  if (!session?.user?.id) {
    return { success: false, error: "Sign in required" }
  }

  // 2. Role — only an admin can delete a lesson
  if (session.user.role !== "ADMIN") {
    return { success: false, error: "Admin access required" }
  }

  // 3. Mutation
  await prisma.lesson.delete({ where: { id: lessonId } })
  return { success: true }
}`,
      },
    },
    {
      title: "Combining role and ownership",
      body: [
        "Some actions are permitted either because the user is an admin, or because the resource belongs to them. This is the most common pattern for tools with moderation.",
        "The rule: an admin can do everything; a standard user can only act on their own resources.",
        "Extracting this logic into a reusable helper avoids duplicating the `if` in every action.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/lib/auth-utils.ts
import type { Session } from "next-auth"

type OwnedResource = { userId: string }

// Returns true if the user can act on the resource
export function canModify(session: Session, resource: OwnedResource): boolean {
  return (
    session.user.role === "ADMIN" ||
    resource.userId === session.user.id
  )
}

// ---

// src/actions/notes.ts
"use server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { canModify } from "@/lib/auth-utils"

export async function deleteNote(noteId: string) {
  const session = await auth()
  if (!session?.user?.id) {
    return { success: false, error: "Sign in required" }
  }

  const note = await prisma.personalNote.findUnique({
    where: { id: noteId },
  })
  if (!note) {
    return { success: false, error: "Not found" }
  }

  // An admin can delete any note
  // A standard user can only delete their own
  if (!canModify(session, note)) {
    return { success: false, error: "Not authorized" }
  }

  await prisma.personalNote.delete({ where: { id: noteId } })
  return { success: true }
}`,
      },
    },
  ],
  commonMistakes: [
    "Only protecting in middleware and forgetting the check in the Server Action — middleware blocks routes, not direct action calls.",
    "Forgetting to propagate the role in the `jwt` callback — `session.user.role` will remain `undefined` even if the field exists in the database.",
    "Storing the role only in the token without re-reading it from the database at sign-in — if the role changes in the database, the old token keeps the old role until it expires.",
    "Returning different error messages for 'not found' and 'not authorized' — this reveals to an attacker whether the resource exists.",
    "Checking the role client-side to hide a button and assuming that's sufficient — the component is JavaScript; a user can bypass it.",
  ],
  bestPractices: [
    "Two mandatory layers: middleware for routes, Server Action for data.",
    "Always read the role from `session.user.role` (JWT) — never accept it from form data.",
    "Extract `canModify(session, resource)` into `src/lib/auth-utils.ts` to centralize permission logic.",
    "Return the same generic message for 'not found' and 'not authorized' to avoid exposing resource existence.",
    "If a user's role can change without re-login, prefer a database check over reading from the JWT.",
  ],
  exercise: {
    prompt:
      "Create a `requireAdmin(session)` helper in `src/lib/auth-utils.ts` that returns `{ success: false, error: 'Admin access required' }` if the user is not ADMIN, and `null` otherwise. Then use it in a `publishLesson(lessonId: string)` Server Action that sets `published: true` on a lesson. The action must: verify the session, call `requireAdmin`, then update the lesson.",
    correction: [
      "`requireAdmin` checks `session?.user?.role !== 'ADMIN'` and returns the error object if true, otherwise `null`.",
      "`publishLesson` calls `auth()` first.",
      "It calls `requireAdmin(session)` and immediately returns its result if non-null.",
      "It calls `prisma.lesson.update({ where: { id: lessonId }, data: { published: true } })`.",
      "It returns `{ success: true }` on success.",
    ],
  },
  quiz: [
    {
      id: "authz-vs-authn",
      question:
        "Middleware redirects unauthenticated users to `/login`. Is that enough to protect an admin Server Action?",
      options: [
        "Yes — if the user can't access the page, they can't call the action",
        "No — a Server Action is an HTTP endpoint callable directly, without going through the page",
        "Yes — middleware intercepts Server Action calls too",
        "No — but only if the application is exposed on the internet",
      ],
      correctOptionIndex: 1,
      explanation:
        "Middleware protects Next.js routes (pages, layouts). A Server Action is an HTTP POST endpoint with its own URL — anyone can call it with `curl` or `fetch` from outside, without going through the page. Each action must verify session and role itself.",
    },
    {
      id: "role-in-jwt",
      question:
        "You've added `role` to the `User` model in the database. Yet `session.user.role` is `undefined`. What's the likely cause?",
      options: [
        "The `role` field has no default value in Prisma",
        "The role is not propagated in the `jwt` callback in `src/lib/auth.ts`",
        "You need to use the `database` session strategy instead of `jwt`",
        "The `Session` type hasn't been augmented in `next-auth.d.ts`",
      ],
      correctOptionIndex: 1,
      explanation:
        "The JWT is built at sign-in via the `jwt` callback. If you don't add `token.role` there, the session will never have that property even if it exists in the database. Type augmentation in `next-auth.d.ts` is also needed but only for TypeScript — without the callback, the value will be `undefined` at runtime.",
    },
    {
      id: "canmodify-pattern",
      question:
        "An ADMIN user and a standard user both try to delete the same note. With `canModify(session, resource)`, what happens?",
      options: [
        "Both can delete — the session is valid for both",
        "The admin can delete; the standard user cannot because they don't own the note",
        "The admin can delete; the standard user can too if they know the ID",
        "Neither can — `canModify` returns false by default",
      ],
      correctOptionIndex: 1,
      explanation:
        "`canModify` returns `true` if the role is ADMIN (regardless of the owner) OR if `resource.userId === session.user.id`. An admin bypasses the ownership check. A standard user must own the resource.",
    },
  ],
  checklist: [
    {
      id: "two-layers",
      text: "I protect sensitive routes in middleware (role) AND in each relevant Server Action (role + ownership).",
    },
    {
      id: "role-in-jwt-callback",
      text: "The role is propagated in the `jwt` callback in `src/lib/auth.ts` and declared in `src/types/next-auth.d.ts`.",
    },
    {
      id: "no-client-role",
      text: "I never read a role from form data — only from `session.user.role`.",
    },
    {
      id: "canmodify-helper",
      text: "Permission logic (role + ownership) is centralized in a helper, not duplicated in every action.",
    },
    {
      id: "generic-error",
      text: "I return the same message for 'not found' and 'not authorized' to avoid revealing resource existence.",
    },
  ],
};
