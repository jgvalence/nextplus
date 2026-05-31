import type { LessonContent } from "../types";

export const middlewareNextjs: LessonContent = {
  slug: "middleware-nextjs",
  mentalModel:
    "Next.js middleware (`middleware.ts` at the root) runs **before** each request matching the `matcher`. It can redirect, rewrite, or modify the response. To protect routes: check the session in the middleware and redirect to `/login` if absent. It's the most efficient layer since it short-circuits before the page even starts rendering.",
  sections: [
    {
      title: "Where and when middleware runs",
      body: [
        "`middleware.ts` placed at the project root (or in `src/`) runs on Next.js's Edge infrastructure — before the page or API Route is rendered.",
        "It intercepts all requests matching the `matcher`. Configure the matcher precisely — don't run middleware on images, favicon, and static files.",
        "Middleware can: redirect (`NextResponse.redirect`), rewrite the URL (`NextResponse.rewrite`), modify headers, or pass through (`NextResponse.next`).",
      ],
    },
    {
      title: "Protecting routes with Auth.js v5",
      body: [
        "Auth.js v5 exports an `auth` function usable directly as middleware. It verifies the JWT token and exposes the session.",
        "If the session is absent and the route is protected, redirect to the login page.",
        "Two common patterns: `auth` as direct middleware (all routes), or `auth` wrapped in a custom function for fine-grained control.",
      ],
      codeExample: {
        language: "ts",
        code: `// middleware.ts (at root or in src/)
import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export default auth((req) => {
  const { nextUrl, auth: session } = req

  // Public routes — always accessible
  const isPublicRoute =
    nextUrl.pathname.startsWith("/login") ||
    nextUrl.pathname.startsWith("/register") ||
    nextUrl.pathname === "/"

  // If not signed in and protected route → redirect to login
  if (!session && !isPublicRoute) {
    const loginUrl = new URL("/login", nextUrl.origin)
    loginUrl.searchParams.set("callbackUrl", nextUrl.pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
})

// Matcher: only app routes (not static files)
export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
}`,
      },
    },
    {
      title: "The matcher — configuring intercepted routes",
      body: [
        "`config.matcher` is an array of patterns that defines which routes the middleware runs on. Only matching requests go through the middleware.",
        "Explicitly exclude `_next/static`, `_next/image`, `api/auth`, and static file extensions (`.ico`, `.png`, `.svg`) to avoid intercepting assets.",
        "You can also use multiple patterns or explicit routes: `['/dashboard/:path*', '/settings/:path*']`.",
      ],
      codeExample: {
        language: "ts",
        code: `// Broad matcher — all routes except assets
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}

// Precise matcher — only protected routes
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/settings/:path*",
    "/admin/:path*",
    "/api/(?!auth).*", // API routes except /api/auth
  ],
}

// Matcher with internationalization
export const config = {
  matcher: [
    "/(fr|en)/(dashboard|settings|profile)/:path*",
  ],
}`,
      },
    },
    {
      title: "Redirect with callbackUrl",
      body: [
        "When redirecting to `/login`, pass the requested URL as a `callbackUrl` parameter. After login, redirect to that URL.",
        "Auth.js v5 handles `callbackUrl` automatically if you use its login page. For a custom page, read `searchParams.callbackUrl` and redirect after `signIn()`.",
        "Validate `callbackUrl` to avoid redirects to external URLs (open redirect vulnerability).",
      ],
      codeExample: {
        language: "ts",
        code: `// middleware.ts — add callbackUrl
if (!session && !isPublicRoute) {
  const loginUrl = new URL(\`/\${locale}/login\`, nextUrl.origin)
  loginUrl.searchParams.set("callbackUrl", nextUrl.pathname)
  return NextResponse.redirect(loginUrl)
}

// Login page — read and validate callbackUrl
"use client"
import { useSearchParams, useRouter } from "next/navigation"
import { signIn } from "next-auth/react"

function LoginForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const callbackUrl = searchParams.get("callbackUrl")

  async function handleLogin(credentials: LoginData) {
    const result = await signIn("credentials", { redirect: false, ...credentials })
    if (result?.ok) {
      // Validate callbackUrl is internal before redirecting
      const safeCallback = callbackUrl?.startsWith("/") ? callbackUrl : "/dashboard"
      router.push(safeCallback)
    }
  }
}`,
      },
    },
    {
      title: "Middleware and internationalization",
      body: [
        "Middleware is the ideal place to detect the language and redirect to the localized route. Read `Accept-Language` or a cookie to choose the locale.",
        "In this project, middleware can combine locale detection AND route protection in a single pass.",
        "Order of operations: locale detection → session check → redirect if necessary.",
      ],
      codeExample: {
        language: "ts",
        code: `import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"
import { locales, defaultLocale } from "@/i18n/locales"

export default auth((req) => {
  const { nextUrl, auth: session } = req
  const pathname = nextUrl.pathname

  // Detect locale from URL
  const pathnameLocale = locales.find(
    (locale) => pathname.startsWith(\`/\${locale}/\`) || pathname === \`/\${locale}\`
  )

  // Redirect to default locale if absent
  if (!pathnameLocale) {
    return NextResponse.redirect(
      new URL(\`/\${defaultLocale}\${pathname}\`, nextUrl.origin)
    )
  }

  // Session check on protected routes
  const isProtected = pathname.includes("/dashboard") || pathname.includes("/settings")
  if (!session && isProtected) {
    return NextResponse.redirect(
      new URL(\`/\${pathnameLocale}/login\`, nextUrl.origin)
    )
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/((?!_next|api/auth|.*\\..*).*)"],
}`,
      },
    },
  ],
  commonMistakes: [
    "Not configuring the `matcher` — middleware runs on all requests including images and static assets, degrading performance.",
    "Making Prisma requests in middleware — middleware runs on the Edge runtime that doesn't have access to the Node.js APIs Prisma needs. Use JWT to verify the session.",
    "Forgetting to exclude `/api/auth` from the matcher with Auth.js — OAuth callbacks go through this route and would be intercepted.",
    "Not validating `callbackUrl` — a malicious external URL can cause a redirect outside the site (open redirect).",
  ],
  bestPractices: [
    "Keep middleware lightweight: no database queries, no complex business logic — only JWT verification.",
    "Configure the `matcher` precisely to exclude all static assets.",
    "Combine route protection with locale detection in a single middleware.",
    "Validate `callbackUrl` so it starts with `/` before using it for a redirect.",
  ],
  whenToUse: [
    "Route protection: redirect to `/login` if the session is absent.",
    "Locale detection and redirect to the localized route.",
    "Modifying response headers (CSP, CORS, etc.).",
    "A/B testing: rewrite to different page versions based on a cookie.",
  ],
  whenToAvoid: [
    "For operations requiring database access — use Server Components or Server Actions.",
    "For complex authorization logic — check permissions in Server Components or Server Actions.",
  ],
  exercise: {
    prompt:
      "Configure middleware in `middleware.ts` for this project. It should: 1) only run on app routes (not assets), 2) redirect to `/{lang}/login` if the session is absent and the route contains `/dashboard` or `/settings`, 3) pass `callbackUrl` as a redirect parameter. Use `auth` from `@/lib/auth` as middleware.",
    correction: [
      "Export `export default auth((req) => { ... })` from `middleware.ts`.",
      "Extract the locale from `req.nextUrl.pathname` (first segment).",
      "Check `!req.auth && (pathname.includes('/dashboard') || pathname.includes('/settings'))`.",
      "Build `loginUrl = new URL('/${locale}/login', origin)` and add `callbackUrl`.",
      "Configure `export const config = { matcher: ['/((?!_next|api/auth|.*\\..*).*)'] }`.",
    ],
  },
  quiz: [
    {
      id: "middleware-runtime",
      question: "Why can't you call Prisma in Next.js middleware?",
      options: [
        "Prisma isn't installed in the middleware",
        "Middleware runs on the Edge runtime which doesn't support the Node.js APIs Prisma needs",
        "Middleware runs too early, before Prisma is initialized",
        "Prisma doesn't support serverless environments",
      ],
      correctOptionIndex: 1,
      explanation:
        "Middleware runs on Next.js's Edge runtime (V8 isolates), which doesn't have access to full Node.js APIs like `fs`, `net`, or database drivers. Prisma requires Node.js. The JWT session can be verified without a database call — Auth.js stores the necessary info in the token.",
    },
    {
      id: "matcher-importance",
      question: "Why is it important to configure the middleware `matcher`?",
      options: [
        "To improve security by limiting accessible routes",
        "To prevent middleware from running on static assets, which would degrade performance",
        "The matcher is optional — middleware works without it",
        "To allow middleware to read cookies",
      ],
      correctOptionIndex: 1,
      explanation:
        "Without a matcher, middleware runs on every request — including images, fonts, and all static assets. This multiplies unnecessary calls. With a well-configured matcher, only app routes go through the middleware.",
    },
    {
      id: "callback-url-security",
      question: "Why must you validate `callbackUrl` before using it for a redirect?",
      options: [
        "To verify the page exists in the database",
        "To prevent open redirect attacks — a malicious external URL could redirect to a phishing site",
        "Because Next.js automatically encodes incorrect URLs",
        "To optimize navigation performance",
      ],
      correctOptionIndex: 1,
      explanation:
        "An open redirect attack constructs a link `mysite.com/login?callbackUrl=https://phishing.com` so the user is redirected to a malicious site after logging in. Validating that `callbackUrl` starts with `/` (relative URL) prevents any external redirect.",
    },
  ],
  checklist: [
    {
      id: "know-middleware-placement",
      text: "My `middleware.ts` is at the root (or `src/`) and uses `auth` from Auth.js as the main function.",
    },
    {
      id: "know-matcher",
      text: "My `config.matcher` excludes static assets and `/api/auth` to only process app routes.",
    },
    {
      id: "know-no-prisma",
      text: "I don't make Prisma requests in middleware — I only verify the JWT.",
    },
    {
      id: "know-callbackurl",
      text: "I pass `callbackUrl` to the login page and validate it (starts with `/`) before using it.",
    },
  ],
};
