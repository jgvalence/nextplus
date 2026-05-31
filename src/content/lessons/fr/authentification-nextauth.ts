import type { LessonContent } from "../types";

export const authentificationNextauth: LessonContent = {
  slug: "authentification-nextauth",
  mentalModel:
    "Auth.js v5 centralise l'authentification dans un seul fichier de config (`src/lib/auth.ts`). La fonction `auth()` donne accès à la session partout — Server Component, Server Action, Route Handler — sans passer de props. La session est stockée dans un JWT signé, donc aucune table de sessions en base n'est nécessaire par défaut.",
  sections: [
    {
      title: "Comment Auth.js v5 fonctionne dans Next.js",
      body: [
        "Auth.js (anciennement NextAuth) s'intègre à Next.js via un Route Handler dans `src/app/api/auth/[...nextauth]/route.ts`. Ce handler gère automatiquement les routes `/api/auth/signin`, `/api/auth/signout`, `/api/auth/callback/[provider]` et `/api/auth/session`.",
        "La config est exportée depuis `src/lib/auth.ts` : `export const { handlers, auth, signIn, signOut } = NextAuth({...})`. Ce sont ces quatre exports qui sont utilisés dans toute l'application.",
        "La session est un JWT signé avec `AUTH_SECRET`. Elle ne passe jamais en clair sur le réseau — seules les données qu'on y stocke explicitement sont accessibles côté client.",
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
      title: "Route Handler et configuration de base",
      body: [
        "Le Route Handler ré-exporte simplement `{ GET, POST }` depuis `handlers`. Il ne contient aucune logique — tout est dans `src/lib/auth.ts`.",
        "Les variables d'environnement requises : `AUTH_SECRET` (générer avec `openssl rand -base64 32`) et les identifiants du provider OAuth (`AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`).",
        "`AUTH_SECRET` est obligatoire en production. Auth.js refusera de démarrer sans lui.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/app/api/auth/[...nextauth]/route.ts
import { handlers } from "@/lib/auth"
export const { GET, POST } = handlers`,
      },
    },
    {
      title: "Accéder à la session dans un Server Component",
      body: [
        "`auth()` est une fonction asynchrone qui retourne la session courante ou `null` si l'utilisateur n'est pas connecté. Elle peut être appelée directement dans n'importe quel Server Component.",
        "C'est le moyen recommandé pour personnaliser une page selon l'utilisateur connecté — sans props, sans Context, sans hook.",
        "Ne pas oublier que `auth()` ne redirige pas automatiquement — il faut gérer la redirection manuellement si la page est protégée.",
      ],
      codeExample: {
        language: "tsx",
        code: `// src/app/[lang]/dashboard/page.tsx
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function DashboardPage() {
  const session = await auth()

  if (!session) {
    redirect("/fr/login")
  }

  return (
    <div>
      <h1>Bonjour, {session.user?.name}</h1>
      <p>ID : {session.user?.id}</p>
    </div>
  )
}`,
      },
    },
    {
      title: "Protéger une Server Action",
      body: [
        "Toute Server Action qui touche des données utilisateur doit vérifier la session en premier. Un utilisateur non authentifié peut appeler une Server Action directement — le composant n'est pas une barrière suffisante.",
        "Utiliser `auth()` en haut de la fonction et retourner une erreur (ou lever une exception) si la session est absente.",
        "Ne jamais faire confiance à un `userId` passé depuis le client — toujours lire l'id depuis `session.user.id` côté serveur.",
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
    return { error: "Non authentifié" }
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
      title: "Connexion et déconnexion",
      body: [
        "`signIn()` et `signOut()` sont des Server Actions fournies par Auth.js. Elles peuvent être appelées depuis un Server Component (via un `<form>`) ou depuis un Client Component.",
        "Passer le nom du provider à `signIn` pour déclencher directement le flux OAuth : `signIn('github')`.",
        "Passer `{ redirectTo: '/fr/dashboard' }` pour rediriger après connexion ou déconnexion.",
      ],
      codeExample: {
        language: "tsx",
        code: `// Dans un Server Component — utilisation directe
import { signIn, signOut } from "@/lib/auth"

export function LoginButton() {
  return (
    <form
      action={async () => {
        "use server"
        await signIn("github", { redirectTo: "/fr/dashboard" })
      }}
    >
      <button type="submit">Se connecter avec GitHub</button>
    </form>
  )
}

export function LogoutButton() {
  return (
    <form
      action={async () => {
        "use server"
        await signOut({ redirectTo: "/fr/login" })
      }}
    >
      <button type="submit">Se déconnecter</button>
    </form>
  )
}`,
      },
    },
    {
      title: "Typage de la session avec next-auth.d.ts",
      body: [
        "Par défaut, `session.user.id` n'existe pas dans les types Auth.js. Pour l'ajouter, déclarer un module d'augmentation de type dans `src/types/next-auth.d.ts`.",
        "Ce fichier indique à TypeScript que `session.user` contient un champ `id` de type `string`, et que le token JWT aussi.",
        "Sans cette déclaration, TypeScript se plaint à chaque accès à `session.user.id` — avec, le type est inféré correctement dans toute l'application.",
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
    "Importer `{ auth }` depuis `next-auth` au lieu de `@/lib/auth` — les exports d'Auth.js viennent du fichier de config local, pas du package directement.",
    "Oublier de vérifier la session dans une Server Action qui touche des données utilisateur — un composant caché n'est pas une protection.",
    "Faire confiance à un `userId` passé depuis le client — toujours lire l'id depuis `session.user.id` côté serveur.",
    "Utiliser l'API Auth.js v4 (`getServerSession`, `useSession` sans `SessionProvider`) — en v5, `auth()` remplace tout ça.",
  ],
  bestPractices: [
    "Centraliser tout dans `src/lib/auth.ts` — ne jamais configurer NextAuth en plusieurs endroits.",
    "Toujours vérifier `session?.user?.id` (pas seulement `session`) dans les Server Actions — la session peut exister sans `id` si les callbacks ne sont pas configurés correctement.",
    "Stocker le minimum dans le JWT — les tokens sont envoyés à chaque requête. Ne pas y mettre de données volumineuses.",
    "Utiliser `redirect()` de Next.js pour protéger une page, pas `signIn()` — `signIn()` lance un flux OAuth, `redirect()` envoie l'utilisateur vers la page de connexion.",
  ],
  whenToUse: [
    "`auth()` : dans tout Server Component ou Server Action qui a besoin de connaître l'utilisateur courant.",
    "`signIn()` / `signOut()` : pour déclencher la connexion ou déconnexion depuis un bouton.",
    "`session.user.id` : comme clé d'appartenance dans toutes les requêtes DB liées à l'utilisateur.",
  ],
  whenToAvoid: [
    "Ne pas appeler `auth()` dans un Client Component — ce n'est pas possible. Côté client, passer la session depuis un Server Component parent via props, ou utiliser `useSession` avec un `SessionProvider`.",
    "Ne pas stocker de données sensibles (tokens API, secrets) dans la session JWT — elle est décodable côté client.",
  ],
  exercise: {
    prompt:
      "Crée une Server Action `saveNote(lessonSlug: string, content: string)` qui enregistre une note personnelle. Elle doit : (1) vérifier la session, (2) utiliser `session.user.id` comme clé d'appartenance, (3) retourner une erreur typée si l'utilisateur n'est pas connecté, (4) utiliser `upsert` pour créer ou mettre à jour la note.",
    correction: [
      "`const session = await auth()` en premier. Retourner `{ error: 'Non authentifié' }` si `!session?.user?.id`.",
      "Utiliser `prisma.personalNote.upsert({ where: { userId_lessonSlug: { userId: session.user.id, lessonSlug } }, ... })`.",
      "Type de retour explicite : `Promise<{ success: true } | { error: string }>`.",
      "Appeler `revalidatePath` après l'upsert si la note est affichée sur une page serveur.",
    ],
  },
  quiz: [
    {
      id: "auth-import-source",
      question: "Où doit-on importer `auth`, `signIn` et `signOut` dans l'application ?",
      options: [
        "Depuis `next-auth` directement",
        "Depuis `next-auth/react`",
        "Depuis `@/lib/auth` (le fichier de config local)",
        "Depuis `next-auth/server`",
      ],
      correctOptionIndex: 2,
      explanation:
        "En Auth.js v5, `NextAuth()` retourne les fonctions `auth`, `signIn`, `signOut` et `handlers`. Ces exports viennent du fichier de config (`src/lib/auth.ts`), pas directement du package.",
    },
    {
      id: "auth-server-action",
      question: "Pourquoi faut-il toujours vérifier la session dans une Server Action ?",
      options: [
        "Pour éviter une erreur TypeScript",
        "Parce que le composant qui affiche le bouton n'est pas une barrière — une Server Action est accessible directement via HTTP",
        "Parce que Auth.js ne sécurise pas automatiquement les Server Actions",
        "Uniquement si la Server Action modifie des données admin",
      ],
      correctOptionIndex: 1,
      explanation:
        "Une Server Action est un endpoint HTTP POST. N'importe qui peut l'appeler directement, indépendamment de ce que le composant affiche ou cache. La vérification de session est la seule barrière fiable.",
    },
    {
      id: "auth-jwt-content",
      question: "Qu'est-ce qu'il ne faut PAS stocker dans le JWT de session Auth.js ?",
      options: [
        "L'id de l'utilisateur",
        "Le nom et l'email de l'utilisateur",
        "Des tokens API secrets ou des données volumineuses",
        "Le rôle de l'utilisateur",
      ],
      correctOptionIndex: 2,
      explanation:
        "Le JWT est envoyé dans un cookie à chaque requête et peut être décodé (pas décrypté) côté client. Il ne doit contenir que des données non sensibles et légères. Les secrets ne doivent jamais quitter le serveur.",
    },
  ],
  checklist: [
    {
      id: "import-from-lib",
      text: "J'importe `auth`, `signIn`, `signOut` depuis `@/lib/auth`, pas depuis `next-auth`.",
    },
    {
      id: "protect-server-action",
      text: "Je vérifie `session?.user?.id` en premier dans chaque Server Action qui touche des données utilisateur.",
    },
    {
      id: "no-client-userid",
      text: "Je n'utilise jamais un `userId` passé depuis le client — je lis toujours depuis `session.user.id`.",
    },
    {
      id: "type-augmentation",
      text: "Je sais que `session.user.id` doit être déclaré dans `src/types/next-auth.d.ts` pour être typé correctement.",
    },
  ],
  resources: [
    "Documentation Auth.js v5 — Next.js integration",
    "Documentation Auth.js v5 — Protecting routes",
    "Documentation Auth.js v5 — Session callbacks",
  ],
};
