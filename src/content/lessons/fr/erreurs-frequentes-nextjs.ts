import type { LessonContent } from "../types";

export const erreursFrequentesNextjs: LessonContent = {
  slug: "erreurs-frequentes-nextjs",
  mentalModel:
    "Les erreurs Next.js les plus courantes proviennent de trois confusions : mélanger ce qui s'exécute côté serveur et côté client, ne pas comprendre quand le cache est invalidé, et mal utiliser les directives `\"use client\"` / `\"use server\"`. Chaque message d'erreur pointe vers une de ces trois catégories.",
  sections: [
    {
      title: "Hydration mismatch",
      body: [
        "L'erreur `Hydration failed because the initial UI does not match what was rendered on the server` survient quand le HTML généré par le serveur diffère du premier render côté client.",
        "Causes fréquentes : utiliser `Math.random()`, `Date.now()`, ou `new Date()` sans `suppressHydrationWarning`, lire `localStorage` ou `window` directement dans le corps du composant, ou rendre du contenu conditionnel basé sur un état non initialisé.",
        "Correction : déplacer les accès aux APIs navigateur dans `useEffect`, ou envelopper le composant dans `<ClientOnly>` (composant qui monte uniquement côté client).",
      ],
      codeExample: {
        language: "tsx",
        code: `// ❌ Hydration mismatch — Date différente entre serveur et client
export function Clock() {
  return <p>Il est {new Date().toLocaleTimeString()}</p>
}

// ✅ Correction — valeur côté client uniquement, dans useEffect
"use client"
import { useState, useEffect } from "react"

export function Clock() {
  const [time, setTime] = useState<string | null>(null)

  useEffect(() => {
    setTime(new Date().toLocaleTimeString())
    const interval = setInterval(() => {
      setTime(new Date().toLocaleTimeString())
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  if (!time) return null
  return <p>Il est {time}</p>
}`,
      },
    },
    {
      title: "Cache stale — données qui ne se mettent pas à jour",
      body: [
        "Après une mutation (création, modification, suppression), la page affiche les anciennes données. Cause : `revalidatePath` ou `revalidateTag` manquant dans la Server Action.",
        "Next.js cache agressivement les données des Server Components. Sans invalidation explicite après une mutation, le cache renvoie les anciennes données jusqu'à expiration.",
        "Solution : appeler `revalidatePath('/fr/modules/...')` ou `revalidateTag('lessons')` à la fin de chaque Server Action qui modifie des données affichées dans les pages.",
      ],
      codeExample: {
        language: "ts",
        code: `// ❌ Mutation sans revalidation — les données affichées ne changent pas
"use server"
export async function deleteLesson(slug: string) {
  await prisma.lesson.delete({ where: { slug } })
  // Oubli : pas de revalidatePath
}

// ✅ Avec revalidation
"use server"
import { revalidatePath } from "next/cache"

export async function deleteLesson(slug: string) {
  await prisma.lesson.delete({ where: { slug } })
  revalidatePath("/fr/modules") // Invalide le cache de la page modules
}`,
      },
    },
    {
      title: "Appel Prisma depuis un Client Component",
      body: [
        "L'erreur `PrismaClient is unable to run in this browser environment` ou `Cannot read properties of undefined (reading 'findMany')` survient quand Prisma est importé dans un fichier marqué `\"use client\"`.",
        "Prisma est une librairie Node.js — elle ne peut pas s'exécuter dans le navigateur. Tout import de `@/lib/prisma` dans un Client Component (direct ou transitif) déclenche cette erreur.",
        "Solution : déplacer les requêtes Prisma dans un Server Component parent, une Server Action, ou un Route Handler. Ne jamais importer `prisma` dans un fichier `\"use client\"`.",
      ],
      codeExample: {
        language: "tsx",
        code: `// ❌ Prisma dans un Client Component
"use client"
import { prisma } from "@/lib/prisma" // Erreur au runtime

export function LessonList() {
  // prisma n'existe pas dans le navigateur
  const lessons = await prisma.lesson.findMany()
  return <ul>{lessons.map(l => <li key={l.id}>{l.title}</li>)}</ul>
}

// ✅ Données chargées dans un Server Component, passées via props
// page.tsx (Server Component)
import { prisma } from "@/lib/prisma"
import { LessonList } from "./lesson-list"

export default async function Page() {
  const lessons = await prisma.lesson.findMany()
  return <LessonList lessons={lessons} />
}

// lesson-list.tsx (Client Component, reçoit les données via props)
"use client"
export function LessonList({ lessons }: { lessons: Lesson[] }) {
  return <ul>{lessons.map(l => <li key={l.id}>{l.title}</li>)}</ul>
}`,
      },
    },
    {
      title: "\"use client\" sur un composant qui importe un Server Component",
      body: [
        "L'erreur `You're importing a component that needs X. It only works in a Client Component but none of its parents are marked with \"use client\"` indique une dépendance inversée.",
        "Un fichier `\"use client\"` ne peut pas importer un Server Component (asynchrone ou qui utilise des APIs serveur). La frontière client ne peut traverser que dans un sens : serveur → client.",
        "Solution : passer le Server Component comme `children` prop au Client Component, ou restructurer pour que le Client Component n'ait pas à importer le Server Component directement.",
      ],
      codeExample: {
        language: "tsx",
        code: `// ❌ Client Component qui importe un Server Component
"use client"
import { ServerDataComponent } from "./server-data" // Erreur

export function Wrapper() {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <button onClick={() => setOpen(!open)}>Toggle</button>
      {open && <ServerDataComponent />}
    </div>
  )
}

// ✅ Le Server Component est passé comme children
// server-parent.tsx (Server Component)
import { Wrapper } from "./wrapper"
import { ServerDataComponent } from "./server-data"

export function ServerParent() {
  return (
    <Wrapper>
      <ServerDataComponent />
    </Wrapper>
  )
}

// wrapper.tsx (Client Component, reçoit children)
"use client"
export function Wrapper({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <button onClick={() => setOpen(!open)}>Toggle</button>
      {open && children}
    </div>
  )
}`,
      },
    },
    {
      title: "Server Action rejetée sans message d'erreur",
      body: [
        "Une Server Action retourne `{ error: 'Non authentifié' }` mais le composant n'affiche rien. Cause : le composant ne gère pas le cas d'erreur du retour de l'action.",
        "Les Server Actions ne `throw` pas par défaut en cas d'erreur métier — elles retournent un objet résultat. Si le composant ignore le retour ou ne vérifie pas la clé `error`, l'utilisateur ne voit rien.",
        "Solution : toujours vérifier le retour d'une Server Action et afficher un message en cas d'erreur.",
      ],
      codeExample: {
        language: "tsx",
        code: `// ❌ Retour ignoré — pas de feedback utilisateur
"use client"
export function SaveButton({ lessonSlug }: { lessonSlug: string }) {
  async function handleSave() {
    await saveNote({ lessonSlug, content: "..." })
    // Que se passe-t-il si l'action retourne { error: "..." } ?
  }
  return <button onClick={handleSave}>Sauvegarder</button>
}

// ✅ Retour vérifié et affiché
"use client"
import { useState } from "react"

export function SaveButton({ lessonSlug }: { lessonSlug: string }) {
  const [error, setError] = useState<string | null>(null)

  async function handleSave() {
    const result = await saveNote({ lessonSlug, content: "..." })
    if ("error" in result) {
      setError(result.error)
    }
  }

  return (
    <>
      <button onClick={handleSave}>Sauvegarder</button>
      {error && <p role="alert" className="text-destructive">{error}</p>}
    </>
  )
}`,
      },
    },
  ],
  commonMistakes: [
    "Lire `localStorage` ou `window` dans le corps d'un composant (en dehors de `useEffect`) — déclenche un hydration mismatch.",
    "Oublier `revalidatePath` après une mutation — les données affichées restent périmées.",
    "Importer `prisma` dans un fichier `\"use client\"` — plante au runtime.",
    "Ne pas vérifier le retour d'une Server Action — les erreurs passent silencieusement.",
  ],
  bestPractices: [
    "Lire le message d'erreur complet dans la console navigateur et dans les logs serveur — Next.js donne généralement le nom du fichier et la ligne.",
    "Pour un hydration mismatch, chercher la première différence entre le HTML serveur et le render client dans les DevTools.",
    "Après une mutation qui ne rafraîchit pas les données, vérifier que `revalidatePath` est bien appelé avec le bon chemin.",
    "Utiliser `\"use client\"` le plus bas possible dans l'arbre pour limiter la surface des erreurs liées aux imports côté client.",
  ],
  whenToUse: [
    "`useEffect` : pour tout accès aux APIs navigateur (`localStorage`, `window`, `document`) afin d'éviter le hydration mismatch.",
    "`revalidatePath` / `revalidateTag` : systématiquement après une mutation dans une Server Action.",
    "Pattern `children` prop : pour passer des Server Components à l'intérieur de Client Components.",
  ],
  whenToAvoid: [
    "Ne pas supprimer les messages d'erreur Next.js avec `suppressHydrationWarning` sans comprendre leur cause — c'est un masquage, pas une correction.",
    "Ne pas utiliser `router.refresh()` comme substitut à `revalidatePath` — `router.refresh()` est côté client et moins fiable pour invalider le cache serveur.",
  ],
  exercise: {
    prompt:
      "Tu vois cette erreur dans la console : `Error: Hydration failed because the initial UI does not match what was rendered on the server`. Le composant incriminé affiche un message \"Bonjour [nom]\" en lisant le nom depuis `localStorage`. Explique pourquoi l'erreur se produit et corrige le composant.",
    correction: [
      "Le serveur n'a pas accès à `localStorage` — il rend `\"Bonjour \"` (nom vide). Le client lit le nom depuis `localStorage` et rend `\"Bonjour Alice\"`. Les deux renders sont différents → hydration mismatch.",
      "Correction : initialiser l'état à `null` ou `''`, lire `localStorage` dans `useEffect`, et ne rendre le nom qu'après le montage côté client.",
      "`const [name, setName] = useState<string | null>(null)` + `useEffect(() => { setName(localStorage.getItem('name')) }, [])`.",
      "Pendant que `name` est `null`, afficher un état neutre (`null`, un skeleton, ou `'...'`) pour éviter tout mismatch.",
    ],
  },
  quiz: [
    {
      id: "debug-hydration-cause",
      question: "Quelle est la cause principale d'un hydration mismatch ?",
      options: [
        "Une requête Prisma lente côté serveur",
        "Un render différent entre le serveur et le premier render client",
        "Un import manquant dans le fichier",
        "Une Server Action qui échoue",
      ],
      correctOptionIndex: 1,
      explanation:
        "Next.js compare le HTML généré par le serveur avec le premier render React côté client. Si les deux diffèrent (valeur aléatoire, date, accès à localStorage), React ne peut pas hydrater le DOM existant et produit une erreur.",
    },
    {
      id: "debug-stale-cache",
      question: "Après une mutation réussie, la page affiche encore les anciennes données. Quelle est la cause la plus probable ?",
      options: [
        "La mutation a échoué silencieusement",
        "Le navigateur a mis en cache la page côté client",
        "`revalidatePath` ou `revalidateTag` est absent de la Server Action",
        "Le composant utilise `useState` au lieu de `useQuery`",
      ],
      correctOptionIndex: 2,
      explanation:
        "Next.js cache les résultats des Server Components. Sans `revalidatePath` ou `revalidateTag`, le cache n'est jamais invalidé après une mutation — la page continue de servir les données périmées.",
    },
    {
      id: "debug-prisma-client",
      question: "Pourquoi Prisma ne peut-il pas être importé dans un Client Component ?",
      options: [
        "C'est une limitation de TypeScript",
        "Prisma utilise des APIs Node.js (`fs`, `net`, `tls`) qui n'existent pas dans le navigateur",
        "Next.js bloque les imports de `@prisma/client` côté client",
        "Il faut utiliser Prisma Edge à la place",
      ],
      correctOptionIndex: 1,
      explanation:
        "Prisma Client est une librairie Node.js qui utilise des modules natifs (`net`, `tls`, le système de fichiers) pour se connecter à la base de données. Ces modules n'existent pas dans le navigateur — l'import échoue au runtime.",
    },
  ],
  checklist: [
    {
      id: "hydration-useeffect",
      text: "Je sais que les accès à localStorage, window et Date.now() doivent être dans useEffect pour éviter les hydration mismatches.",
    },
    {
      id: "revalidate-after-mutation",
      text: "J'appelle revalidatePath ou revalidateTag après chaque mutation dans une Server Action.",
    },
    {
      id: "no-prisma-client",
      text: "Je n'importe jamais prisma dans un fichier marqué \"use client\".",
    },
    {
      id: "check-action-return",
      text: "Je vérifie toujours le retour d'une Server Action et j'affiche un message en cas d'erreur.",
    },
  ],
  resources: [
    "Documentation Next.js — Error Handling",
    "Documentation React — Hydration",
    "Documentation Next.js — Caching and Revalidation",
  ],
};
