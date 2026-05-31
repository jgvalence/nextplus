import type { LessonContent } from "../types";

export const routeHandlers: LessonContent = {
  slug: "route-handlers",
  mentalModel:
    "Un Route Handler est un fichier `route.ts` dans `app/` qui exporte des fonctions nommées par méthode HTTP (`GET`, `POST`, `PUT`, `DELETE`…). Il retourne une `Response` Web standard. C'est l'API Route du App Router. Différence clé avec les Server Actions : les Route Handlers retournent une réponse HTTP (JSON, binaire, stream), les Server Actions retournent une valeur TypeScript.",
  sections: [
    {
      title: "route.ts — anatomie d'un Route Handler",
      body: [
        "Un fichier `route.ts` placé dans `app/api/posts/route.ts` répond aux requêtes `GET /api/posts` et `POST /api/posts` selon les fonctions exportées.",
        "Chaque fonction reçoit un objet `Request` Web standard et retourne une `Response` — ou `NextResponse` pour accéder aux helpers Next.js.",
        "Contrainte : une route ne peut pas avoir à la fois un `page.tsx` et un `route.ts` au même chemin — ils se conflictent.",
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
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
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
      title: "Paramètres de route et query params",
      body: [
        "Pour une route dynamique `app/api/posts/[id]/route.ts`, le second argument de chaque handler est un objet `{ params: Promise<{ id: string }> }`.",
        "Les query params se lisent depuis `request.url` via `new URL(request.url).searchParams`.",
        "Toujours valider les params avec Zod avant de les utiliser — ce sont des données externes.",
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
    return NextResponse.json({ error: "Post introuvable" }, { status: 404 })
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
      title: "Route Handler vs Server Action — quand choisir",
      body: [
        "**Server Action** : mutation depuis un formulaire React, opération déclenchée par l'UI, résultat affiché dans le composant. Pas d'URL publique.",
        "**Route Handler** : données consommées par `useQuery` (TanStack Query), webhook externe (Stripe, GitHub), réponse non-JSON (PDF, image, CSV), API publique ou mobile.",
        "La règle pratique : si le consommateur est un composant React, préférer une Server Action. Si le consommateur est `fetch`/TanStack Query ou un service externe, utiliser un Route Handler.",
      ],
      codeExample: {
        language: "ts",
        code: `// ✅ Server Action — mutation depuis un formulaire, résultat dans le composant
// src/actions/notes.ts
"use server"
export async function createNote(_prev: ActionResult, data: unknown) {
  // Pas d'URL, appelée directement depuis le composant
  const result = noteSchema.safeParse(data)
  if (!result.success) return { errors: result.error.flatten().fieldErrors }
  await prisma.note.create({ data: result.data })
  return { success: true }
}

// ✅ Route Handler — données pour TanStack Query (useQuery ne peut pas appeler une SA)
// app/api/notes/route.ts
export async function GET() {
  const session = await auth()
  if (!session) return NextResponse.json([], { status: 401 })
  const notes = await prisma.note.findMany({ where: { userId: session.user.id } })
  return NextResponse.json(notes)
}

// Usage côté client avec TanStack Query
const { data: notes } = useQuery({
  queryKey: ["notes"],
  queryFn: () => fetch("/api/notes").then(r => r.json()),
})`,
      },
    },
    {
      title: "Retourner différents types de réponses",
      body: [
        "Route Handlers retournent une `Response` Web standard — on peut envoyer n'importe quel type : JSON, texte brut, binaire, stream.",
        "Pour du JSON : `NextResponse.json(data, { status })`. Pour du binaire : `new Response(buffer, { headers: { 'Content-Type': '...' } })`.",
        "Les headers de réponse permettent de contrôler le cache, le CORS, le type MIME, etc.",
      ],
      codeExample: {
        language: "ts",
        code: `// Retourner du JSON avec status custom
return NextResponse.json({ error: "Non trouvé" }, { status: 404 })

// Retourner du texte brut
return new Response("OK", { status: 200, headers: { "Content-Type": "text/plain" } })

// Retourner un CSV
const csv = "name,email\\nAlice,alice@example.com"
return new Response(csv, {
  headers: {
    "Content-Type": "text/csv",
    "Content-Disposition": 'attachment; filename="export.csv"',
  },
})

// Webhook — lire le body brut (pas de .json())
export async function POST(request: Request) {
  const rawBody = await request.text() // body brut pour vérifier la signature
  const signature = request.headers.get("x-webhook-signature")
  // vérifier la signature avec le secret webhook...
  return new Response("OK")
}`,
      },
    },
    {
      title: "Cache et revalidation",
      body: [
        "Par défaut, les Route Handlers `GET` ne sont pas mis en cache en Next.js 15. Pour activer le cache statique, exporter `export const dynamic = 'force-static'`.",
        "Pour invalider le cache d'un Route Handler depuis une Server Action : `revalidatePath('/api/posts')` ou `revalidateTag('posts')`.",
        "Ajouter des headers de cache HTTP pour contrôler le cache côté navigateur et CDN : `Cache-Control: s-maxage=60, stale-while-revalidate`.",
      ],
      codeExample: {
        language: "ts",
        code: `// app/api/posts/route.ts

// Forcer le rendu dynamique (par défaut en Next.js 15)
export const dynamic = "force-dynamic"

// Ou activer le cache statique (rebuild nécessaire pour mettre à jour)
export const dynamic = "force-static"

// Revalidation avec tags
export async function GET() {
  const posts = await prisma.post.findMany()
  return NextResponse.json(posts, {
    headers: {
      // Indique au navigateur et au CDN de mettre en cache 60s
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=30",
    },
  })
}

// Dans une Server Action — invalider le cache du Route Handler
import { revalidatePath } from "next/cache"

export async function createPost(data: unknown) {
  "use server"
  await prisma.post.create({ data })
  revalidatePath("/api/posts") // invalide le cache du GET /api/posts
}`,
      },
    },
  ],
  commonMistakes: [
    "Créer un `page.tsx` et un `route.ts` dans le même dossier — Next.js rejette la combinaison.",
    "Oublier de vérifier la session dans un Route Handler — comme les Server Actions, ils sont des endpoints publics.",
    "Utiliser `request.json()` pour un webhook — lire le body brut avec `request.text()` pour pouvoir vérifier la signature.",
    "Appeler un Route Handler depuis une Server Action — utiliser Prisma directement à la place.",
    "Ne pas valider les query params et les params de route avec Zod avant de les utiliser.",
  ],
  bestPractices: [
    "Organiser les Route Handlers dans `app/api/` pour les distinguer des pages.",
    "Toujours vérifier la session en premier, avant toute opération.",
    "Valider les données entrantes (body, params, query) avec Zod.",
    "Retourner des status HTTP appropriés : 200 (OK), 201 (Created), 400 (Bad Request), 401 (Unauthorized), 404 (Not Found), 409 (Conflict).",
    "Préférer les Server Actions pour les mutations depuis des composants React — garder les Route Handlers pour les cas qui nécessitent une URL.",
  ],
  whenToUse: [
    "Exposer des données à `useQuery` de TanStack Query (`useQuery` ne peut pas appeler une Server Action directement).",
    "Recevoir des webhooks de services externes (Stripe, GitHub, SendGrid).",
    "Retourner des fichiers ou des flux : CSV, PDF généré, images.",
    "Construire une API consommée par une app mobile ou un service tiers.",
  ],
  whenToAvoid: [
    "Pour des mutations depuis des formulaires React — utiliser des Server Actions.",
    "Pour des lectures dans des Server Components — appeler Prisma directement.",
    "Pour appeler d'autres Server Actions — les Server Actions s'appellent directement.",
  ],
  exercise: {
    prompt:
      "Crée un Route Handler `GET /api/lessons` dans `app/api/lessons/route.ts` qui retourne la liste des leçons de l'utilisateur connecté avec leur statut de complétion. Vérifie la session, récupère les leçons avec Prisma en incluant `UserProgress`, et retourne `{ slug, title, completed: boolean }[]`. Gère le cas non authentifié avec un 401.",
    correction: [
      "Vérifier `const session = await auth()` — retourner `NextResponse.json([], { status: 401 })` si null.",
      "Récupérer les leçons : `prisma.lesson.findMany({ include: { progresses: { where: { userId: session.user.id } } } })`.",
      "Mapper sur les leçons : `{ slug, title, completed: lesson.progresses.length > 0 }`.",
      "Retourner `NextResponse.json(lessons)`.",
    ],
  },
  quiz: [
    {
      id: "route-vs-action",
      question:
        "Vous utilisez `useQuery` de TanStack Query pour afficher une liste de notes. Quelle approche est correcte ?",
      options: [
        "Appeler une Server Action directement dans `queryFn`",
        "Créer un Route Handler `GET /api/notes` et l'appeler avec `fetch` dans `queryFn`",
        "Utiliser `getServerSideProps` pour passer les données au Client Component",
        "Mettre les notes dans un store Zustand et les initialiser au montage",
      ],
      correctOptionIndex: 1,
      explanation:
        "`useQuery` a besoin d'une `queryFn` qui retourne une promesse — typiquement un `fetch`. Les Server Actions retournent des valeurs TypeScript, pas des Responses HTTP. Pour les lectures côté client avec TanStack Query, créer un Route Handler `GET` qui retourne du JSON est l'approche correcte.",
    },
    {
      id: "route-conflict",
      question: "Peut-on avoir un `page.tsx` et un `route.ts` dans le même dossier `app/posts/` ?",
      options: [
        "Oui — `page.tsx` gère les navigations, `route.ts` gère les requêtes API",
        "Non — Next.js rejette la combinaison, ils conflictent sur la même URL",
        "Oui, mais il faut configurer le matcher dans `next.config.ts`",
        "Oui, mais uniquement pour les méthodes POST et PUT",
      ],
      correctOptionIndex: 1,
      explanation:
        "`page.tsx` et `route.ts` répondent tous les deux à la même URL (`/posts`). Next.js ne permet pas leur coexistence dans le même dossier — il faut choisir l'un ou l'autre. Pour avoir une page ET une API, placer le Route Handler dans un sous-dossier : `app/api/posts/route.ts` répond à `/api/posts`.",
    },
    {
      id: "webhook-body",
      question: "Pour un webhook Stripe, pourquoi utiliser `request.text()` plutôt que `request.json()` ?",
      options: [
        "Stripe envoie du texte, pas du JSON",
        "Pour pouvoir vérifier la signature HMAC sur le body brut — `.json()` parse et modifie la représentation",
        "`request.json()` est plus lent que `request.text()`",
        "Pour éviter les erreurs si le JSON est malformé",
      ],
      correctOptionIndex: 1,
      explanation:
        "La vérification de signature webhook (Stripe, GitHub…) calcule un HMAC sur le **body brut exact** tel que reçu. Si on appelle `.json()`, Node.js parse puis re-sérialise, ce qui peut modifier la représentation (espaces, ordre des clés). Lire avec `.text()` préserve le body octet par octet pour que la signature corresponde.",
    },
    {
      id: "status-codes",
      question: "Quel status HTTP retourner quand une ressource est créée avec succès ?",
      options: [
        "200 OK — succès standard",
        "201 Created — ressource créée avec succès",
        "204 No Content — opération réussie sans corps de réponse",
        "202 Accepted — opération en cours",
      ],
      correctOptionIndex: 1,
      explanation:
        "201 Created est le status sémantiquement correct pour une création réussie (POST). 200 OK est pour une lecture ou mise à jour. 204 No Content convient pour une suppression (DELETE sans corps de réponse). Utiliser les bons status HTTP aide les clients (et les développeurs) à comprendre le résultat de l'opération.",
    },
  ],
  checklist: [
    {
      id: "know-route-anatomy",
      text: "Je sais créer un `route.ts` avec des fonctions `GET`, `POST`, `DELETE` qui retournent une `Response` ou `NextResponse`.",
    },
    {
      id: "know-when-route",
      text: "Je choisis un Route Handler quand le consommateur est `fetch`/TanStack Query ou un service externe, et une Server Action pour les mutations depuis l'UI.",
    },
    {
      id: "know-params",
      text: "Je lis les params dynamiques depuis le second argument du handler et les query params depuis `new URL(request.url).searchParams`.",
    },
    {
      id: "know-auth-route",
      text: "Je vérifie toujours la session dans un Route Handler avant toute opération — c'est un endpoint public.",
    },
    {
      id: "know-status-codes",
      text: "Je retourne les status HTTP appropriés : 201 pour une création, 401 pour non authentifié, 404 pour non trouvé.",
    },
  ],
};
