import type { LessonContent } from "../types";

export const tanstackQueryPratique: LessonContent = {
  slug: "tanstack-query-pratique",
  mentalModel:
    "`useQuery({ queryKey, queryFn })` fetches, caches, and synchronizes server data. `useMutation({ mutationFn })` executes a mutation then invalidates the affected queries. `queryKey` is the cache identifier — same keys = same cache. After a successful mutation, `queryClient.invalidateQueries({ queryKey })` forces a re-fetch of the affected data.",
  sections: [
    {
      title: "useQuery — reading data client-side",
      body: [
        "`useQuery` automatically manages loading, caching, revalidation, and errors. It returns `{ data, isLoading, isError, error, refetch }`.",
        "`queryKey` is an array — it identifies the data in the cache. `['posts']` for all posts, `['posts', postId]` for a specific post. If the key changes, a new request is triggered.",
        "`queryFn` must return a promise. In Next.js, it's often a call to a Route Handler (`/api/...`) or a `fetch` function.",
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
      if (!res.ok) throw new Error("Loading error")
      return res.json() as Promise<Post[]>
    },
    staleTime: 1000 * 60, // data is fresh for 1 minute
  })

  if (isLoading) return <p>Loading...</p>
  if (isError) return <p>Error loading data</p>

  return (
    <ul>
      {posts?.map(post => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  )
}

// Query with a parameter — queryKey includes the parameter
function PostDetail({ postId }: { postId: string }) {
  const { data: post } = useQuery({
    queryKey: ["posts", postId], // ← re-fetches if postId changes
    queryFn: () => fetch(\`/api/posts/\${postId}\`).then(r => r.json()),
    enabled: !!postId, // don't run if postId is empty
  })
  return <article>{post?.title}</article>
}`,
      },
    },
    {
      title: "useMutation — modifying data",
      body: [
        "`useMutation({ mutationFn })` wraps an operation that modifies data. It returns `{ mutate, isPending, isError, data }`.",
        "`onSuccess` is the success callback — this is where you invalidate queries to force a re-fetch of the updated data.",
        "`mutate(variables)` or `mutateAsync(variables)` triggers the mutation. `mutateAsync` returns a promise — useful when you want to `await` the result.",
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
      if (!res.ok) throw new Error("Creation error")
      return res.json()
    },
    onSuccess: () => {
      // Invalidate the posts cache — forces re-fetch
      queryClient.invalidateQueries({ queryKey: ["posts"] })
    },
    onError: (error) => {
      console.error("Error:", error.message)
    },
  })

  return (
    <button
      onClick={() => createPost({ title: "New post", content: "..." })}
      disabled={isPending}
    >
      {isPending ? "Creating..." : "Create post"}
    </button>
  )
}`,
      },
    },
    {
      title: "Integration with Server Actions",
      body: [
        "In a Next.js app, you can use TanStack Query with Server Actions instead of API Routes. The `mutationFn` calls the Server Action directly.",
        "This approach combines the security of Server Actions (server validation, auth) with TanStack Query's DX (cache, invalidation, loading states).",
        "Note: `useQuery` can't directly call a Server Action since they return values, not HTTP Responses. Use a Route Handler for reads or use Server Components.",
      ],
      codeExample: {
        language: "tsx",
        code: `"use client"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { createNote, deleteNote } from "@/actions/notes"

function NoteActions({ noteId }: { noteId: string }) {
  const queryClient = useQueryClient()

  const { mutate: remove, isPending } = useMutation({
    // Server Action called directly as mutationFn
    mutationFn: (id: string) => deleteNote(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] })
    },
  })

  return (
    <button onClick={() => remove(noteId)} disabled={isPending}>
      {isPending ? "Deleting..." : "Delete"}
    </button>
  )
}`,
      },
    },
    {
      title: "Optimistic updates",
      body: [
        "An optimistic update updates the UI **before** the server mutation has responded — the interface feels instant.",
        "If the mutation fails, `onError` receives the context from `onMutate` to **roll back** to the previous state.",
        "Pattern: save the state in `onMutate`, apply the optimistic update, roll back in `onError`, finalize in `onSettled`.",
      ],
      codeExample: {
        language: "tsx",
        code: `const queryClient = useQueryClient()

const { mutate: toggleLike } = useMutation({
  mutationFn: (postId: string) =>
    fetch(\`/api/posts/\${postId}/like\`, { method: "POST" }).then(r => r.json()),

  // 1. Before the request: optimistic update
  onMutate: async (postId) => {
    await queryClient.cancelQueries({ queryKey: ["posts", postId] })
    const previousPost = queryClient.getQueryData(["posts", postId])

    // Update the cache immediately
    queryClient.setQueryData(["posts", postId], (old: Post) => ({
      ...old,
      liked: !old.liked,
      likesCount: old.liked ? old.likesCount - 1 : old.likesCount + 1,
    }))

    return { previousPost } // context for rollback
  },

  // 2. On error: rollback
  onError: (_err, postId, context) => {
    queryClient.setQueryData(["posts", postId], context?.previousPost)
  },

  // 3. Always: re-fetch to sync with the server
  onSettled: (_, __, postId) => {
    queryClient.invalidateQueries({ queryKey: ["posts", postId] })
  },
})`,
      },
    },
    {
      title: "QueryClient configuration",
      body: [
        "The `QueryClient` is configured in `src/lib/query-client.ts`. Global `defaultOptions` apply to all queries.",
        "`staleTime`: how long data is considered fresh (no background re-fetch). Default: 0 (always stale).",
        "`gcTime` (formerly `cacheTime`): how long inactive data is kept in memory before garbage collection. Default: 5 minutes.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/lib/query-client.ts
import { QueryClient } from "@tanstack/react-query"

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60,      // 1 minute freshness
        gcTime: 1000 * 60 * 5,     // 5 minutes in inactive cache
        retry: 1,                   // 1 retry on error
        refetchOnWindowFocus: true, // re-fetch when tab regains focus
      },
    },
  })
}`,
      },
    },
  ],
  commonMistakes: [
    "Storing a query result in Zustand state — TanStack Query is already a cache, Zustand is redundant.",
    "Forgetting to invalidate queries after a mutation — the UI shows stale data.",
    "Using the same `queryKey` for different data — queries share the same cache and one overwrites the other.",
    "Not including parameters in the `queryKey` — changing a parameter doesn't re-fetch if the key is identical.",
    "Calling `mutate` in a `useEffect` without dependencies — this triggers the mutation on mount.",
  ],
  bestPractices: [
    "Centralize `queryKey`s in factories: `postKeys = { all: ['posts'], detail: (id: string) => ['posts', id] }`.",
    "Use `enabled: !!param` to not launch the query if a required parameter is absent.",
    "Invalidate at the broadest necessary level: `['posts']` invalidates all queries starting with `posts`.",
    "For data displayed immediately on page load, prefer a Server Component and `prefetchQuery` to hydrate server-side.",
  ],
  exercise: {
    prompt:
      "Create a `FavoriteButton` component that shows a ♡/♥ button for a lesson. Use `useQuery` to read the favorite state from `/api/favorites?lessonId=X` and `useMutation` to add/remove it via a Server Action `toggleFavorite(lessonId)`. Invalidate `['favorites', lessonId]` after the mutation. Implement the optimistic update so the button responds immediately.",
    correction: [
      "Query: `useQuery({ queryKey: ['favorites', lessonId], queryFn: () => fetch(...).then(r => r.json()) })`.",
      "Mutation: `mutationFn: () => toggleFavorite(lessonId)`.",
      "In `onMutate`: `queryClient.setQueryData(['favorites', lessonId], (old) => !old)`.",
      "In `onError`: `queryClient.setQueryData(['favorites', lessonId], context.previous)`.",
      "In `onSettled`: `queryClient.invalidateQueries({ queryKey: ['favorites', lessonId] })`.",
    ],
  },
  quiz: [
    {
      id: "querykey-role",
      question: "What is the `queryKey` for in TanStack Query?",
      options: [
        "It's the name of the SQL query executed server-side",
        "It's the cache identifier — same key = same cache, different key = new request",
        "It's an encryption key for sensitive data",
        "It's optional — TanStack Query generates a key automatically",
      ],
      correctOptionIndex: 1,
      explanation:
        "`queryKey` identifies an entry in TanStack Query's cache. Two components with `queryKey: ['posts']` share the same cache — only one fetch is made. Changing the key (e.g., `['posts', newId]`) triggers a new request. It's also what `invalidateQueries` uses to target which queries to invalidate.",
    },
    {
      id: "invalidate-after-mutation",
      question: "After creating a new post with `useMutation`, how do you ensure the post list updates?",
      options: [
        "Call `refetch()` on the list query",
        "Reload the page with `window.location.reload()`",
        "Call `queryClient.invalidateQueries({ queryKey: ['posts'] })` in `onSuccess`",
        "Update the Zustand state that stores posts",
      ],
      correctOptionIndex: 2,
      explanation:
        "`invalidateQueries` marks matching cache entries as stale and triggers a re-fetch if the query is active (component mounted). It's the standard pattern after a mutation — `onSuccess` is the right place as it only runs on success.",
    },
    {
      id: "optimistic-rollback",
      question: "In an optimistic update, why does `onMutate` return the previous context?",
      options: [
        "So TanStack Query can log the operation",
        "So `onError` can restore the previous state if the mutation fails",
        "To pass additional data to `mutationFn`",
        "It's optional — rollback is automatic",
      ],
      correctOptionIndex: 1,
      explanation:
        "`onMutate` returns a context (e.g., `{ previousData }`) that TanStack Query passes to `onError` as the third argument. If the mutation fails, `onError` uses this context to put the previous state back in the cache with `queryClient.setQueryData`. Without this mechanism, the UI would stay in the incorrect optimistic state.",
    },
  ],
  checklist: [
    {
      id: "know-usequery",
      text: "I know how to use `useQuery({ queryKey, queryFn })` and read `data`, `isLoading`, `isError`.",
    },
    {
      id: "know-usemutation",
      text: "I know how to use `useMutation` and invalidate affected queries in `onSuccess`.",
    },
    {
      id: "know-querykey",
      text: "I always include parameters in the `queryKey` so queries are correctly differentiated.",
    },
    {
      id: "know-vs-zustand",
      text: "I distinguish server state (TanStack Query) from UI state (Zustand) — I don't store query results in Zustand.",
    },
  ],
};
