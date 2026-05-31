import type { LessonContent } from "../types";

export const tanstackQueryPratique: LessonContent = {
  slug: "tanstack-query-pratique",
  mentalModel:
    "`useQuery({ queryKey, queryFn })` fetche, met en cache et synchronise des données serveur. `useMutation({ mutationFn })` exécute une mutation puis invalide les queries concernées. `queryKey` est l'identifiant du cache — mêmes clés = même cache. Après une mutation réussie, `queryClient.invalidateQueries({ queryKey })` force la re-fetch des données affectées.",
  sections: [
    {
      title: "useQuery — lire des données côté client",
      body: [
        "`useQuery` gère automatiquement le chargement, le cache, la revalidation et les erreurs. Il retourne `{ data, isLoading, isError, error, refetch }`.",
        "`queryKey` est un tableau — il identifie la donnée dans le cache. `['posts']` pour tous les posts, `['posts', postId]` pour un post spécifique. Si la clé change, une nouvelle requête est déclenchée.",
        "`queryFn` doit retourner une promesse. En Next.js, c'est souvent un appel à une Route Handler (`/api/...`) ou une fonction `fetch`.",
      ],
      codeExample: {
        language: "tsx",
        code: `"use client"
import { useQuery } from "@tanstack/react-query"

type Post = { id: string; title: string; content: string }

function PostList() {
  const { data: posts, isLoading, isError } = useQuery({
    queryKey: ["posts"],
    queryFn: async () => {
      const res = await fetch("/api/posts")
      if (!res.ok) throw new Error("Erreur de chargement")
      return res.json() as Promise<Post[]>
    },
    staleTime: 1000 * 60, // données fraîches pendant 1 minute
  })

  if (isLoading) return <p>Chargement...</p>
  if (isError) return <p>Erreur lors du chargement</p>

  return (
    <ul>
      {posts?.map(post => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  )
}

// Query avec paramètre — queryKey inclut le paramètre
function PostDetail({ postId }: { postId: string }) {
  const { data: post } = useQuery({
    queryKey: ["posts", postId], // ← re-fetch si postId change
    queryFn: () => fetch(\`/api/posts/\${postId}\`).then(r => r.json()),
    enabled: !!postId, // ne pas lancer si postId est vide
  })
  return <article>{post?.title}</article>
}`,
      },
    },
    {
      title: "useMutation — modifier des données",
      body: [
        "`useMutation({ mutationFn })` encapsule une opération qui modifie des données. Il retourne `{ mutate, isPending, isError, data }`.",
        "`onSuccess` est le callback de succès — c'est là qu'on invalide les queries pour forcer un re-fetch des données mises à jour.",
        "`mutate(variables)` ou `mutateAsync(variables)` déclenche la mutation. `mutateAsync` retourne une promesse — utile si on veut `await` le résultat.",
      ],
      codeExample: {
        language: "tsx",
        code: `"use client"
import { useMutation, useQueryClient } from "@tanstack/react-query"

function CreatePostForm() {
  const queryClient = useQueryClient()

  const { mutate: createPost, isPending } = useMutation({
    mutationFn: async (data: { title: string; content: string }) => {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error("Erreur de création")
      return res.json()
    },
    onSuccess: () => {
      // Invalider le cache des posts — force le re-fetch
      queryClient.invalidateQueries({ queryKey: ["posts"] })
    },
    onError: (error) => {
      console.error("Erreur:", error.message)
    },
  })

  return (
    <button
      onClick={() => createPost({ title: "Nouveau post", content: "..." })}
      disabled={isPending}
    >
      {isPending ? "Création..." : "Créer un post"}
    </button>
  )
}`,
      },
    },
    {
      title: "Intégration avec Server Actions",
      body: [
        "Dans une app Next.js, on peut utiliser TanStack Query avec des Server Actions plutôt que des API Routes. La `mutationFn` appelle directement la Server Action.",
        "Cette approche combine la sécurité des Server Actions (validation serveur, auth) avec la DX de TanStack Query (cache, invalidation, états de chargement).",
        "Attention : `useQuery` ne peut pas appeler directement une Server Action car elles retournent des valeurs, pas des Responses HTTP. Passer par une Route Handler pour les reads ou utiliser les Server Components.",
      ],
      codeExample: {
        language: "tsx",
        code: `"use client"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { createNote, deleteNote } from "@/actions/notes"

function NoteActions({ noteId }: { noteId: string }) {
  const queryClient = useQueryClient()

  const { mutate: remove, isPending } = useMutation({
    // Server Action appelée directement comme mutationFn
    mutationFn: (id: string) => deleteNote(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] })
    },
  })

  return (
    <button onClick={() => remove(noteId)} disabled={isPending}>
      {isPending ? "Suppression..." : "Supprimer"}
    </button>
  )
}`,
      },
    },
    {
      title: "Mise à jour optimiste",
      body: [
        "La mise à jour optimiste met à jour l'UI **avant** que la mutation côté serveur ait répondu — l'interface paraît instantanée.",
        "Si la mutation échoue, `onError` reçoit le contexte du callback `onMutate` pour **rollback** l'état précédent.",
        "Pattern : sauvegarder l'état dans `onMutate`, appliquer l'update optimiste, rollback dans `onError`, finaliser dans `onSettled`.",
      ],
      codeExample: {
        language: "tsx",
        code: `const queryClient = useQueryClient()

const { mutate: toggleLike } = useMutation({
  mutationFn: (postId: string) =>
    fetch(\`/api/posts/\${postId}/like\`, { method: "POST" }).then(r => r.json()),

  // 1. Avant la requête : mise à jour optimiste
  onMutate: async (postId) => {
    await queryClient.cancelQueries({ queryKey: ["posts", postId] })
    const previousPost = queryClient.getQueryData(["posts", postId])

    // Mettre à jour le cache immédiatement
    queryClient.setQueryData(["posts", postId], (old: Post) => ({
      ...old,
      liked: !old.liked,
      likesCount: old.liked ? old.likesCount - 1 : old.likesCount + 1,
    }))

    return { previousPost } // contexte pour le rollback
  },

  // 2. Si erreur : rollback
  onError: (_err, postId, context) => {
    queryClient.setQueryData(["posts", postId], context?.previousPost)
  },

  // 3. Toujours : re-fetch pour synchroniser avec le serveur
  onSettled: (_, __, postId) => {
    queryClient.invalidateQueries({ queryKey: ["posts", postId] })
  },
})`,
      },
    },
    {
      title: "Configuration du QueryClient",
      body: [
        "Le `QueryClient` est configuré dans `src/lib/query-client.ts`. Les options globales `defaultOptions` s'appliquent à toutes les queries.",
        "`staleTime` : durée pendant laquelle les données sont considérées fraîches (pas de re-fetch en arrière-plan). Défaut : 0 (toujours stale).",
        "`gcTime` (anciennement `cacheTime`) : durée de conservation des données inactives en mémoire avant garbage collection. Défaut : 5 minutes.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/lib/query-client.ts
import { QueryClient } from "@tanstack/react-query"

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60,      // 1 minute de fraîcheur
        gcTime: 1000 * 60 * 5,     // 5 minutes en cache inactif
        retry: 1,                   // 1 retry en cas d'erreur
        refetchOnWindowFocus: true, // re-fetch quand l'onglet retrouve le focus
      },
    },
  })
}`,
      },
    },
  ],
  commonMistakes: [
    "Stocker le résultat d'une query dans du state Zustand — TanStack Query est déjà un cache, Zustand est redondant.",
    "Oublier d'invalider les queries après une mutation — l'UI affiche des données obsolètes.",
    "Utiliser le même `queryKey` pour des données différentes — les queries partagent le même cache et l'une écrase l'autre.",
    "Ne pas inclure les paramètres dans le `queryKey` — changer de paramètre ne re-fetche pas si la clé est identique.",
    "Appeler `mutate` dans un `useEffect` sans dépendances — cela déclenche la mutation au montage.",
  ],
  bestPractices: [
    "Centraliser les `queryKey` dans des factories : `postKeys = { all: ['posts'], detail: (id: string) => ['posts', id] }`.",
    "Utiliser `enabled: !!param` pour ne pas lancer la query si un paramètre requis est absent.",
    "Invalider au niveau le plus large nécessaire : `['posts']` invalide toutes les queries qui commencent par `posts`.",
    "Pour les données affichées immédiatement au chargement de page, préférer un Server Component et `prefetchQuery` pour hydrater côté serveur.",
  ],
  exercise: {
    prompt:
      "Crée un composant `FavoriteButton` qui affiche un bouton ♡/♥ pour une leçon. Utilise `useQuery` pour lire l'état favori depuis `/api/favorites?lessonId=X` et `useMutation` pour l'ajouter/retirer via une Server Action `toggleFavorite(lessonId)`. Invalide `['favorites', lessonId]` après la mutation. Implémente la mise à jour optimiste pour que le bouton réponde immédiatement.",
    correction: [
      "Query : `useQuery({ queryKey: ['favorites', lessonId], queryFn: () => fetch(...).then(r => r.json()) })`.",
      "Mutation : `mutationFn: () => toggleFavorite(lessonId)`.",
      "Dans `onMutate` : `queryClient.setQueryData(['favorites', lessonId], (old) => !old)`.",
      "Dans `onError` : `queryClient.setQueryData(['favorites', lessonId], context.previous)`.",
      "Dans `onSettled` : `queryClient.invalidateQueries({ queryKey: ['favorites', lessonId] })`.",
    ],
  },
  quiz: [
    {
      id: "querykey-role",
      question: "À quoi sert le `queryKey` dans TanStack Query ?",
      options: [
        "C'est le nom de la requête SQL exécutée côté serveur",
        "C'est l'identifiant du cache — même clé = même cache, clé différente = nouvelle requête",
        "C'est une clé de chiffrement pour les données sensibles",
        "C'est optionnel — TanStack Query génère une clé automatiquement",
      ],
      correctOptionIndex: 1,
      explanation:
        "`queryKey` identifie une entrée dans le cache de TanStack Query. Deux composants avec `queryKey: ['posts']` partagent le même cache — un seul fetch est effectué. Changer la clé (ex: `['posts', newId]`) déclenche une nouvelle requête. C'est aussi ce qu'`invalidateQueries` utilise pour cibler les queries à invalider.",
    },
    {
      id: "invalidate-after-mutation",
      question: "Après avoir créé un nouveau post avec `useMutation`, comment s'assurer que la liste de posts se met à jour ?",
      options: [
        "Appeler `refetch()` sur la query de la liste",
        "Recharger la page avec `window.location.reload()`",
        "Appeler `queryClient.invalidateQueries({ queryKey: ['posts'] })` dans `onSuccess`",
        "Mettre à jour le state Zustand qui stocke les posts",
      ],
      correctOptionIndex: 2,
      explanation:
        "`invalidateQueries` marque les entrées du cache correspondantes comme stale et déclenche un re-fetch si la query est active (composant monté). C'est le pattern standard après une mutation — `onSuccess` est le bon endroit car il ne s'exécute qu'en cas de succès.",
    },
    {
      id: "optimistic-rollback",
      question: "Dans la mise à jour optimiste, pourquoi `onMutate` retourne-t-il le contexte précédent ?",
      options: [
        "Pour que TanStack Query puisse logger l'opération",
        "Pour que `onError` puisse restaurer l'état précédent si la mutation échoue",
        "Pour passer des données supplémentaires à `mutationFn`",
        "C'est optionnel — le rollback est automatique",
      ],
      correctOptionIndex: 1,
      explanation:
        "`onMutate` retourne un contexte (ex: `{ previousData }`) que TanStack Query passe à `onError` comme troisième argument. Si la mutation échoue, `onError` utilise ce contexte pour remettre l'état précédent dans le cache avec `queryClient.setQueryData`. Sans ce mécanisme, l'UI resterait dans l'état optimiste incorrect.",
    },
  ],
  checklist: [
    {
      id: "know-usequery",
      text: "Je sais utiliser `useQuery({ queryKey, queryFn })` et lire `data`, `isLoading`, `isError`.",
    },
    {
      id: "know-usemutation",
      text: "Je sais utiliser `useMutation` et invalider les queries concernées dans `onSuccess`.",
    },
    {
      id: "know-querykey",
      text: "J'inclus toujours les paramètres dans le `queryKey` pour que les queries se différencient correctement.",
    },
    {
      id: "know-vs-zustand",
      text: "Je distingue état serveur (TanStack Query) et état UI (Zustand) — je ne stocke pas les résultats de query dans Zustand.",
    },
  ],
};
