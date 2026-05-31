import type { LessonContent } from "../types";

export const zustandPratique: LessonContent = {
  slug: "zustand-pratique",
  mentalModel:
    "`create((set, get) => ({ ...state, ...actions }))` defines a Zustand store. `set` merges the new state (no full spread needed). `get` reads the current state inside actions. Components subscribe with a selector: `useStore(s => s.value)` — only the component whose selector returns a new value re-renders.",
  sections: [
    {
      title: "When Zustand — a reminder of the framework",
      body: [
        "Zustand is for **shared UI state between distant components**: open/closed sidebar, theme, shopping cart, multi-step wizard state.",
        "Don't use Zustand for data coming from the database — that's TanStack Query's role. Don't use it for local component state — that's `useState`'s role.",
        "If two components need to share state and are distant in the React tree, Zustand avoids prop drilling without the verbosity of a React context.",
      ],
    },
    {
      title: "Creating a store",
      body: [
        "Zustand's `create()` takes a function that receives `set` and `get` and returns the initial state + actions.",
        "`set(partial)` merges `partial` into the existing state — equivalent to React's `setState` but without needing to spread the rest of the state.",
        "Convention: define types for state and actions, place the store in `src/store/`.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/store/ui-store.ts
import { create } from "zustand"

type UIState = {
  sidebarOpen: boolean
  theme: "light" | "dark"
  setSidebarOpen: (open: boolean) => void
  toggleSidebar: () => void
  setTheme: (theme: "light" | "dark") => void
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  theme: "light",

  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  toggleSidebar: () =>
    set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  setTheme: (theme) => set({ theme }),
}))`,
      },
    },
    {
      title: "Selectors — subscribing precisely",
      body: [
        "Passing a selector to `useStore` limits re-renders to the strict minimum: the component only re-renders if the value returned by the selector changes.",
        "Without a selector (`useStore()` with no argument), the component re-renders on every store modification — even for fields it doesn't use.",
        "For multiple values: either multiple `useStore(s => s.x)` calls, or a selector returning an object with a shallow comparison.",
      ],
      codeExample: {
        language: "tsx",
        code: `import { useUIStore } from "@/store/ui-store"

// ✅ Precise selector — re-renders only if sidebarOpen changes
function Sidebar() {
  const isOpen = useUIStore((s) => s.sidebarOpen)
  return <aside className={isOpen ? "w-64" : "w-0"}>...</aside>
}

// ✅ Action only — never re-renders (functions are stable)
function ToggleButton() {
  const toggle = useUIStore((s) => s.toggleSidebar)
  return <button onClick={toggle}>Menu</button>
}

// ❌ No selector — re-renders on every store change
function BadComponent() {
  const store = useUIStore()
  return <p>{store.theme}</p>
}`,
      },
    },
    {
      title: "Async actions",
      body: [
        "Zustand actions can be async — API calls, Server Actions. Update the store before and after the operation to manage loading and errors.",
        "`get()` returns the current state at any point — useful to read a value in an async action without capturing it at store creation.",
        "Keep Server Actions in `src/actions/` — Zustand stores call business functions, they don't contain Prisma logic.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/store/cart-store.ts
import { create } from "zustand"
import { addItemToCart, removeItemFromCart } from "@/actions/cart"

type CartItem = { id: string; name: string; quantity: number }

type CartState = {
  items: CartItem[]
  loading: boolean
  error: string | null
  addItem: (productId: string) => Promise<void>
  removeItem: (itemId: string) => Promise<void>
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  loading: false,
  error: null,

  addItem: async (productId) => {
    set({ loading: true, error: null })
    const result = await addItemToCart(productId)
    if (result.success) {
      set({ items: result.data, loading: false })
    } else {
      set({ error: result.error, loading: false })
    }
  },

  removeItem: async (itemId) => {
    // Optimistic update: remove immediately, rollback on error
    const previousItems = get().items
    set({ items: previousItems.filter((i) => i.id !== itemId) })
    const result = await removeItemFromCart(itemId)
    if (!result.success) {
      set({ items: previousItems, error: result.error })
    }
  },
}))`,
      },
    },
    {
      title: "Persistence with localStorage",
      body: [
        "Zustand's `persist` middleware automatically syncs the store with `localStorage` (or `sessionStorage`). State is restored on page reload.",
        "Choose which fields to persist with `partialize` — never persist auth tokens or sensitive data.",
        "Watch out for SSR: `localStorage` doesn't exist server-side. Use `skipHydration` and hydrate client-side in a `useEffect`.",
      ],
      codeExample: {
        language: "ts",
        code: `import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"

type ThemeState = {
  theme: "light" | "dark"
  setTheme: (t: "light" | "dark") => void
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: "light",
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: "theme-storage",
      storage: createJSONStorage(() => localStorage),
      // Only persist the 'theme' field, not actions
      partialize: (state) => ({ theme: state.theme }),
    }
  )
)`,
      },
    },
  ],
  commonMistakes: [
    "Storing server data (fetch results) in Zustand — use TanStack Query for that, Zustand is for UI state.",
    "Not using a selector: `const store = useMyStore()` — the component re-renders on every store change even for unused fields.",
    "Putting Prisma logic or fetch calls in the store — stores call Server Actions or service functions, they don't contain business logic.",
    "Forgetting to initialize the store with default values — TypeScript may flag `undefined` fields on access.",
  ],
  bestPractices: [
    "One store per functional domain: `useUIStore`, `useCartStore`, `useNotificationStore`.",
    "Always use a selector to subscribe: `useStore(s => s.value)`.",
    "Actions modify the store, components display it — no logic in components.",
    "To persist with `localStorage`, use the `persist` middleware and `partialize` to save only what's needed.",
  ],
  whenToUse: [
    "Shared UI state between components without a direct parent-child relationship (sidebar, theme, notifications).",
    "Shopping cart, multi-step wizard, multiple selection in a list.",
    "State that should survive navigation but not a page reload (without `persist`).",
  ],
  whenToAvoid: [
    "For data coming from the database — use TanStack Query.",
    "For state local to a single component — use `useState`.",
    "For URL-shareable parameters — use `useSearchParams`.",
  ],
  exercise: {
    prompt:
      "Create a `useNotificationStore` in `src/store/notification-store.ts`. It manages an array of notifications `{ id: string; message: string; type: 'success' | 'error' | 'info' }`. Actions: `addNotification(n)` which generates an id with `crypto.randomUUID()`, `removeNotification(id)`, `clearAll()`. Then create a `NotificationList` component that displays notifications and a close button.",
    correction: [
      "Create the `Notification` type and `NotificationState` with the array and 3 actions.",
      "In `addNotification`, use `set(s => ({ notifications: [...s.notifications, { ...n, id: crypto.randomUUID() }] }))`.",
      "In `removeNotification`, filter with `s.notifications.filter(n => n.id !== id)`.",
      "In the component, `const notifications = useNotificationStore(s => s.notifications)` and `const remove = useNotificationStore(s => s.removeNotification)`.",
    ],
  },
  quiz: [
    {
      id: "zustand-selector",
      question: "Why is it important to pass a selector to `useMyStore(s => s.value)` rather than `useMyStore()`?",
      options: [
        "For security — without a selector, the entire state is exposed",
        "The component only re-renders if the selector's value changes — without a selector, it re-renders on every store modification",
        "Without a selector, Zustand returns `undefined`",
        "Selectors allow modifying the store state",
      ],
      correctOptionIndex: 1,
      explanation:
        "Zustand compares the value returned by the selector with the previous value. If they're equal (`Object.is`), the component doesn't re-render. Without a selector, Zustand returns the entire store — any modification triggers a re-render, even for unused fields.",
    },
    {
      id: "zustand-vs-tanstack",
      question: "You're displaying a list of posts from the database on the client side. Zustand or TanStack Query?",
      options: [
        "Zustand — store posts in a global store",
        "TanStack Query — it's server state with caching, invalidation, and synchronization",
        "Both — Zustand for caching, TanStack Query for fetching",
        "useState — store locally in the component",
      ],
      correctOptionIndex: 1,
      explanation:
        "Data from the database is server state — TanStack Query is designed for it: automatic caching, revalidation, loading/error handling, background synchronization. Zustand is for UI state (sidebar, theme, cart) that only exists in the browser.",
    },
    {
      id: "zustand-set",
      question: "How does `set` work in Zustand?",
      options: [
        "It completely replaces the state — you must manually spread the previous state",
        "It merges the passed object into the existing state — no spreading needed",
        "It returns the new state without saving it",
        "It triggers a re-render in all components using the store",
      ],
      correctOptionIndex: 1,
      explanation:
        "Unlike React's `useState` where the setter replaces state, Zustand's `set` performs a shallow merge. `set({ sidebarOpen: false })` doesn't touch other store fields. To fully replace state, pass `true` as the second argument: `set(newState, true)`.",
    },
  ],
  checklist: [
    {
      id: "know-when-zustand",
      text: "I reserve Zustand for shared UI state — not server data (TanStack Query) or local state (useState).",
    },
    {
      id: "know-selector",
      text: "I always use a selector `useStore(s => s.value)` to limit re-renders.",
    },
    {
      id: "know-set-merge",
      text: "I know `set` merges state — no need to spread the entire store.",
    },
    {
      id: "know-store-structure",
      text: "My stores are in `src/store/`, one per functional domain, with explicit types.",
    },
  ],
};
