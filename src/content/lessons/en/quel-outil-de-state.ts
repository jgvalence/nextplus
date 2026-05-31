import type { LessonContent } from "../types";

export const whichStateTool: LessonContent = {
  slug: "quel-outil-de-state",
  mentalModel:
    "State in a Next.js application falls into four categories: local state (`useState`), shared UI state (Zustand), server data (TanStack Query), and shareable parameters (URL). Picking the right tool means first identifying which category the need belongs to — not grabbing the most powerful option.",
  sections: [
    {
      title: "The four categories of state",
      body: [
        "Any piece of state can be classified along two axes: is it server data or UI state? And is it shared between distant components or local to one?",
        "This gives four slots: local state (useState), shared UI state (Zustand), client-side server data (TanStack Query), and URL parameters (useSearchParams).",
        "Most state bugs come from misclassification: using Zustand for server data, or URL state for something that doesn't need to be shareable.",
      ],
      codeExample: {
        language: "ts",
        code: `// Local state       → useState
// Modal open, counter, unsubmitted text field

// Shared UI state   → Zustand
// Sidebar open/closed, manual theme, cart

// Server data       → TanStack Query
// Product list, user profile, history

// URL parameters    → useSearchParams + router.push
// Active filter, page number, selected tab`,
      },
    },
    {
      title: "useState — local and ephemeral state",
      body: [
        "`useState` is the default starting point. It works whenever state is private to a component and no other component needs to know about it.",
        "If multiple components need the same state, two options: lift it up to their common ancestor, or move it to Zustand if the components are too far apart.",
        "Don't create a Zustand store by reflex for state that never leaves a single component — `useState` is simpler and more predictable.",
      ],
      codeExample: {
        language: "tsx",
        code: `"use client"

import { useState } from "react"

// ✅ useState is enough: the dialog is local to this component
export function DeleteButton({ id }: { id: string }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button onClick={() => setOpen(true)}>Delete</button>
      {open && (
        <ConfirmDialog
          onConfirm={() => { /* delete */ setOpen(false) }}
          onCancel={() => setOpen(false)}
        />
      )}
    </>
  )
}`,
      },
    },
    {
      title: "Zustand — shared UI state between distant components",
      body: [
        "Zustand fits when UI state must be accessible from components that have no direct parent-child relationship: a sidebar controlled from a button in the header, a theme shared between the layout and a preferences component.",
        "A Zustand store is a singleton — it persists for the browser session but is not synced to the server and is lost on page reload.",
        "Create stores in `src/store/` and expose them via custom hooks. Only store UI state in Zustand — never data coming from the database.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/store/sidebar.ts
import { create } from "zustand"

type SidebarStore = {
  isOpen: boolean
  toggle: () => void
  close: () => void
}

export const useSidebarStore = create<SidebarStore>((set) => ({
  isOpen: true,
  toggle: () => set((state) => ({ isOpen: !state.isOpen })),
  close: () => set({ isOpen: false }),
}))`,
      },
    },
    {
      title: "TanStack Query — server data on the client",
      body: [
        "TanStack Query manages data that has a server-side source of truth: item lists, user profiles, statistics. It handles caching, loading states, errors, and revalidation.",
        "`useQuery` to read, `useMutation` to write (with cache invalidation after the mutation). Never put `useQuery` data into a Zustand store — that duplicates the source of truth.",
        "In a Next.js app, Server Components read directly from the database. `useQuery` is for Client Components that need dynamic data in the browser.",
      ],
      codeExample: {
        language: "tsx",
        code: `"use client"

import { useQuery } from "@tanstack/react-query"

async function fetchProfile() {
  const res = await fetch("/api/profile")
  if (!res.ok) throw new Error("Network error")
  return res.json()
}

export function UserProfile() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["profile"],
    queryFn: fetchProfile,
  })

  if (isLoading) return <p>Loading...</p>
  if (error) return <p>Error</p>
  return <p>{data.name}</p>
}`,
      },
    },
    {
      title: "URL — shareable parameters",
      body: [
        "The URL is the best place for parameters the user needs to share, bookmark, or recover after a reload: search filters, page numbers, active tabs.",
        "`useSearchParams` to read, `router.push` or `router.replace` to write. The URL is free in terms of synchronization — no state to manage, no risk of divergence.",
        "Note: changing the URL triggers navigation and a re-render. Use `router.replace` instead of `router.push` for filters (avoids cluttering the navigation history).",
      ],
      codeExample: {
        language: "tsx",
        code: `"use client"

import { useSearchParams, useRouter } from "next/navigation"

export function SearchFilter() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const query = searchParams.get("q") ?? ""

  function handleChange(value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set("q", value)
    } else {
      params.delete("q")
    }
    router.replace(\`?\${params.toString()}\`)
  }

  return (
    <input
      value={query}
      onChange={(e) => handleChange(e.target.value)}
      placeholder="Search..."
    />
  )
}`,
      },
    },
  ],
  commonMistakes: [
    "Putting server data (DB list, profile) in Zustand instead of TanStack Query — you end up manually managing cache, loading, and errors.",
    "Using useState for a search filter — the user loses their search on reload and can't share it by link.",
    "Creating a Zustand store for state that never leaves a single component — `useState` is simpler and sufficient.",
    "Duplicating `useQuery` data into Zustand, creating two sources of truth that eventually diverge.",
  ],
  bestPractices: [
    "Start with `useState`. Lift state only when a parent component needs it. Move to Zustand only when the involved components are too far apart.",
    "Never store server-sourced data in Zustand — that's TanStack Query's territory.",
    "Prefer the URL for anything that should survive a reload or be shareable by link.",
    "Keep Zustand stores small and focused on a single UI domain (sidebar, theme, cart).",
  ],
  whenToUse: [
    "`useState`: local, private, ephemeral state (modal, field, counter).",
    "Zustand: shared UI state between distant components, persisting in the session (sidebar, theme).",
    "TanStack Query: data coming from the server, requiring caching and revalidation (DB list, profile).",
    "URL / `useSearchParams`: shareable parameters the user can bookmark or recover after reload (filters, pagination).",
  ],
  whenToAvoid: [
    "Zustand: don't use it for server data — TanStack Query is made for that.",
    "useState: don't use it for state shared between distant components — excessive prop-drilling is a signal to lift or move to Zustand.",
    "URL state: don't use it for sensitive or bulky data — the URL is public and length-limited.",
    "TanStack Query: not needed for purely UI state with no server source.",
  ],
  exercise: {
    prompt:
      "You're building a product catalog page with: (1) a keyword search bar, (2) a product list loaded from the database, (3) a collapsible sidebar visible across multiple pages, (4) a confirmation modal before adding to cart. Identify the right tool for each of these four pieces of state and justify your choice.",
    correction: [
      "(1) Search bar → URL (`useSearchParams` + `router.replace`): the filter must be shareable and survive a reload.",
      "(2) Product list → TanStack Query (`useQuery`): server data with cache, loading, and errors to manage.",
      "(3) Collapsible sidebar → Zustand: shared UI state between distant components (button in header, layout, sidebar itself).",
      "(4) Confirmation modal → `useState`: local, ephemeral, private to the add-to-cart button component.",
    ],
  },
  quiz: [
    {
      id: "state-tool-server-data",
      question:
        "A list of orders loaded from the database, displayed in a Client Component — which tool?",
      options: [
        "useState with a useEffect to fetch",
        "Zustand, to centralize data",
        "TanStack Query with useQuery",
        "URL state with useSearchParams",
      ],
      correctOptionIndex: 2,
      explanation:
        "TanStack Query is built for client-side server data: it handles caching, loading and error states, and revalidation automatically. `useState` + `useEffect` for fetching is the old approach — more verbose and less robust.",
    },
    {
      id: "state-tool-sidebar",
      question:
        "The open/closed state of a sidebar, accessible from a button in the header and from a mobile overlay — which tool?",
      options: [
        "useState inside the Header component",
        "Zustand — the components are too far apart for prop-drilling",
        "TanStack Query",
        "URL state — so the state survives a reload",
      ],
      correctOptionIndex: 1,
      explanation:
        "The header and the overlay are not in a direct parent-child relationship. Lifting state to a common ancestor is possible, but Zustand avoids prop-drilling across multiple levels and keeps the store focused on UI.",
    },
    {
      id: "state-tool-filter",
      question:
        "A category filter on a search page that users want to share by link with a colleague — which tool?",
      options: [
        "useState",
        "Zustand",
        "TanStack Query",
        "URL with useSearchParams and router.replace",
      ],
      correctOptionIndex: 3,
      explanation:
        "The URL is the only place that lets you share a parameter by link and recover it after a reload. `useState` or Zustand would lose the filter on navigation or refresh.",
    },
  ],
  checklist: [
    {
      id: "four-categories",
      text: "I know the four categories of state (local, shared UI, server data, URL) and can classify a need into one of them.",
    },
    {
      id: "zustand-vs-query",
      text: "I can distinguish Zustand (UI state with no server source) from TanStack Query (data that comes from the server).",
    },
    {
      id: "url-state",
      text: "I think of the URL for shareable filters and parameters, not useState.",
    },
    {
      id: "start-with-usestate",
      text: "I always start with useState and only move to a heavier tool when there's a real need.",
    },
  ],
  resources: [
    "Zustand Documentation — Getting Started",
    "TanStack Query v5 Documentation — Queries",
    "Next.js Documentation — useSearchParams",
  ],
};
