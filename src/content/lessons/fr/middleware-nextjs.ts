import type { LessonContent } from "../types";

export const middlewareNextjs: LessonContent = {
  slug: "middleware-nextjs",
  mentalModel:
    "Le middleware Next.js (`middleware.ts` à la racine) s'exécute **avant** chaque requête correspondant au `matcher`. Il peut rediriger, réécrire ou modifier la réponse. Pour protéger des routes : vérifier la session dans le middleware et rediriger vers `/login` si absente. C'est la couche la plus efficace car elle court-circuite avant même que la page commence à se rendre.",
  sections: [
    {
      title: "Où et quand s'exécute le middleware",
      body: [
        "`middleware.ts` placé à la racine du projet (ou dans `src/`) s'exécute sur l'infrastructure Edge de Next.js — avant que la page ou l'API Route ne soit rendue.",
        "Il intercepte toutes les requêtes correspondant au `matcher`. Configurer le matcher précisément — ne pas exécuter le middleware sur les images, favicon, et fichiers statiques.",
        "Le middleware peut : rediriger (`NextResponse.redirect`), réécrire l'URL (`NextResponse.rewrite`), modifier les headers, ou laisser passer (`NextResponse.next`).",
      ],
    },
    {
      title: "Protéger des routes avec Auth.js v5",
      body: [
        "Auth.js v5 exporte une fonction `auth` utilisable directement comme middleware. Elle vérifie le token JWT et expose la session.",
        "Si la session est absente et que la route est protégée, rediriger vers la page de connexion.",
        "Deux patterns courants : `auth` comme middleware direct (toutes les routes), ou `auth` wrappé dans une fonction custom pour un contrôle fin.",
      ],
      codeExample: {
        language: "ts",
        code: `// middleware.ts (à la racine ou dans src/)
import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export default auth((req) => {
  const { nextUrl, auth: session } = req

  // Routes publiques — toujours accessibles
  const isPublicRoute =
    nextUrl.pathname.startsWith("/login") ||
    nextUrl.pathname.startsWith("/register") ||
    nextUrl.pathname === "/"

  // Si non connecté et route protégée → rediriger vers login
  if (!session && !isPublicRoute) {
    const loginUrl = new URL("/login", nextUrl.origin)
    loginUrl.searchParams.set("callbackUrl", nextUrl.pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
})

// Matcher : uniquement les routes app (pas les fichiers statiques)
export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
}`,
      },
    },
    {
      title: "Le matcher — configurer les routes interceptées",
      body: [
        "`config.matcher` est un tableau de patterns qui définit sur quelles routes le middleware s'exécute. Seules les requêtes correspondantes passent par le middleware.",
        "Exclure explicitement `_next/static`, `_next/image`, `api/auth` et les extensions de fichiers statiques (`.ico`, `.png`, `.svg`) pour éviter d'intercepter les assets.",
        "On peut aussi utiliser plusieurs patterns ou des routes explicites : `['/dashboard/:path*', '/settings/:path*']`.",
      ],
      codeExample: {
        language: "ts",
        code: `// Matcher large — toutes les routes sauf les assets
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}

// Matcher précis — uniquement les routes protégées
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/settings/:path*",
    "/admin/:path*",
    "/api/(?!auth).*", // API routes sauf /api/auth
  ],
}

// Matcher avec internationalisation
export const config = {
  matcher: [
    "/(fr|en)/(dashboard|settings|profile)/:path*",
  ],
}`,
      },
    },
    {
      title: "Redirection avec callbackUrl",
      body: [
        "Lors d'une redirection vers `/login`, passer l'URL demandée en paramètre `callbackUrl`. Après connexion, rediriger vers cette URL.",
        "Auth.js v5 gère `callbackUrl` automatiquement si on utilise sa page de login. Pour une page custom, lire `searchParams.callbackUrl` et rediriger après `signIn()`.",
        "Valider `callbackUrl` pour éviter les redirections vers des URLs externes (open redirect vulnerability).",
      ],
      codeExample: {
        language: "ts",
        code: `// middleware.ts — ajouter callbackUrl
if (!session && !isPublicRoute) {
  const loginUrl = new URL(\`/\${locale}/login\`, nextUrl.origin)
  loginUrl.searchParams.set("callbackUrl", nextUrl.pathname)
  return NextResponse.redirect(loginUrl)
}

// Page de login — lire et valider callbackUrl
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
      // Valider que callbackUrl est interne avant de rediriger
      const safeCallback = callbackUrl?.startsWith("/") ? callbackUrl : "/dashboard"
      router.push(safeCallback)
    }
  }
}`,
      },
    },
    {
      title: "Middleware et internationalisation",
      body: [
        "Le middleware est l'endroit idéal pour détecter la langue et rediriger vers la route localisée. On lit `Accept-Language` ou un cookie pour choisir la locale.",
        "Dans ce projet, le middleware peut combiner la détection de locale ET la protection des routes en un seul passage.",
        "Order des opérations : détection de locale → vérification de session → redirect si nécessaire.",
      ],
      codeExample: {
        language: "ts",
        code: `import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"
import { locales, defaultLocale } from "@/i18n/locales"

export default auth((req) => {
  const { nextUrl, auth: session } = req
  const pathname = nextUrl.pathname

  // Détecter la locale depuis l'URL
  const pathnameLocale = locales.find(
    (locale) => pathname.startsWith(\`/\${locale}/\`) || pathname === \`/\${locale}\`
  )

  // Rediriger vers la locale par défaut si absente
  if (!pathnameLocale) {
    return NextResponse.redirect(
      new URL(\`/\${defaultLocale}\${pathname}\`, nextUrl.origin)
    )
  }

  // Vérification de session sur les routes protégées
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
    "Ne pas configurer le `matcher` — le middleware s'exécute sur toutes les requêtes y compris les images et les assets statiques, ce qui dégrade les performances.",
    "Faire des requêtes Prisma dans le middleware — le middleware s'exécute sur le runtime Edge qui n'a pas accès à Node.js. Utiliser JWT pour vérifier la session.",
    "Oublier d'exclure `/api/auth` du matcher avec Auth.js — les callbacks OAuth passent par cette route et seraient interceptés.",
    "Ne pas valider `callbackUrl` — une URL externe malveillante peut provoquer une redirection hors du site (open redirect).",
  ],
  bestPractices: [
    "Garder le middleware léger : pas de requêtes base de données, pas de logique métier complexe — uniquement la vérification du JWT.",
    "Configurer le `matcher` précisément pour exclure tous les assets statiques.",
    "Combiner la protection des routes avec la détection de locale dans un seul middleware.",
    "Valider `callbackUrl` pour qu'il commence par `/` avant de l'utiliser pour une redirection.",
  ],
  whenToUse: [
    "Protection des routes : rediriger vers `/login` si la session est absente.",
    "Détection de locale et redirection vers la route localisée.",
    "Modification des headers de réponse (CSP, CORS, etc.).",
    "A/B testing : réécrire vers différentes versions d'une page selon un cookie.",
  ],
  whenToAvoid: [
    "Pour des opérations qui nécessitent l'accès à la base de données — utiliser des Server Components ou des Server Actions.",
    "Pour une logique d'autorisation complexe — vérifier les permissions dans les Server Components ou Server Actions.",
  ],
  exercise: {
    prompt:
      "Configure le middleware dans `middleware.ts` pour ce projet. Il doit : 1) ne s'exécuter que sur les routes de l'app (pas les assets), 2) rediriger vers `/{lang}/login` si la session est absente et que la route contient `/dashboard` ou `/settings`, 3) passer `callbackUrl` en paramètre de la redirection. Utilise `auth` depuis `@/lib/auth` comme middleware.",
    correction: [
      "Exporter `export default auth((req) => { ... })` depuis `middleware.ts`.",
      "Extraire la locale depuis `req.nextUrl.pathname` (premier segment).",
      "Vérifier `!req.auth && (pathname.includes('/dashboard') || pathname.includes('/settings'))`.",
      "Construire `loginUrl = new URL('/${locale}/login', origin)` et ajouter `callbackUrl`.",
      "Configurer `export const config = { matcher: ['/((?!_next|api/auth|.*\\..*).*)'] }`.",
    ],
  },
  quiz: [
    {
      id: "middleware-runtime",
      question: "Pourquoi ne peut-on pas appeler Prisma dans le middleware Next.js ?",
      options: [
        "Prisma n'est pas installé dans le middleware",
        "Le middleware s'exécute sur le runtime Edge qui ne supporte pas les APIs Node.js nécessaires à Prisma",
        "Le middleware s'exécute trop tôt, avant que Prisma soit initialisé",
        "Prisma ne supporte pas les environnements serverless",
      ],
      correctOptionIndex: 1,
      explanation:
        "Le middleware s'exécute sur le runtime Edge de Next.js (V8 isolates), qui n'a pas accès aux APIs Node.js complètes comme `fs`, `net`, ou les drivers de base de données. Prisma nécessite Node.js. La session JWT peut être vérifiée sans appel base de données — Auth.js stocke les infos nécessaires dans le token.",
    },
    {
      id: "matcher-importance",
      question: "Pourquoi est-il important de configurer le `matcher` du middleware ?",
      options: [
        "Pour améliorer la sécurité en limitant les routes accessibles",
        "Pour éviter que le middleware s'exécute sur les assets statiques, ce qui dégraderait les performances",
        "Le matcher est optionnel — le middleware fonctionne sans",
        "Pour permettre au middleware de lire les cookies",
      ],
      correctOptionIndex: 1,
      explanation:
        "Sans matcher, le middleware s'exécute sur chaque requête — y compris les images, polices, et tous les assets statiques. Cela multiplie les appels inutiles. Avec un matcher bien configuré, seules les routes de l'application passent par le middleware.",
    },
    {
      id: "callback-url-security",
      question: "Pourquoi faut-il valider `callbackUrl` avant de l'utiliser pour une redirection ?",
      options: [
        "Pour vérifier que la page existe en base de données",
        "Pour éviter les attaques open redirect — une URL externe malveillante pourrait rediriger vers un site de phishing",
        "Parce que Next.js encode automatiquement les URLs incorrectes",
        "Pour optimiser les performances de navigation",
      ],
      correctOptionIndex: 1,
      explanation:
        "Une attaque open redirect consiste à construire un lien `monsite.com/login?callbackUrl=https://phishing.com` pour que l'utilisateur soit redirigé vers un site malveillant après connexion. Valider que `callbackUrl` commence par `/` (URL relative) empêche toute redirection externe.",
    },
  ],
  checklist: [
    {
      id: "know-middleware-placement",
      text: "Mon `middleware.ts` est à la racine (ou `src/`) et utilise `auth` d'Auth.js comme fonction principale.",
    },
    {
      id: "know-matcher",
      text: "Mon `config.matcher` exclut les assets statiques et `/api/auth` pour ne traiter que les routes de l'app.",
    },
    {
      id: "know-no-prisma",
      text: "Je ne fais pas de requête Prisma dans le middleware — je vérifie uniquement le JWT.",
    },
    {
      id: "know-callbackurl",
      text: "Je passe `callbackUrl` à la page de login et je la valide (commence par `/`) avant de l'utiliser.",
    },
  ],
};
