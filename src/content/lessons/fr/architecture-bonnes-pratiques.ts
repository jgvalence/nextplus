import type { LessonContent } from "../types";

export const architectureBonnesPratiques: LessonContent = {
  slug: "architecture-bonnes-pratiques",
  mentalModel:
    "Une bonne architecture Next.js suit une règle simple : chaque couche a une responsabilité unique. Les composants affichent, les Server Actions mutent, les services encapsulent la logique métier, les libs exposent les utilitaires. Mélanger ces rôles crée du code difficile à tester, à déboguer et à faire évoluer.",
  sections: [
    {
      title: "Les couches de l'application",
      body: [
        "Une application Next.js bien structurée se divise en couches aux responsabilités claires. `src/app/` contient les routes et les layouts — rien d'autre. `src/components/` contient les composants d'affichage. `src/actions/` contient les Server Actions. `src/lib/` contient les utilitaires et clients (Prisma, auth). `src/store/` contient l'état UI partagé.",
        "La règle essentielle : chaque couche ne dépend que de la couche en dessous, jamais au-dessus. Un composant peut appeler une action, mais une action ne doit pas dépendre d'un composant.",
        "Respecter cette séparation permet de tester chaque couche indépendamment et de modifier l'une sans impacter les autres.",
      ],
      codeExample: {
        language: "ts",
        code: `src/
├── app/             // Routes, layouts, pages — affichage uniquement
├── components/      // Composants métier réutilisables
│   └── ui/          // Primitives shadcn (ne pas modifier)
├── actions/         // Server Actions — mutations validées
├── lib/             // Utilitaires : prisma.ts, auth.ts, utils.ts
├── store/           // Zustand — état UI partagé
├── i18n/            // Dictionnaires de traduction
├── content/         // Contenu pédagogique statique
└── types/           // Types globaux partagés`,
      },
    },
    {
      title: "Server Components par défaut",
      body: [
        "Tout composant est Server Component par défaut dans l'App Router. Ajouter `\"use client\"` uniquement quand c'est nécessaire : `useState`, `useEffect`, event handlers, Web APIs (`localStorage`, `window`).",
        "Un Server Component peut appeler Prisma directement, lire le système de fichiers, appeler des APIs privées. Il ne peut pas avoir d'état local ni réagir aux événements.",
        "La frontière client (`\"use client\"`) doit être placée aussi bas que possible dans l'arbre — sur le composant qui a vraiment besoin d'interactivité, pas sur son parent.",
      ],
      codeExample: {
        language: "tsx",
        code: `// ✅ Server Component — lit la DB directement, pas de "use client"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { FavoriteButton } from "./favorite-button" // Client Component

export async function LessonHeader({ lessonSlug }: { lessonSlug: string }) {
  const session = await auth()
  const lesson = await prisma.lesson.findUnique({ where: { slug: lessonSlug } })

  return (
    <header>
      <h1>{lesson?.title}</h1>
      {/* Seul le bouton interactif est Client Component */}
      {session && <FavoriteButton lessonSlug={lessonSlug} />}
    </header>
  )
}`,
      },
    },
    {
      title: "Server Actions — validation systématique",
      body: [
        "Toute Server Action suit le même patron : vérifier la session, valider les inputs avec Zod, exécuter la mutation, revalider le cache, retourner un résultat typé.",
        "Utiliser `safeParse` de Zod pour retourner des erreurs exploitables sans `throw`. Le `throw` doit être réservé aux erreurs système inattendues.",
        "Typer explicitement le type de retour — `Promise<{ success: true } | { error: string }>` — pour que le composant appelant puisse gérer les deux cas.",
      ],
      codeExample: {
        language: "ts",
        code: `"use server"

import { z } from "zod"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"

const schema = z.object({
  content: z.string().min(1).max(2000),
  lessonSlug: z.string().min(1),
})

export async function saveNote(
  formData: unknown
): Promise<{ success: true } | { error: string }> {
  // 1. Auth
  const session = await auth()
  if (!session?.user?.id) return { error: "Non authentifié" }

  // 2. Validation
  const result = schema.safeParse(formData)
  if (!result.success) return { error: result.error.issues[0].message }

  // 3. Mutation
  const { content, lessonSlug } = result.data
  await prisma.personalNote.upsert({
    where: { userId_lessonSlug: { userId: session.user.id, lessonSlug } },
    update: { content },
    create: { userId: session.user.id, lessonSlug, content },
  })

  // 4. Revalidation
  revalidatePath(\`/fr/modules/\${lessonSlug}\`)
  return { success: true }
}`,
      },
    },
    {
      title: "Ne pas mettre de logique dans les composants",
      body: [
        "Un composant React a une seule responsabilité : transformer des données en JSX. La logique métier (calculs, règles, transformations) appartient aux actions ou aux fonctions utilitaires dans `lib/`.",
        "Un composant qui contient des `if/else` complexes, des calculs ou des appels Prisma est un signal d'alerte. Extraire cette logique dans une fonction pure testable.",
        "Les composants de page (`page.tsx`) sont autorisés à appeler `auth()` et Prisma pour récupérer les données initiales — c'est leur rôle de point d'entrée de la route.",
      ],
      codeExample: {
        language: "tsx",
        code: `// ❌ Logique métier dans le composant
function ProgressBar({ attempts }: { attempts: QuizAttempt[] }) {
  const bestScore = attempts.reduce((best, a) =>
    a.score / a.total > best ? a.score / a.total : best, 0
  )
  const level = bestScore > 0.8 ? "expert" : bestScore > 0.5 ? "intermédiaire" : "débutant"
  // ...
}

// ✅ Logique dans lib/, composant ne fait qu'afficher
// src/lib/quiz-utils.ts
export function getBestScore(attempts: QuizAttempt[]) {
  return attempts.reduce((best, a) =>
    a.score / a.total > best ? a.score / a.total : best, 0
  )
}
export function getLevel(score: number) {
  return score > 0.8 ? "expert" : score > 0.5 ? "intermédiaire" : "débutant"
}

function ProgressBar({ attempts }: { attempts: QuizAttempt[] }) {
  const level = getLevel(getBestScore(attempts))
  // ...
}`,
      },
    },
    {
      title: "Nommage et cohérence",
      body: [
        "Nommer les fichiers en kebab-case (`lesson-card.tsx`), les composants en PascalCase (`LessonCard`), les fonctions utilitaires en camelCase (`getBestScore`), les Server Actions en camelCase (`saveNote`).",
        "Un fichier = un export principal. Éviter les fichiers barrel (`index.ts`) sauf pour les index de contenu — ils masquent les dépendances et ralentissent le bundler.",
        "Grouper par domaine métier, pas par type technique. `components/lesson/` avec `lesson-card.tsx`, `lesson-header.tsx` est plus maintenable que `components/cards/`, `components/headers/`.",
      ],
    },
  ],
  commonMistakes: [
    "Appeler Prisma directement dans un Client Component — impossible côté navigateur, et fuite de la connexion DB si ça l'était.",
    "Mettre `\"use client\"` sur un composant parent pour un enfant qui en aurait besoin — élever inutilement la frontière client empêche l'optimisation serveur.",
    "Valider les données uniquement côté client — la validation serveur dans la Server Action est obligatoire.",
    "Laisser grossir les pages (`page.tsx`) avec de la logique métier — les pages doivent rester de simples orchestrateurs.",
  ],
  bestPractices: [
    "Commencer par Server Component, descendre vers Client Component uniquement si nécessaire.",
    "Une Server Action = auth + validation Zod + mutation + revalidation + retour typé — toujours dans cet ordre.",
    "Extraire toute logique réutilisable dans `src/lib/` comme fonctions pures.",
    "Garder `src/app/` léger : les pages récupèrent des données et les passent à des composants. Rien de plus.",
  ],
  whenToUse: [
    "Server Component : affichage de données, pages, layouts, composition.",
    "Client Component : interactivité (état, événements), Web APIs.",
    "Server Action : toute mutation (create, update, delete) côté serveur.",
    "`lib/` : logique réutilisable, utilitaires, clients (Prisma, auth).",
  ],
  whenToAvoid: [
    "Ne pas appeler Prisma depuis un Client Component.",
    "Ne pas mettre de logique métier complexe dans les composants — `lib/` est fait pour ça.",
    "Ne pas créer des Server Actions pour des lectures — préférer les Server Components ou `useQuery`.",
  ],
  exercise: {
    prompt:
      "Tu as une page `/modules/[slug]` qui affiche la liste des leçons, la progression de l'utilisateur et un bouton pour marquer la leçon comme terminée. Décris quelle couche (page, composant, action, lib) gère chaque responsabilité et pourquoi.",
    correction: [
      "La `page.tsx` : récupère la session (`auth()`), charge les données du module et la progression via Prisma. Passe tout via props aux composants.",
      "Composant `LessonList` (Server Component) : affiche la liste des leçons avec leur état de progression. Reçoit les données via props.",
      "Composant `CompletionToggle` (Client Component) : bouton interactif avec `useState` pour l'état optimiste. Appelle la Server Action au clic.",
      "Server Action `markLessonComplete` : vérifie la session, valide l'input, upsert la progression, revalide le cache.",
    ],
  },
  quiz: [
    {
      id: "arch-server-component-prisma",
      question: "Dans quelle situation est-il correct d'appeler Prisma directement ?",
      options: [
        "Dans n'importe quel composant React",
        "Dans un Client Component avec useEffect",
        "Dans un Server Component ou une Server Action",
        "Dans un hook personnalisé",
      ],
      correctOptionIndex: 2,
      explanation:
        "Prisma tourne côté serveur (Node.js). Seuls les Server Components et les Server Actions s'exécutent côté serveur — les Client Components et hooks tournent dans le navigateur et ne peuvent pas accéder à Prisma.",
    },
    {
      id: "arch-use-client-placement",
      question: "Où placer `\"use client\"` pour minimiser son impact ?",
      options: [
        "Sur le layout racine pour tout couvrir",
        "Sur la page qui contient le composant interactif",
        "Sur le composant feuille qui a réellement besoin d'interactivité",
        "Sur chaque composant qui reçoit des props",
      ],
      correctOptionIndex: 2,
      explanation:
        "La frontière client doit être placée le plus bas possible dans l'arbre. Mettre `\"use client\"` sur un composant parent transforme tous ses enfants en Client Components, perdant les bénéfices du rendu serveur pour des composants qui n'en ont pas besoin.",
    },
    {
      id: "arch-server-action-order",
      question: "Quel est l'ordre correct dans une Server Action ?",
      options: [
        "Mutation → Validation → Auth → Revalidation",
        "Auth → Validation → Mutation → Revalidation",
        "Validation → Auth → Mutation → Revalidation",
        "Auth → Mutation → Validation → Revalidation",
      ],
      correctOptionIndex: 1,
      explanation:
        "L'auth en premier évite d'exécuter une validation coûteuse pour un utilisateur non authentifié. La validation avant la mutation garantit qu'on ne touche jamais la DB avec des données invalides. La revalidation après la mutation invalide le cache avec les nouvelles données.",
    },
  ],
  checklist: [
    {
      id: "layers",
      text: "Je sais distinguer les responsabilités de chaque couche : app/, components/, actions/, lib/, store/.",
    },
    {
      id: "server-first",
      text: "Je commence par Server Component et n'ajoute `\"use client\"` qu'en cas de besoin réel.",
    },
    {
      id: "action-pattern",
      text: "Mes Server Actions suivent le patron : auth → validation Zod → mutation → revalidation → retour typé.",
    },
    {
      id: "no-logic-in-components",
      text: "Je n'écris pas de logique métier dans les composants — elle va dans lib/ sous forme de fonctions pures.",
    },
  ],
  resources: [
    "Documentation Next.js — Project Structure",
    "Documentation Next.js — Server and Client Components",
    "Documentation Next.js — Server Actions and Mutations",
  ],
};
