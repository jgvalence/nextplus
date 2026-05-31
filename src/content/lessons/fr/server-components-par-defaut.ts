import type { LessonContent } from "../types";

export const serverComponentsParDefaut: LessonContent = {
  slug: "server-components-par-defaut",
  mentalModel:
    "Dans l'App Router, le serveur est le point de départ naturel : on garde les composants serveur tant qu'aucun besoin client ne l'impose.",
  sections: [
    {
      title: "Pourquoi c'est utile",
      body: [
        "Les Server Components peuvent lire des données directement depuis une base ou un service, sans exposer de secrets au navigateur.",
        "Leur code ne fait pas partie du bundle JavaScript envoyé au client : ils disparaissent après le rendu et ne laissent que du HTML.",
        "Ils peuvent être `async` et utiliser `await` directement, sans `useEffect` ni état de chargement à gérer.",
      ],
    },
    {
      title: "Exemple réaliste",
      body: [
        "Une page qui liste des modules peut appeler Prisma directement dans le composant et rendre le résultat sans logique interactive.",
      ],
      codeExample: {
        language: "tsx",
        code: `// src/app/[lang]/modules/page.tsx
import { prisma } from "@/lib/prisma"

export default async function ModulesPage() {
  const modules = await prisma.module.findMany({
    orderBy: { position: "asc" },
  })

  return (
    <ul>
      {modules.map((mod) => (
        <li key={mod.id}>{mod.title}</li>
      ))}
    </ul>
  )
}`,
      },
    },
    {
      title: "Fetch en parallèle avec `Promise.all`",
      body: [
        "Si un composant a besoin de plusieurs données indépendantes, des `await` successifs créent une cascade : chaque appel attend la fin du précédent.",
        "Déclencher tous les appels simultanément avec `Promise.all` réduit le temps d'attente total à celui du plus lent.",
        "Cette technique s'applique dès que les données ne dépendent pas les unes des autres.",
      ],
      codeExample: {
        language: "tsx",
        code: `// À éviter : les appels s'exécutent en cascade
export default async function DashboardPage() {
  const user    = await prisma.user.findUnique({ where: { id: userId } }) // 50ms
  const modules = await prisma.module.findMany()                           // 40ms
  const progress = await prisma.userProgress.findMany({ where: { userId } }) // 30ms
  // Total : ~120ms — chaque appel attend le précédent
}

// À préférer : les appels partent en parallèle
export default async function DashboardPage() {
  const [user, modules, progress] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.module.findMany(),
    prisma.userProgress.findMany({ where: { userId } }),
  ])
  // Total : ~50ms — limité par le plus lent uniquement
}`,
      },
    },
    {
      title: "Ce qu'on ne peut pas faire côté serveur",
      body: [
        "Les hooks d'état, d'effet ou de navigation côté client, comme `useState`, `useEffect` ou `useRouter`, ne fonctionnent que dans les Client Components.",
        "Les événements comme `onClick` ne peuvent pas être attachés directement dans un Server Component.",
        "Les APIs navigateur (`window`, `document`, `localStorage`) ne sont pas disponibles côté serveur.",
      ],
    },
  ],
  commonMistakes: [
    "Ajouter `\"use client\"` par réflexe sur toute une page alors qu'une petite partie interactive suffirait.",
    "Utiliser Prisma dans un Client Component, ce qui exposerait les données brutes et les secrets au navigateur.",
    "Appeler une API REST dans un Server Component alors qu'un accès Prisma direct serait plus simple et plus sûr.",
  ],
  bestPractices: [
    "Commencer par un Server Component et n'ajouter `\"use client\"` que si un vrai besoin interactif apparaît.",
    "Lire les données au plus proche de l'endroit où elles sont affichées.",
    "Isoler la partie interactive dans un composant enfant dédié plutôt que de rendre le parent entier client.",
  ],
  whenToUse: [
    "Pour afficher des données lues depuis une base, un fichier ou une API externe.",
    "Pour des pages ou sections sans interactivité directe.",
    "Pour garder les secrets d'accès aux données côté serveur.",
  ],
  whenToAvoid: [
    "Dès qu'un hook d'état, d'effet ou de navigation côté client comme `useState`, `useEffect` ou `useRouter` est nécessaire dans ce composant.",
    "Dès qu'un événement utilisateur (`onClick`, `onChange`) doit être géré dans ce composant.",
  ],
  exercise: {
    prompt:
      "Tu as une page `/modules` qui affiche une liste de modules et un bouton `Rafraîchir` qui recharge les données côté client. Quelle partie peut rester Server Component ? Quelle partie doit devenir Client Component ?",
    correction: [
      "La liste des modules peut rester un Server Component : elle lit des données et rend du HTML.",
      "Le bouton `Rafraîchir` doit être un Client Component s'il déclenche un rechargement côté client — par exemple avec `router.refresh()`.",
      "La solution propre : extraire uniquement le bouton dans un composant `RefreshButton` avec `\"use client\"`, et laisser la page et la liste côté serveur.",
    ],
  },
  quiz: [
    {
      id: "default-component-type",
      question: "Quel est le type de composant par défaut dans l'App Router ?",
      options: [
        "Client Component",
        "Server Component",
        "Hybrid Component",
        "Static Component",
      ],
      correctOptionIndex: 1,
      explanation:
        "Dans l'App Router, tous les composants sont des Server Components par défaut. On opte pour le client avec `\"use client\"`.",
    },
    {
      id: "use-state-requirement",
      question: "Que faut-il ajouter pour utiliser `useState` dans un composant ?",
      options: [
        '`"use server"` en haut du fichier',
        '`"use client"` en haut du fichier',
        'Une directive `"use state"`',
        "Rien — `useState` fonctionne aussi dans les Server Components",
      ],
      correctOptionIndex: 1,
      explanation:
        "`useState` est un hook client uniquement. Ajouter `\"use client\"` indique à Next.js d'inclure ce composant dans le bundle navigateur.",
    },
    {
      id: "server-component-advantage",
      question:
        "Quel est un avantage des Server Components ?",
      options: [
        "Ils peuvent gérer des événements utilisateur comme `onClick`",
        "Leur code n'est pas envoyé au navigateur",
        "Ils ont accès à `localStorage`",
        "Ils s'exécutent dans le navigateur après l'hydratation",
      ],
      correctOptionIndex: 1,
      explanation:
        "Les Server Components sont rendus en HTML sur le serveur et leur code n'est pas inclus dans le bundle client, ce qui réduit le JavaScript envoyé au navigateur.",
    },
  ],
  checklist: [
    {
      id: "explain-server-default",
      text: "Je sais expliquer pourquoi un composant peut rester serveur par défaut.",
    },
    {
      id: "keep-prisma-server-side",
      text: "Je sais que Prisma doit rester côté serveur.",
    },
    {
      id: "identify-real-client-need",
      text: "Je sais repérer un cas qui nécessite réellement du client.",
    },
    {
      id: "use-async-server-component",
      text: "Je sais écrire un Server Component async qui lit des données.",
    },
  ],
  resources: [
    "Documentation Next.js — Server Components",
    "Documentation Next.js — Data fetching patterns",
  ],
};
