import type { LessonContent } from "../types";

export const useeffectDependances: LessonContent = {
  slug: "useeffect-dependances",
  mentalModel:
    "`useEffect(fn, deps)` synchronise un composant avec un système extérieur (API, timer, abonnement, DOM). Il s'exécute **après** le rendu. `deps` contrôle quand il se ré-exécute : tableau vide = une seule fois au montage, valeurs = à chaque changement de ces valeurs, absent = après chaque rendu. La fonction retournée est le cleanup — elle s'exécute avant le prochain effet ou au démontage.",
  sections: [
    {
      title: "À quoi sert useEffect",
      body: [
        "React rend les composants de façon pure : une entrée de props/state produit un affichage. Mais certaines opérations ne peuvent pas être pures : requêtes réseau, timers, abonnements à des événements, manipulation directe du DOM.",
        "`useEffect` est la soupape d'évacuation pour ces *effets de bord*. Il garantit que l'opération s'exécute **après** que le DOM a été mis à jour — jamais pendant le rendu.",
        "Règle d'usage : si quelque chose peut être calculé pendant le rendu (transformation de données, filtrage, dérivation de state), ne pas mettre ça dans un `useEffect`. Réserver `useEffect` aux synchronisations avec l'extérieur.",
      ],
    },
    {
      title: "Le tableau de dépendances",
      body: [
        "Le second argument de `useEffect` est le tableau de dépendances. Il dicte quand l'effet se ré-exécute.",
        "`[]` vide : l'effet s'exécute une seule fois au montage du composant. Idéal pour charger des données initiales ou créer un abonnement.",
        "`[val1, val2]` : l'effet se ré-exécute chaque fois que `val1` ou `val2` change. React compare par référence (`Object.is`).",
        "Absent : l'effet s'exécute après chaque rendu. Presque toujours un bug — éviter.",
        "Important : `useEffect` (et tous les hooks React) ne fonctionnent que dans les **Client Components**. Un composant qui utilise `useState` ou `useEffect` doit obligatoirement avoir `\"use client\"` en tête de fichier. Le `fetch` dans cet exemple s'exécute dans le **navigateur**, pas sur le serveur.",
      ],
      codeExample: {
        language: "tsx",
        code: `"use client"
import { useState, useEffect } from "react"

function UserProfile({ userId }: { userId: string }) {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    // S'exécute quand userId change
    fetch(\`/api/users/\${userId}\`)
      .then(res => res.json())
      .then(data => setUser(data))
  }, [userId]) // ← dépendance : userId

  if (!user) return <p>Chargement...</p>
  return <p>{user.name}</p>
}`,
      },
    },
    {
      title: "La fonction de cleanup",
      body: [
        "La fonction retournée par `useEffect` est le *cleanup*. React l'exécute dans deux cas : avant de ré-exécuter l'effet (si les dépendances changent), et au démontage du composant.",
        "Le cleanup est obligatoire pour tout effet qui crée une ressource persistante : timer, abonnement, listener d'événement, connexion WebSocket.",
        "Sans cleanup, les ressources s'accumulent à chaque re-rendu et provoquent des fuites mémoire ou des comportements fantômes (un ancien abonnement qui met encore à jour un composant démonté).",
      ],
      codeExample: {
        language: "tsx",
        code: `useEffect(() => {
  const interval = setInterval(() => {
    setCount(c => c + 1)
  }, 1000)

  // Cleanup : stoppe l'intervalle avant le prochain effet ou au démontage
  return () => clearInterval(interval)
}, []) // une seule fois au montage


// Exemple avec un event listener
useEffect(() => {
  function handleResize() {
    setWidth(window.innerWidth)
  }
  window.addEventListener("resize", handleResize)
  return () => window.removeEventListener("resize", handleResize)
}, [])`,
      },
    },
    {
      title: "Éviter les boucles infinies",
      body: [
        "L'erreur la plus fréquente : déclarer un objet ou un tableau comme dépendance. En JavaScript, `{} !== {}` — un nouvel objet est créé à chaque rendu, ce qui re-déclenche l'effet, qui re-rend, qui crée un nouvel objet... boucle infinie.",
        "Solution : dépendre des valeurs primitives à l'intérieur de l'objet, ou mémoïser l'objet avec `useMemo`.",
        "Autre piège courant : setter `setState` dans un effet sans le conditionner — chaque `setState` re-rend, l'effet se ré-exécute, `setState` est rappelé...",
      ],
      codeExample: {
        language: "tsx",
        code: `// ❌ Boucle infinie — options est un nouvel objet à chaque rendu
useEffect(() => {
  fetch("/api/data", { ...options })
}, [options])

// ✅ Dépendre des primitives
useEffect(() => {
  fetch(\`/api/data?page=\${page}&limit=\${limit}\`)
}, [page, limit])

// ❌ Boucle infinie — setState sans condition
useEffect(() => {
  setData(transform(data)) // re-rend → effet → setState → re-rend...
}, [data])

// ✅ Conditionner ou dériver pendant le rendu
const transformed = useMemo(() => transform(data), [data])`,
      },
    },
    {
      title: "Fetch dans useEffect vs Server Components",
      body: [
        "Dans une app Next.js, la plupart des `useEffect` de chargement de données disparaissent : les Server Components fetchent directement côté serveur, sans délai côté client.",
        "`useEffect` pour du fetch reste pertinent pour des données spécifiques au client : position de scroll, état de connexion, données en temps réel via WebSocket.",
        "Si on doit quand même fetcher côté client, préférer TanStack Query (`useQuery`) qui gère le cache, le chargement et les erreurs — plutôt qu'un `useEffect` + `useState` manuel.",
      ],
      codeExample: {
        language: "tsx",
        code: `// ✅ Server Component — pas de useEffect nécessaire
async function UserProfile({ userId }: { userId: string }) {
  const user = await prisma.user.findUnique({ where: { id: userId } })
  return <p>{user?.name}</p>
}

// ✅ Client Component avec TanStack Query (si besoin de fetch client)
"use client"
import { useQuery } from "@tanstack/react-query"

function UserProfile({ userId }: { userId: string }) {
  const { data: user, isLoading } = useQuery({
    queryKey: ["user", userId],
    queryFn: () => fetch(\`/api/users/\${userId}\`).then(r => r.json()),
  })
  if (isLoading) return <p>Chargement...</p>
  return <p>{user?.name}</p>
}`,
      },
    },
  ],
  commonMistakes: [
    "Omettre le tableau de dépendances — l'effet s'exécute après chaque rendu, ce qui cause presque toujours un bug de performance ou une boucle infinie.",
    "Dépendre d'un objet ou d'un tableau entier créé pendant le rendu — chaque rendu crée une nouvelle référence, donc l'effet se ré-exécute indéfiniment.",
    "Ne pas retourner le cleanup pour les timers, abonnements et event listeners — ressources qui fuient ou effets fantômes après démontage.",
    "Mettre du code dans `useEffect` qui pourrait être calculé pendant le rendu (dérivation de données, filtrage) — inutile et source de latence.",
    "Appeler une fonction asynchrone directement : `useEffect(async () => {})` — le cleanup doit être une fonction synchrone. Déclarer la fonction async à l'intérieur.",
  ],
  bestPractices: [
    "Toujours déclarer toutes les valeurs utilisées dans l'effet dans le tableau de dépendances (règle ESLint `exhaustive-deps`).",
    "Pour les fonctions utilisées dans un effet, les déclarer à l'intérieur de l'effet ou les mémoïser avec `useCallback`.",
    "Toujours retourner un cleanup quand l'effet crée une ressource persistante.",
    "Avant d'écrire un `useEffect`, se demander : est-ce que ça peut être calculé pendant le rendu ou fait dans un Server Component ?",
    "Pour du fetch côté client, préférer TanStack Query plutôt qu'un `useEffect` + `useState` manuel.",
  ],
  whenToUse: [
    "Synchroniser avec un système extérieur : API externe, WebSocket, timer, localStorage.",
    "Ajouter ou retirer des event listeners sur `window` ou `document`.",
    "Déclencher une action en réponse au changement d'une valeur (ex: logger un changement de route).",
  ],
  whenToAvoid: [
    "Pour transformer ou dériver des données — le faire pendant le rendu ou avec `useMemo`.",
    "Pour fetcher des données dans une app Next.js — préférer un Server Component ou TanStack Query.",
    "Pour réinitialiser du state en réponse à un changement de props — utiliser une `key` ou calculer pendant le rendu.",
  ],
  exercise: {
    prompt:
      "Crée un composant `useWindowWidth` (hook personnalisé dans `src/hooks/use-window-width.ts`) qui retourne la largeur de la fenêtre en temps réel. Utiliser `useEffect` pour ajouter un listener sur `resize`, retourner le cleanup qui le retire, et initialiser le state avec `window.innerWidth`. Attention à ne pas accéder à `window` pendant le SSR.",
    correction: [
      "Initialiser le state avec `useState(0)` pour éviter l'accès à `window` pendant le SSR.",
      "Dans le `useEffect`, lire `window.innerWidth` pour initialiser la valeur réelle, puis ajouter `window.addEventListener('resize', handler)`.",
      "Retourner `() => window.removeEventListener('resize', handler)` comme cleanup.",
      "Tableau de dépendances vide `[]` — l'abonnement ne se crée qu'au montage.",
    ],
  },
  quiz: [
    {
      id: "effect-deps-empty",
      question: "Que se passe-t-il si on passe `[]` comme tableau de dépendances à `useEffect` ?",
      options: [
        "L'effet s'exécute après chaque rendu",
        "L'effet s'exécute une seule fois après le montage du composant",
        "L'effet ne s'exécute jamais",
        "L'effet s'exécute avant le premier rendu",
      ],
      correctOptionIndex: 1,
      explanation:
        "Un tableau vide signifie qu'il n'y a aucune dépendance qui peut changer. React exécute l'effet une seule fois après le premier rendu (montage), puis ne le ré-exécute jamais. Le cleanup s'exécutera au démontage.",
    },
    {
      id: "effect-cleanup",
      question: "Quand la fonction retournée par `useEffect` (le cleanup) s'exécute-t-elle ?",
      options: [
        "Uniquement au démontage du composant",
        "Avant chaque ré-exécution de l'effet, et au démontage",
        "Avant le premier rendu du composant",
        "Après chaque rendu, quel que soit le tableau de dépendances",
      ],
      correctOptionIndex: 1,
      explanation:
        "Le cleanup s'exécute dans deux situations : avant que l'effet se ré-exécute (quand les dépendances changent) pour nettoyer l'effet précédent, et quand le composant se démonte. C'est pour cela qu'on l'utilise pour retirer des event listeners ou stopper des timers.",
    },
    {
      id: "effect-object-dep",
      question: "Pourquoi dépendre d'un objet `options` créé pendant le rendu provoque une boucle infinie ?",
      options: [
        "Parce que React interdit les objets dans le tableau de dépendances",
        "Parce qu'un nouvel objet est créé à chaque rendu — référence différente → effet ré-exécuté → setState → re-rendu → nouvel objet...",
        "Parce que useEffect ne peut pas comparer les objets imbriqués",
        "Parce que les objets sont toujours `undefined` dans le tableau de dépendances",
      ],
      correctOptionIndex: 1,
      explanation:
        "React compare les dépendances avec `Object.is`. Deux objets distincts en mémoire ne sont jamais égaux même s'ils ont les mêmes propriétés : `{} !== {}`. À chaque rendu, un nouvel objet est créé, React détecte un changement de dépendance, ré-exécute l'effet, ce qui peut déclencher un setState, ce qui re-rend, et ainsi de suite.",
    },
    {
      id: "effect-vs-server",
      question: "Dans une app Next.js, quelle est la meilleure façon de charger des données initiales d'une page ?",
      options: [
        "`useEffect` + `useState` dans un Client Component",
        "Un Server Component qui fetchent directement (prisma, fetch) sans useEffect",
        "`useEffect` avec `async/await` directement dans le callback",
        "Un `useLayoutEffect` pour éviter le flash de contenu",
      ],
      correctOptionIndex: 1,
      explanation:
        "Les Server Components peuvent fetcher directement sans aucun `useEffect` ni state. Les données sont disponibles dès le rendu initial — pas de flash de chargement côté client. `useEffect` reste utile pour des données spécifiques au client (localisation, préférences navigateur, temps réel).",
    },
  ],
  checklist: [
    {
      id: "understand-effect-timing",
      text: "Je comprends que `useEffect` s'exécute après le rendu, pas pendant, et que son rôle est de synchroniser avec l'extérieur.",
    },
    {
      id: "know-deps-array",
      text: "Je sais que `[]` = une fois au montage, `[val]` = à chaque changement de `val`, absent = après chaque rendu (à éviter).",
    },
    {
      id: "know-cleanup",
      text: "Je retourne toujours un cleanup quand mon effet crée un timer, un listener ou un abonnement.",
    },
    {
      id: "avoid-object-deps",
      text: "Je ne mets pas d'objets ou de tableaux créés pendant le rendu dans le tableau de dépendances.",
    },
    {
      id: "prefer-server-component",
      text: "Dans Next.js, je préfère un Server Component ou TanStack Query plutôt qu'un useEffect + useState pour fetcher des données.",
    },
  ],
};
