import type { LessonContent } from "../types";

export const revalidationCache: LessonContent = {
  slug: "revalidation-cache",
  mentalModel:
    "Après une mutation, les pages qui affichent les données modifiées doivent être invalidées dans le cache Next.js — c'est le rôle de `revalidatePath` et `revalidateTag`.",
  sections: [
    {
      title: "Pourquoi le cache pose problème après une mutation",
      body: [
        "Next.js met en cache les résultats des Server Components pour éviter de ré-exécuter les requêtes base de données à chaque visite. C'est performant, mais cela signifie qu'après une mutation, les anciennes données peuvent rester affichées.",
        "Sans invalidation explicite, un utilisateur qui marque une leçon comme terminée verra peut-être son dashboard inchangé jusqu'à ce que le cache expire.",
        "Les deux fonctions pour résoudre ce problème sont `revalidatePath` et `revalidateTag`. Elles s'appellent depuis une Server Action, juste après la mutation.",
      ],
    },
    {
      title: "revalidatePath — invalider une route entière",
      body: [
        "`revalidatePath(path)` invalide le cache d'une route spécifique. Au prochain accès, Next.js ré-exécute les Server Components de cette page.",
        "On peut cibler une page précise ou un layout avec le second argument `'layout'`. `'layout'` invalide la route ET tous ses enfants.",
      ],
      codeExample: {
        language: "ts",
        code: `import { revalidatePath } from "next/cache"

// Invalider une page précise
revalidatePath("/fr/dashboard")

// Invalider un segment de layout et tous ses enfants
// (ex : toutes les pages sous /fr/modules)
revalidatePath("/fr/modules", "layout")

// Invalider toutes les routes localisées d'une même page
revalidatePath("/[lang]/dashboard", "page")`,
      },
    },
    {
      title: "revalidateTag — invalider par étiquette",
      body: [
        "`revalidateTag` est plus précis : on étiquette les requêtes `fetch` à la source, puis on invalide toutes les pages qui utilisent ce tag en une seule ligne.",
        "Cela évite de lister toutes les routes affectées par une mutation — on invalide les données, pas les chemins.",
      ],
      codeExample: {
        language: "ts",
        code: `// 1. Étiqueter le fetch dans un Server Component
const data = await fetch("/api/progress", {
  next: { tags: ["user-progress"] },
})

// 2. Invalider le tag depuis la Server Action
import { revalidateTag } from "next/cache"

revalidateTag("user-progress")
// Toutes les pages qui ont fetchée avec ce tag sont invalidées`,
      },
    },
    {
      title: "Exemple concret dans une Server Action",
      body: [
        "Dans ce projet, `updateLessonCompletion` modifie la progression de l'utilisateur. Le dashboard et la page de la leçon affichent tous les deux cette progression — il faut invalider les deux.",
        "Avec `revalidatePath`, on cible chaque route. Avec `revalidateTag`, on centralise l'invalidation sur l'étiquette `'progress'` que l'on pose sur tous les fetches concernés.",
      ],
      codeExample: {
        language: "ts",
        code: `"use server"

import { revalidatePath } from "next/cache"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function updateLessonCompletion(input: unknown) {
  // ... validation et mutation ...

  await prisma.userProgress.upsert({ /* ... */ })

  // Invalider toutes les routes qui affichent la progression
  revalidatePath("/[lang]/dashboard", "page")
  revalidatePath("/[lang]/modules/[moduleSlug]/[lessonSlug]", "page")

  return { success: true }
}`,
      },
    },
    {
      title: "revalidatePath ou revalidateTag ?",
      body: [
        "Utilisez `revalidatePath` quand les routes impactées sont peu nombreuses et stables — c'est direct et lisible.",
        "Utilisez `revalidateTag` quand plusieurs pages non liées par l'arborescence affichent les mêmes données, ou quand la liste des routes peut évoluer. Poser un tag au niveau du fetch est plus robuste à long terme.",
        "Les deux approches sont correctes. La règle simple : si vous devez appeler `revalidatePath` trois fois ou plus dans la même action, c'est le signe qu'un tag serait plus adapté.",
      ],
    },
  ],
  commonMistakes: [
    "Oublier l'invalidation après une mutation — les données s'affichent, mais le cache retourne l'ancienne version.",
    "Invalider `/fr/dashboard` mais pas `/en/dashboard` dans une app bilingue — utiliser `[lang]` comme segment dynamique.",
    "Appeler `revalidatePath` avec un chemin qui ne correspond à aucune route — aucune erreur n'est levée, mais l'invalidation ne se produit pas.",
    "Confondre `revalidatePath` (invalide le cache de rendu) et `router.refresh()` (re-fetche la page côté client sans rechargement complet).",
  ],
  bestPractices: [
    "Appeler `revalidatePath` ou `revalidateTag` à la fin de la Server Action, après la mutation réussie.",
    "Poser des tags cohérents et réutilisables : `'progress'`, `'favorites'`, `'notes'` plutôt que des chaînes ad hoc.",
    "Dans une app bilingue, utiliser les segments dynamiques (`/[lang]/...`) dans `revalidatePath` pour couvrir toutes les locales.",
    "Documenter les tags utilisés dans un fichier centralisé (`src/lib/cache-tags.ts`) pour éviter les typos.",
  ],
  whenToUse: [
    "Après toute mutation en base qui modifie des données affichées dans un Server Component.",
    "Quand une API externe est modifiée et que son résultat est mis en cache.",
  ],
  whenToAvoid: [
    "Dans un Client Component — `revalidatePath` et `revalidateTag` sont des fonctions serveur. Les appeler depuis un composant client provoque une erreur.",
    "Pour des mises à jour optimistes : gérer l'état côté client avec TanStack Query `invalidateQueries` est plus adapté.",
  ],
  exercise: {
    prompt:
      "Dans `src/actions/favorites.ts`, la fonction `toggleFavorite` modifie les favoris d'un utilisateur mais n'invalide aucun cache. Ajoute les appels de revalidation appropriés pour que le dashboard et la page de leçon reflètent immédiatement le changement.",
    correction: [
      "Importer `revalidatePath` depuis `'next/cache'`.",
      "Appeler `revalidatePath('/[lang]/dashboard', 'page')` après la mutation.",
      "Appeler `revalidatePath('/[lang]/modules/[moduleSlug]/[lessonSlug]', 'page')` pour la page de leçon.",
      "Alternative : poser un tag `'favorites'` sur les fetches concernés et appeler `revalidateTag('favorites')`.",
    ],
  },
  quiz: [
    {
      id: "revalidate-when",
      question:
        "Quand faut-il appeler `revalidatePath` ou `revalidateTag` dans une Server Action ?",
      options: [
        "Avant la mutation, pour vider le cache en amont",
        "Après la mutation réussie, pour invalider les données obsolètes en cache",
        "Seulement si la page utilise `generateStaticParams`",
        "Ce n'est pas nécessaire — Next.js invalide automatiquement après chaque Server Action",
      ],
      correctOptionIndex: 1,
      explanation:
        "L'invalidation se fait après la mutation : on s'assure d'abord que la donnée est écrite en base, puis on demande à Next.js de régénérer les pages concernées au prochain accès.",
    },
    {
      id: "revalidatePath-vs-revalidateTag",
      question:
        "Quelle est la différence principale entre `revalidatePath` et `revalidateTag` ?",
      options: [
        "`revalidatePath` est plus rapide car il cible une seule page",
        "`revalidateTag` invalide par étiquette posée sur un fetch — utile quand plusieurs routes non liées affichent les mêmes données",
        "`revalidateTag` ne fonctionne qu'avec les API Routes, pas les Server Components",
        "Ils sont identiques — `revalidateTag` est juste un alias",
      ],
      correctOptionIndex: 1,
      explanation:
        "`revalidatePath` cible une route. `revalidateTag` cible toutes les pages qui ont utilisé un fetch étiqueté avec ce tag — plus flexible quand la même donnée apparaît sur plusieurs pages.",
    },
    {
      id: "revalidate-client-component",
      question:
        "Peut-on appeler `revalidatePath` depuis un Client Component ?",
      options: [
        "Oui, si on l'importe correctement",
        "Oui, mais seulement avec `useTransition`",
        "Non — c'est une fonction serveur, elle doit être appelée depuis une Server Action ou un Route Handler",
        "Oui, mais seulement côté navigateur, pas lors du SSR",
      ],
      correctOptionIndex: 2,
      explanation:
        "`revalidatePath` et `revalidateTag` sont des API serveur Next.js. Les appeler dans un Client Component déclenche une erreur à l'exécution. La revalidation doit toujours passer par une Server Action.",
    },
  ],
  checklist: [
    {
      id: "understand-why-cache-needs-revalidation",
      text: "Je comprends pourquoi le cache Next.js doit être invalidé après une mutation.",
    },
    {
      id: "know-revalidatePath",
      text: "Je sais utiliser `revalidatePath` pour invalider une route précise.",
    },
    {
      id: "know-revalidateTag",
      text: "Je sais poser un tag sur un fetch et invalider avec `revalidateTag`.",
    },
    {
      id: "choose-revalidate-strategy",
      text: "Je sais choisir entre `revalidatePath` et `revalidateTag` selon le contexte.",
    },
    {
      id: "server-only-revalidate",
      text: "Je sais que `revalidatePath` et `revalidateTag` sont des fonctions serveur uniquement.",
    },
  ],
  resources: [
    "Documentation Next.js — revalidatePath",
    "Documentation Next.js — revalidateTag",
    "Documentation Next.js — Data fetching and caching",
  ],
};
