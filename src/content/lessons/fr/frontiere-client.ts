import type { LessonContent } from "../types";

export const frontiereClient: LessonContent = {
  slug: "frontiere-client",
  mentalModel:
    "On extrait uniquement la partie interactive dans un composant dédié — le reste de la page reste serveur et garde un accès direct à Prisma.",
  sections: [
    {
      title: "Quand l'utiliser",
      body: [
        "Un composant qui utilise `useState`, `useEffect`, des événements (`onClick`, `onChange`) ou des APIs navigateur (`window`, `localStorage`) doit être côté client.",
        "La directive `\"use client\"` se place en toute première ligne du fichier, avant les imports.",
        "Tous les composants importés par un Client Component deviennent eux aussi client, même sans la directive.",
      ],
    },
    {
      title: "La technique d'isolation",
      body: [
        "Au lieu de mettre `\"use client\"` sur toute une page, on extrait uniquement la partie interactive dans un composant dédié.",
        "La page reste Server Component. Elle importe le petit composant client et lui passe les données nécessaires en props.",
      ],
      codeExample: {
        language: "tsx",
        code: `// À éviter : toute la page devient client
"use client"
import { useState } from "react"
import { prisma } from "@/lib/prisma" // impossible côté client

export default function LessonPage() { ... }

// À préférer : seul le bouton interactif est client
// src/components/lesson-completion-toggle.tsx
"use client"
import { useTransition } from "react"
import { updateLessonCompletion } from "@/actions/progress"

export function LessonCompletionToggle({
  lessonSlug,
  completed,
  labels,
}: {
  lessonSlug: string
  completed: boolean
  labels: {
    markComplete: string
    completed: string
  }
}) {
  const [isPending, startTransition] = useTransition()

  function toggleCompletion() {
    startTransition(async () => {
      await updateLessonCompletion({
        lessonSlug,
        completed: !completed,
      })
    })
  }

  return (
    <button type="button" onClick={toggleCompletion} disabled={isPending}>
      {completed ? labels.completed : labels.markComplete}
    </button>
  )
}

// src/app/[lang]/modules/[moduleSlug]/[lessonSlug]/page.tsx
// Server Component — pas de "use client"
import { notFound } from "next/navigation"
import { LessonCompletionToggle } from "@/components/lesson-completion-toggle"
import { getLessonWithModule } from "@/services/modules"
import { getLessonCompletionStatus } from "@/services/progress"
import { auth } from "@/lib/auth"

export default async function LessonPage(
  { params }: {
    params: Promise<{
      lang: string
      moduleSlug: string
      lessonSlug: string
    }>
  }
) {
  const { lang, lessonSlug } = await params
  const session = await auth()
  const lesson = getLessonWithModule(lang, lessonSlug)

  if (!lesson) notFound()

  const completed = session?.user?.id
    ? await getLessonCompletionStatus(session.user.id, lesson.slug)
    : false

  return (
    <div>
      <h1>{lesson.title}</h1>
      <LessonCompletionToggle
        lessonSlug={lesson.slug}
        completed={completed}
        labels={{
          markComplete: "Marquer comme terminée",
          completed: "Leçon terminée",
        }}
      />
    </div>
  )
}`,
      },
    },
    {
      title: "Librairies tierces et providers",
      body: [
        "De nombreuses librairies populaires utilisent des APIs navigateur ou du contexte React — elles ne supportent pas les Server Components et nécessitent `\"use client\"`.",
        "Le pattern habituel consiste à les envelopper dans un composant dédié marqué `\"use client\"`, puis à placer ce wrapper dans le layout plutôt que dans les pages.",
        "Ainsi la librairie est initialisée une seule fois côté client, et les pages enfants restent des Server Components.",
      ],
      codeExample: {
        language: "tsx",
        code: `// src/components/providers.tsx
"use client"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ThemeProvider } from "next-themes"
import { useState } from "react"

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient())

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="system">
        {children}
      </ThemeProvider>
    </QueryClientProvider>
  )
}

// src/app/[lang]/layout.tsx — Server Component, pas de "use client"
import { Providers } from "@/components/providers"

export default function LocaleLayout({ children }: { children: React.ReactNode }) {
  return <Providers>{children}</Providers>
}`,
      },
    },
    {
      title: "Ce qui traverse la frontière",
      body: [
        "Un Server Component peut passer des données (props) à un Client Component.",
        "Un Client Component ne peut pas importer un module serveur (Prisma, secrets, `\"use server\"`).",
        "En revanche, un Server Component parent peut passer un autre Server Component en `children` d'un Client Component. Le Client Component reçoit du HTML déjà rendu — il ne sait pas d'où il vient.",
      ],
      codeExample: {
        language: "tsx",
        code: `// page.tsx — Server Component
import { ClientWrapper } from "./client-wrapper"
import { LessonList } from "./lesson-list"

export default async function Page() {
  return (
    <ClientWrapper>
      <LessonList /> {/* rendu côté serveur, passé comme HTML au client */}
    </ClientWrapper>
  )
}

// client-wrapper.tsx
"use client"
import { useState } from "react"

export function ClientWrapper({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(true)
  return (
    <div>
      <button onClick={() => setOpen(!open)}>Afficher / Masquer</button>
      {open && children}
    </div>
  )
}

// lesson-list.tsx — Server Component normal, accès Prisma possible
export async function LessonList() {
  const lessons = await prisma.lesson.findMany()
  return <ul>{lessons.map((l) => <li key={l.id}>{l.title}</li>)}</ul>
}`,
      },
    },
  ],
  commonMistakes: [
    "Mettre `\"use client\"` en haut de la page entière par confort alors qu'une petite partie interactive suffit.",
    "Importer Prisma dans un Client Component — cela provoque une erreur ou expose des données sensibles.",
    "Croire que `\"use client\"` empêche le rendu serveur : le composant est rendu en HTML au premier chargement, puis hydraté.",
    "Oublier que tous les imports d'un Client Component deviennent eux aussi client.",
  ],
  bestPractices: [
    "Extraire les parties interactives dans des composants dédiés au lieu d'élargir la frontière.",
    "Passer les données du serveur vers le client via props plutôt que de re-fetcher côté client.",
    "Nommer clairement les composants client pour les distinguer visuellement (ex. `complete-button.tsx`).",
  ],
  whenToUse: [
    "Pour tout composant qui utilise `useState`, `useEffect`, des hooks personnalisés basés sur eux, ou des APIs navigateur.",
    "Pour les gestionnaires d'événements utilisateur comme `onClick` ou `onChange`.",
    "Pour les bibliothèques tierces qui ne supportent pas les Server Components.",
  ],
  whenToAvoid: [
    "Éviter si le composant ne fait qu'afficher des données statiques ou lire depuis une source serveur.",
    "Éviter d'élargir la frontière à un parent quand seul un enfant en a besoin.",
  ],
  exercise: {
    prompt:
      "Tu as une page de leçon qui affiche le titre, le contenu, et un formulaire pour laisser un commentaire. Le formulaire a un champ texte et un bouton d'envoi avec état de chargement. Où placerais-tu `\"use client\"` ?",
    correction: [
      "Uniquement sur le composant du formulaire (`CommentForm` par exemple), pas sur la page entière.",
      "La page reste Server Component et importe `CommentForm` comme n'importe quel composant.",
      "Le titre et le contenu de la leçon restent rendus côté serveur avec un accès direct à Prisma.",
      "Le formulaire gère localement son état (`useState` pour le texte, l'état de chargement) sans affecter le reste de la page.",
    ],
  },
  quiz: [
    {
      id: "use-client-placement",
      question:
        "Vous avez une page de leçon qui affiche du contenu et un petit bouton d'achèvement. Où doit aller `\"use client\"` ?",
      options: [
        "En haut du fichier de la page de leçon",
        "Uniquement sur le composant bouton d'achèvement",
        "Sur chaque fichier du projet",
        "`\"use client\"` n'est pas nécessaire — les boutons fonctionnent partout",
      ],
      correctOptionIndex: 1,
      explanation:
        "Extrayez uniquement le bouton interactif dans un Client Component dédié. La page reste un Server Component et conserve un accès direct à Prisma.",
    },
    {
      id: "client-cannot-import",
      question:
        "Que se passe-t-il si vous importez Prisma directement dans un Client Component ?",
      options: [
        "Cela fonctionne normalement",
        "Next.js lève une erreur de build ou expose les secrets de la base de données au navigateur",
        "Prisma bascule automatiquement en mode compatible navigateur",
        "Le composant devient un Server Component",
      ],
      correctOptionIndex: 1,
      explanation:
        "Prisma contient du code Node.js spécifique et des secrets. L'importer dans un Client Component provoque une erreur de build et exposerait des informations sensibles.",
    },
    {
      id: "children-pattern",
      question:
        "Un Server Component peut-il passer un autre Server Component comme `children` à un Client Component ?",
      options: [
        "Non — les enfants d'un Client Component doivent aussi être des Client Components",
        "Oui — le parent rend l'enfant en HTML avant de le passer",
        "Uniquement si l'enfant utilise aussi `\"use client\"`",
        "Uniquement via une Route Handler",
      ],
      correctOptionIndex: 1,
      explanation:
        "Un Server Component parent peut passer des enfants Server Component à un Client Component. Le client reçoit du HTML déjà rendu — il ne voit jamais le code serveur.",
    },
  ],
  checklist: [
    {
      id: "name-client-component-reasons",
      text: "Je sais citer plusieurs raisons d'utiliser un Client Component.",
    },
    {
      id: "keep-client-boundary-small",
      text: "Je sais garder une frontière client réduite en extrayant les parties interactives.",
    },
    {
      id: "avoid-sensitive-server-imports",
      text: "Je comprends qu'un Client Component ne doit pas importer du code serveur sensible.",
    },
    {
      id: "pass-data-via-props",
      text: "Je sais passer des données du serveur vers un Client Component via props.",
    },
  ],
  resources: [
    "Documentation Next.js — Client Components",
    "Documentation Next.js — Composition patterns",
  ],
};
