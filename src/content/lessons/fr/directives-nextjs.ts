import type { LessonContent } from "../types";

export const directivesNextjs: LessonContent = {
  slug: "directives-nextjs",
  mentalModel:
    "`\"use client\"` décrit où commence le code client ; `\"use server\"` indique qu'une fonction doit rester exécutable côté serveur.",
  sections: [
    {
      title: "`\"use client\"` — la frontière interactive",
      body: [
        "`\"use client\"` placé en tête d'un fichier signale que ce module et tout ce qu'il importe font partie du bundle JavaScript envoyé au navigateur.",
        "Cela ne signifie pas que le composant n'est jamais rendu côté serveur : Next.js le rend en HTML au premier chargement (SSR), puis l'hydrate côté client.",
        "La différence avec un Server Component : le code JavaScript reste présent dans le navigateur et peut réagir aux interactions.",
      ],
      codeExample: {
        language: "tsx",
        code: `"use client" // ← doit être la première ligne, avant les imports

import { useState } from "react"

export function Counter() {
  const [count, setCount] = useState(0)
  return <button onClick={() => setCount(count + 1)}>{count}</button>
}`,
      },
    },
    {
      title: "`\"use server\"` — les Server Actions",
      body: [
        "`\"use server\"` placé en tête d'un fichier marque toutes les fonctions exportées comme des Server Actions.",
        "Placé à l'intérieur d'une fonction async, il marque uniquement cette fonction comme Server Action.",
        "Une Server Action est appelée depuis le client mais s'exécute toujours côté serveur : elle peut accéder à Prisma, à la session, ou à des secrets.",
        "Next.js génère automatiquement le mécanisme HTTP qui permet d'appeler la Server Action depuis le client.",
      ],
      codeExample: {
        language: "ts",
        code: `"use server" // ← toutes les fonctions de ce fichier sont des Server Actions

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function markLessonComplete(lessonId: string) {
  const session = await auth()
  if (!session?.user?.id) return { error: "Non authentifié" }

  await prisma.progress.upsert({
    where: { userId_lessonId: { userId: session.user.id, lessonId } },
    create: { userId: session.user.id, lessonId, completedAt: new Date() },
    update: { completedAt: new Date() },
  })

  return { success: true }
}`,
      },
    },
    {
      title: "Ce qu'il ne faut pas confondre",
      body: [
        "`\"use client\"` ne désactive pas le rendu serveur : le composant est rendu en HTML au premier chargement, puis hydraté.",
        "`\"use server\"` ne rend pas une mutation automatiquement sûre : la validation des données et la vérification de session restent indispensables.",
        "Un fichier ne peut pas avoir les deux directives à la fois.",
      ],
    },
  ],
  commonMistakes: [
    "Croire que `\"use client\"` signifie que le composant ne tourne jamais côté serveur.",
    "Croire que `\"use server\"` protège automatiquement la donnée sans vérifier la session.",
    "Oublier de placer la directive en première ligne du fichier, avant tout import.",
    "Mettre `\"use server\"` sur un composant React plutôt que sur une fonction async.",
  ],
  bestPractices: [
    "Regrouper les Server Actions dans des fichiers dédiés (`src/actions/`) pour garder les composants propres.",
    "Toujours valider les entrées dans une Server Action, même si le formulaire client valide déjà.",
    "Choisir la directive en fonction du besoin réel, pas par habitude.",
  ],
  whenToUse: [
    "`\"use client\"` : quand le composant a besoin d'interactivité, de hooks ou d'APIs navigateur.",
    "`\"use server\"` : quand une fonction doit s'exécuter côté serveur et être appelable depuis un Client Component.",
  ],
  whenToAvoid: [
    "Ne pas utiliser `\"use client\"` sur un composant qui n'a aucun besoin d'interactivité.",
    "Ne pas utiliser `\"use server\"` comme substitut à une vraie validation et autorisation.",
  ],
  exercise: {
    prompt:
      "Un formulaire d'inscription contient un champ email et un champ mot de passe. Le bouton d'envoi appelle une fonction `createAccount`. Quelle directive utiliserais-tu pour le composant formulaire ? Et pour la fonction `createAccount` ? Pourquoi ?",
    correction: [
      "Le composant formulaire utilise `\"use client\"` : il gère l'état des champs, les validations visuelles et le `onSubmit`.",
      "La fonction `createAccount` est dans un fichier séparé avec `\"use server\"` : elle valide les données côté serveur avec Zod, hash le mot de passe et crée l'utilisateur en base.",
      "Cette séparation garde le hash et la création utilisateur côté serveur. La validation serveur reste indispensable, car la validation client peut être contournée.",
    ],
  },
  quiz: [
    {
      id: "use-client-ssr",
      question:
        '`"use client"` empêche-t-il le composant d\'être rendu côté serveur ?',
      options: [
        "Oui — il s'exécute uniquement dans le navigateur",
        "Non — Next.js le rend quand même en HTML au premier chargement, puis l'hydrate",
        "Uniquement pour les pages, pas pour les composants enfants",
        'Oui, sauf si `ssr: true` est explicitement défini',
      ],
      correctOptionIndex: 1,
      explanation:
        '`"use client"` ne désactive pas le rendu serveur. Le composant est rendu en HTML au premier chargement (SSR), puis hydraté côté client pour réagir aux interactions.',
    },
    {
      id: "use-server-safety",
      question:
        '`"use server"` rend-il automatiquement une mutation sécurisée contre les accès non autorisés ?',
      options: [
        "Oui — les fonctions côté serveur sont toujours protégées",
        "Non — la validation des entrées et la vérification de session restent nécessaires",
        "Uniquement pour les requêtes POST",
        "Oui, si la fonction est dans `src/actions/`",
      ],
      correctOptionIndex: 1,
      explanation:
        "Une Server Action est un endpoint HTTP. `\"use server\"` la marque uniquement comme exécutable côté serveur. Vous devez toujours valider les entrées et vérifier la session pour vous protéger des requêtes forgées.",
    },
    {
      id: "directive-placement",
      question: "Où doit être placée la directive dans le fichier ?",
      options: [
        "Après tous les imports",
        "Avant tout import, sur la toute première ligne",
        "N'importe où dans le fichier",
        "À l'intérieur de la fonction exportée",
      ],
      correctOptionIndex: 1,
      explanation:
        "La directive doit être la première instruction du fichier, avant tout import. La placer ailleurs la rendra ignorée ou provoquera une erreur de build.",
    },
  ],
  checklist: [
    {
      id: "explain-both-directives",
      text: "Je peux expliquer les deux directives avec mes mots.",
    },
    {
      id: "ssr-still-happens-use-client",
      text: "Je sais que `\"use client\"` n'empêche pas le rendu initial côté serveur.",
    },
    {
      id: "protect-server-action-entrypoints",
      text: "Je sais qu'une Server Action reste une surface d'entrée à protéger.",
    },
    {
      id: "avoid-directive-by-habit",
      text: "Je ne choisis pas une directive par habitude.",
    },
  ],
  resources: [
    "Documentation Next.js — use client directive",
    "Documentation Next.js — use server directive",
    "Documentation Next.js — Server Actions and mutations",
  ],
};
