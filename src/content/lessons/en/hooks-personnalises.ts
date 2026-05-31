import type { LessonContent } from "../types";

export const hooksPersonnalises: LessonContent = {
  slug: "hooks-personnalises",
  mentalModel:
    "A custom hook is a plain JavaScript function whose name starts with `use` and that calls other hooks. It extracts reusable state logic out of a component. The component gets the interface (values, handlers) without knowing the internal details. Each hook call creates isolated state — two components using the same hook don't share their state.",
  sections: [
    {
      title: "Why create a custom hook",
      body: [
        "When the same logic with `useState` / `useEffect` / `useRef` repeats across multiple components, that's the signal to extract a custom hook.",
        "A custom hook doesn't return JSX — it returns values and functions. It's purely state logic, not UI.",
        "The `use` naming rule is mandatory: it lets React and linters (the `rules-of-hooks` rule) verify the hook isn't called conditionally.",
      ],
    },
    {
      title: "Anatomy of a custom hook",
      body: [
        "A custom hook is a function that can call `useState`, `useEffect`, `useRef`, `useCallback`, and all other hooks.",
        "It receives parameters as input and returns exactly what the consuming components need — nothing more, nothing less.",
        "Convention: place hooks in `src/hooks/` with the `use-` prefix in the filename (`use-window-size.ts`, `use-local-storage.ts`).",
      ],
      codeExample: {
        language: "tsx",
        code: `// src/hooks/use-local-storage.ts
import { useState, useEffect } from "react"

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    // Lazy initialization: read localStorage only once
    if (typeof window === "undefined") return initialValue
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue] as const
}

// Usage in a component — the interface is simple
function ThemeToggle() {
  const [theme, setTheme] = useLocalStorage("theme", "light")

  return (
    <button onClick={() => setTheme(t => t === "light" ? "dark" : "light")}>
      Theme: {theme}
    </button>
  )
}`,
      },
    },
    {
      title: "Data fetching hook",
      body: [
        "A very common pattern: encapsulating `useEffect` + `useState` to handle loading, data, and errors in a reusable hook.",
        "In Next.js, this type of hook remains useful for client-specific data (not available server-side) or when TanStack Query isn't configured for a particular case.",
        "The hook returns `{ data, isLoading, error }` — a consistent interface regardless of which API is being fetched.",
      ],
      codeExample: {
        language: "tsx",
        code: `// src/hooks/use-fetch.ts
import { useState, useEffect } from "react"

type FetchState<T> = {
  data: T | null
  isLoading: boolean
  error: string | null
}

export function useFetch<T>(url: string): FetchState<T> {
  const [state, setState] = useState<FetchState<T>>({
    data: null,
    isLoading: true,
    error: null,
  })

  useEffect(() => {
    let cancelled = false

    setState({ data: null, isLoading: true, error: null })

    fetch(url)
      .then(res => {
        if (!res.ok) throw new Error(\`HTTP \${res.status}\`)
        return res.json() as Promise<T>
      })
      .then(data => {
        if (!cancelled) setState({ data, isLoading: false, error: null })
      })
      .catch(err => {
        if (!cancelled) setState({ data: null, isLoading: false, error: err.message })
      })

    // Cleanup: ignore results if component unmounts or url changes
    return () => { cancelled = true }
  }, [url])

  return state
}

// Usage
function UserCard({ userId }: { userId: string }) {
  const { data: user, isLoading, error } = useFetch<User>(\`/api/users/\${userId}\`)

  if (isLoading) return <p>Loading...</p>
  if (error) return <p>Error: {error}</p>
  return <p>{user?.name}</p>
}`,
      },
    },
    {
      title: "Isolated state per instance",
      body: [
        "Each call to a custom hook creates **independent** state. Two components using `useLocalStorage('theme', 'light')` each have their own state — they're not synchronized.",
        "To share state between components, you need to lift state to a common ancestor, use a Zustand store, or go through a React context.",
        "This is a fundamental difference from global stores: a custom hook encapsulates local state, not global state.",
      ],
      codeExample: {
        language: "tsx",
        code: `function ComponentA() {
  const [count, increment] = useCounter(0)
  // count = 0, independent
  return <button onClick={increment}>{count}</button>
}

function ComponentB() {
  const [count, increment] = useCounter(0)
  // count = 0, independent — NOT the same state as ComponentA
  return <button onClick={increment}>{count}</button>
}

// To share, lift state to the ancestor or use Zustand
function Parent() {
  const [count, increment] = useCounter(0) // shared state
  return (
    <>
      <ComponentA count={count} onIncrement={increment} />
      <ComponentB count={count} onIncrement={increment} />
    </>
  )
}`,
      },
    },
  ],
  commonMistakes: [
    "Naming a hook without the `use` prefix — React can't verify hook rules, and ESLint won't detect conditional calls.",
    "Calling a custom hook conditionally (`if (x) useMyHook()`) — violation of hook rules, React will crash.",
    "Returning JSX from a custom hook — a hook returns values and functions, never JSX. For reusable JSX, create a component.",
    "Thinking two components using the same hook share their state — each call creates isolated state.",
  ],
  bestPractices: [
    "Place hooks in `src/hooks/` with the file named `use-<name>.ts`.",
    "Return a named object rather than an array if the hook exposes more than 2 values — `{ value, onChange, error }` is more readable than `[a, b, c]`.",
    "Document the returned interface with explicit TypeScript types.",
    "Test hooks with `renderHook` from React Testing Library rather than via a wrapper component.",
  ],
  whenToUse: [
    "When the same combination of `useState`/`useEffect` appears in more than one component.",
    "To encapsulate interactions with external APIs (localStorage, navigator, WebSocket).",
    "To separate state logic from display in a complex component.",
  ],
  whenToAvoid: [
    "To extract reusable JSX — create a component instead.",
    "To share global state — use Zustand or a React context.",
    "If the logic is only used in one component and won't likely be reused — keeping it inline is simpler.",
  ],
  exercise: {
    prompt:
      "Create a `useDebounce<T>(value: T, delay: number): T` hook in `src/hooks/use-debounce.ts`. It returns the debounced value — meaning the returned value only updates after `delay` ms without change. Use `useState` + `useEffect` with a `setTimeout` and its cleanup. This hook is useful to avoid triggering an API search on every keystroke.",
    correction: [
      "Create `const [debouncedValue, setDebouncedValue] = useState(value)`.",
      "In `useEffect`, create `const timer = setTimeout(() => setDebouncedValue(value), delay)`.",
      "Return `() => clearTimeout(timer)` as cleanup — if `value` changes before the delay, the old timer is cancelled.",
      "Dependency array: `[value, delay]`.",
      "Return `debouncedValue`.",
    ],
  },
  quiz: [
    {
      id: "custom-hook-naming",
      question: "Why must a custom hook's name start with `use`?",
      options: [
        "It's a style convention only, with no functional impact",
        "It lets React and linters verify that hook rules are respected (no conditional calls)",
        "It improves React's performance",
        "It's required by TypeScript to correctly infer types",
      ],
      correctOptionIndex: 1,
      explanation:
        "The ESLint `rules-of-hooks` rule analyzes code to detect hooks called conditionally or inside loops. It identifies hooks by their `use` prefix. Without this prefix, violations go unnoticed until a production crash.",
    },
    {
      id: "custom-hook-shared-state",
      question:
        "Two components use the same `useCounter()` hook. Do they share the same counter?",
      options: [
        "Yes — custom hooks are shared singletons",
        "No — each hook call creates independent state",
        "Yes, if the hook is imported from the same file",
        "It depends on whether the components are in the same React tree",
      ],
      correctOptionIndex: 1,
      explanation:
        "Custom hooks encapsulate local state. Each call to `useCounter()` creates its own internal `useState` variables, independent of all other calls. To share state, lift it to a common ancestor, a React context, or a Zustand store.",
    },
    {
      id: "custom-hook-vs-component",
      question: "What is the difference between a custom hook and a React component?",
      options: [
        "A hook returns JSX, a component returns values",
        "A hook returns values and functions (no JSX), a component returns JSX",
        "Both are interchangeable depending on context",
        "A hook can't use `useState`, unlike a component",
      ],
      correctOptionIndex: 1,
      explanation:
        "A React component returns JSX (which describes the UI). A custom hook returns values, functions, or objects — never JSX. If you need reusable UI, create a component. If you need reusable state logic, create a hook.",
    },
  ],
  checklist: [
    {
      id: "know-hook-naming",
      text: "All my custom hooks start with `use` and are in `src/hooks/`.",
    },
    {
      id: "know-hook-extraction",
      text: "I know when to extract a hook: duplicated useState/useEffect logic across multiple components.",
    },
    {
      id: "know-isolated-state",
      text: "I understand that each custom hook call creates isolated state — no automatic shared state.",
    },
    {
      id: "know-no-jsx",
      text: "I never return JSX from a custom hook — hooks for logic, components for UI.",
    },
    {
      id: "know-hook-rules",
      text: "I never call a hook conditionally or inside a loop.",
    },
  ],
};
