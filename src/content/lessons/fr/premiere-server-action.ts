import type { LessonContent } from "../types";

export const premiereServerAction: LessonContent = {
  slug: "premiere-server-action",
  mentalModel:
    "Une Server Action est une mutation serveur appelée depuis l'interface ; elle doit rester validée, typée et sécurisée.",
  sections: [
    {
      title: "La structure d'une Server Action saine",
      body: [
        "Une Server Action suit toujours le même chemin : recevoir l'entrée, valider côté serveur avec Zod, vérifier la session si la donnée appartient à un utilisateur, exécuter la mutation, retourner un résultat exploitable.",
        "Valider côté serveur est indispensable même si le formulaire client valide déjà : l'appel HTTP peut être forgé indépendamment du formulaire.",
        "Retourner un objet typé (succès ou erreur) plutôt que de lancer une exception permet au composant client de gérer les cas sans `try/catch`.",
      ],
    },
    {
      title: "Exemple complet",
      body: [
        "Marquer une leçon comme terminée est une bonne Server Action : l'utilisateur déclenche l'action depuis le navigateur, mais la base est modifiée côté serveur avec une vérification de session.",
        "Dans ce projet, l'action reçoit le `lessonSlug`, retrouve l'identifiant interne de la leçon, puis écrit dans le modèle Prisma `userProgress`.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/actions/progress.ts
"use server"

import { revalidatePath } from "next/cache"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { updateLessonCompletionSchema } from "@/lib/validations/progress"

export type UpdateLessonCompletionResult =
  | { success: true }
  | { success: false; error: string }

export async function updateLessonCompletion(
  input: unknown
): Promise<UpdateLessonCompletionResult> {
  // 1. Valider l'entrée
  const parsedInput = updateLessonCompletionSchema.safeParse(input)
  if (!parsedInput.success) {
    return { success: false, error: "INVALID_INPUT" }
  }

  // 2. Vérifier la session
  const session = await auth()
  if (!session?.user?.id) {
    return { success: false, error: "UNAUTHENTICATED" }
  }

  // 3. Vérifier que la leçon existe
  const { lessonSlug, completed } = parsedInput.data
  const lesson = await prisma.lesson.findUnique({
    where: { slug: lessonSlug },
    select: { id: true },
  })

  if (!lesson) {
    return { success: false, error: "LESSON_NOT_FOUND" }
  }

  // 4. Exécuter la mutation
  await prisma.userProgress.upsert({
    where: {
      userId_lessonId: {
        userId: session.user.id,
        lessonId: lesson.id,
      },
    },
    create: {
      userId: session.user.id,
      lessonId: lesson.id,
      completedAt: completed ? new Date() : null,
    },
    update: {
      completedAt: completed ? new Date() : null,
    },
  })

  revalidatePath("/")

  return { success: true }
}`,
      },
    },
    {
      title: "Appel depuis un Client Component",
      body: [
        "La Server Action s'importe directement et s'appelle comme une fonction normale côté client.",
        "Next.js s'occupe du transport HTTP en arrière-plan. Le composant client garde seulement l'état d'interface nécessaire.",
      ],
      codeExample: {
        language: "tsx",
        code: `// src/components/lesson-completion-toggle.tsx
"use client"

import { useTransition } from "react"
import { updateLessonCompletion } from "@/actions/progress"

export function LessonCompletionToggle({
  lessonSlug,
  completed,
}: {
  lessonSlug: string
  completed: boolean
}) {
  const [isPending, startTransition] = useTransition()

  function toggleCompletion() {
    startTransition(async () => {
      const result = await updateLessonCompletion({
        lessonSlug,
        completed: !completed,
      })

      if (!result.success) {
        // Ici, on pourrait afficher un message d'erreur.
      }
    })
  }

  return (
    <button type="button" onClick={toggleCompletion} disabled={isPending}>
      {completed ? "Leçon terminée" : "Marquer comme terminée"}
    </button>
  )
}`,
      },
    },
    {
      title: "Appel via un hook",
      body: [
        "Appeler une Server Action directement depuis un événement fonctionne pour une mutation locale simple.",
        "Quand la mutation doit gérer des états d'erreur plus riches ou invalider un cache côté client, on peut l'envelopper dans `useMutation` de TanStack Query.",
        "Le hook vit dans un Client Component (`\"use client\"`). La Server Action reste dans `src/actions/` et conserve la même validation serveur.",
      ],
      codeExample: {
        language: "tsx",
        code: `// Variante avec TanStack Query
"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { updateLessonCompletion } from "@/actions/progress"

export function LessonCompletionToggle({
  lessonSlug,
  completed,
}: {
  lessonSlug: string
  completed: boolean
}) {
  const queryClient = useQueryClient()

  const { mutate, isPending } = useMutation({
    mutationFn: (input: { lessonSlug: string; completed: boolean }) =>
      updateLessonCompletion(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["progress"] })
    },
  })

  return (
    <button
      type="button"
      onClick={() => mutate({ lessonSlug, completed: !completed })}
      disabled={isPending}
    >
      {completed ? "Leçon terminée" : "Marquer comme terminée"}
    </button>
  )
}`,
      },
    },
    {
      title: "Pourquoi `safeParse` plutôt que `parse`",
      body: [
        "`parse` lance une exception si la validation échoue. Dans une Server Action, cela retournerait une erreur 500 non contrôlée.",
        "`safeParse` retourne `{ success: true, data }` ou `{ success: false, error }` : on garde la main sur la réponse et on peut retourner un message clair au client.",
      ],
    },
  ],
  commonMistakes: [
    "Faire confiance au formulaire côté client et écrire en base sans valider côté serveur.",
    "Oublier de vérifier la session avant une mutation liée à un utilisateur.",
    "Utiliser `parse` au lieu de `safeParse` et laisser des exceptions non gérées remonter.",
    "Retourner des données sensibles (token, hash) dans le résultat de la Server Action.",
  ],
  bestPractices: [
    "Regrouper les Server Actions dans `src/actions/` avec un fichier par domaine (`progress.ts`, `auth.ts`).",
    "Typer explicitement le retour de chaque Server Action pour que le composant client sache quoi attendre.",
    "Réutiliser le même schéma Zod entre la validation client (React Hook Form) et la validation serveur.",
    "Vérifier l'existence de la ressource ciblée avant d'écrire en base.",
  ],
  whenToUse: [
    "Pour toute mutation qui modifie des données en base (créer, mettre à jour, supprimer).",
    "Pour des actions déclenchées par l'utilisateur qui nécessitent un accès serveur.",
    "En remplacement d'une API Route pour les mutations simples.",
  ],
  whenToAvoid: [
    "Pour des lectures simples : préférer un Server Component qui lit directement, ou une API Route si c'est un endpoint public.",
    "Pour des mutations longues ou en arrière-plan : préférer une API Route avec un traitement asynchrone.",
  ],
  exercise: {
    prompt:
      "Écris une Server Action `updateLessonNote` qui reçoit un `lessonSlug` et un texte `note`, vérifie que l'utilisateur est connecté, valide que la note fait au moins 1 caractère et au plus 500, retrouve la leçon, puis upsert la note en base.",
    correction: [
      "Schéma Zod : `z.object({ lessonSlug: z.string().min(1), note: z.string().min(1).max(500) })`.",
      "Appel `safeParse` sur l'entrée brute — retour `{ success: false, error: 'INVALID_INPUT' }` si échec.",
      "Appel `auth()` puis vérification `session?.user?.id` — retour `{ success: false, error: 'UNAUTHENTICATED' }` si absent.",
      "Recherche de la leçon avec `prisma.lesson.findUnique({ where: { slug: lessonSlug } })` — retour `LESSON_NOT_FOUND` si absente.",
      "Upsert Prisma sur la clé composite `userId_lessonId` avec le nouveau texte de note.",
      "Retour `{ success: true }` en fin de fonction.",
    ],
  },
  quiz: [
    {
      id: "safeParse-vs-parse",
      question:
        "Pourquoi utiliser `safeParse` plutôt que `parse` dans une Server Action ?",
      options: [
        "`safeParse` est plus rapide pour les grands objets",
        "`safeParse` retourne un objet résultat au lieu de lever une exception, vous permettant de contrôler la réponse d'erreur",
        "`parse` ne fonctionne pas dans le code côté serveur",
        "Ils sont identiques — c'est juste une préférence de style",
      ],
      correctOptionIndex: 1,
      explanation:
        "`parse` lève une exception en cas d'échec, ce qui retournerait une erreur 500 non contrôlée. `safeParse` retourne `{ success, data/error }` pour que vous puissiez renvoyer une réponse typée et claire au client.",
    },
    {
      id: "session-check-necessity",
      question:
        "Une Server Action modifie les données d'un utilisateur. À quelle étape vérifier la session ?",
      options: [
        "Uniquement si l'action est appelée depuis une page protégée",
        "Toujours, avant d'exécuter toute mutation en base de données",
        "Uniquement si l'action est appelée via un formulaire",
        "Jamais — la route est déjà protégée par le middleware",
      ],
      correctOptionIndex: 1,
      explanation:
        "Les Server Actions sont des endpoints HTTP qui peuvent être appelés directement. Vous devez toujours vérifier `session.user.id` avant d'écrire des données liées à un utilisateur, quelle que soit la façon dont l'action est déclenchée.",
    },
    {
      id: "server-action-return-type",
      question:
        "Quel type de retour une Server Action doit-elle exposer au client ?",
      options: [
        "Toujours `void`",
        "Une union discriminée typée comme `{ success: true } | { success: false; error: string }`",
        "Un modèle Prisma brut",
        "Une exception attrapée par une error boundary",
      ],
      correctOptionIndex: 1,
      explanation:
        "Retourner une union discriminée typée permet au Client Component de gérer les cas de succès et d'erreur sans `try/catch` et sans exposer les détails d'erreurs internes.",
    },
  ],
  checklist: [
    {
      id: "list-healthy-server-action-steps",
      text: "Je sais énumérer les étapes d'une Server Action saine.",
    },
    {
      id: "explain-safe-parse",
      text: "Je sais pourquoi `safeParse` est préférable à `parse` dans une Server Action.",
    },
    {
      id: "verify-session-for-user-mutation",
      text: "Je sais qu'une mutation utilisateur doit vérifier la session.",
    },
    {
      id: "type-server-action-return",
      text: "Je sais typer le retour d'une Server Action pour le composant client.",
    },
  ],
  resources: [
    "Documentation Next.js — Server Actions and mutations",
    "Documentation Zod — safeParse",
    "Documentation Next.js — forms and mutations",
  ],
};
