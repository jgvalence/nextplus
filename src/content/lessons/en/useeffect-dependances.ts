import type { LessonContent } from "../types";

export const useeffectDependances: LessonContent = {
  slug: "useeffect-dependances",
  mentalModel:
    "`useEffect(fn, deps)` synchronizes a component with an external system (API, timer, subscription, DOM). It runs **after** render. `deps` controls when it re-runs: empty array = once on mount, values = when those values change, omitted = after every render. The returned function is the cleanup — it runs before the next effect or on unmount.",
  sections: [
    {
      title: "What useEffect is for",
      body: [
        "React renders components purely: a given props/state input produces a given output. But some operations can't be pure: network requests, timers, event subscriptions, direct DOM manipulation.",
        "`useEffect` is the escape hatch for these *side effects*. It guarantees the operation runs **after** the DOM has been updated — never during render.",
        "Rule of thumb: if something can be computed during render (data transformation, filtering, state derivation), don't put it in a `useEffect`. Reserve `useEffect` for synchronizing with the outside world.",
      ],
    },
    {
      title: "The dependency array",
      body: [
        "The second argument of `useEffect` is the dependency array. It dictates when the effect re-runs.",
        "`[]` empty: the effect runs once after the component mounts. Ideal for loading initial data or creating a subscription.",
        "`[val1, val2]`: the effect re-runs every time `val1` or `val2` changes. React compares by reference (`Object.is`).",
        "Omitted: the effect runs after every render. Almost always a bug — avoid.",
        "Important: `useEffect` (and all React hooks) only work in **Client Components**. Any component using `useState` or `useEffect` must have `\"use client\"` at the top of the file. The `fetch` in this example runs in the **browser**, not on the server.",
      ],
      codeExample: {
        language: "tsx",
        code: `"use client"
import { useState, useEffect } from "react"

function UserProfile({ userId }: { userId: string }) {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    // Runs whenever userId changes
    fetch(\`/api/users/\${userId}\`)
      .then(res => res.json())
      .then(data => setUser(data))
  }, [userId]) // ← dependency: userId

  if (!user) return <p>Loading...</p>
  return <p>{user.name}</p>
}`,
      },
    },
    {
      title: "The cleanup function",
      body: [
        "The function returned by `useEffect` is the *cleanup*. React runs it in two cases: before re-running the effect (if dependencies change), and when the component unmounts.",
        "Cleanup is mandatory for any effect that creates a persistent resource: timer, subscription, event listener, WebSocket connection.",
        "Without cleanup, resources accumulate on each re-render and cause memory leaks or ghost behaviors (an old subscription still updating an unmounted component).",
      ],
      codeExample: {
        language: "tsx",
        code: `useEffect(() => {
  const interval = setInterval(() => {
    setCount(c => c + 1)
  }, 1000)

  // Cleanup: stops the interval before the next effect or on unmount
  return () => clearInterval(interval)
}, []) // once on mount


// Example with an event listener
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
      title: "Avoiding infinite loops",
      body: [
        "The most frequent mistake: declaring an object or array as a dependency. In JavaScript, `{} !== {}` — a new object is created on every render, re-triggering the effect, which re-renders, which creates a new object... infinite loop.",
        "Solution: depend on the primitive values inside the object, or memoize the object with `useMemo`.",
        "Another common trap: calling `setState` in an effect without a condition — each `setState` re-renders, the effect re-runs, `setState` is called again...",
      ],
      codeExample: {
        language: "tsx",
        code: `// ❌ Infinite loop — options is a new object every render
useEffect(() => {
  fetch("/api/data", { ...options })
}, [options])

// ✅ Depend on primitives
useEffect(() => {
  fetch(\`/api/data?page=\${page}&limit=\${limit}\`)
}, [page, limit])

// ❌ Infinite loop — setState without condition
useEffect(() => {
  setData(transform(data)) // re-renders → effect → setState → re-renders...
}, [data])

// ✅ Condition it or derive during render
const transformed = useMemo(() => transform(data), [data])`,
      },
    },
    {
      title: "Fetch in useEffect vs Server Components",
      body: [
        "In a Next.js app, most data-fetching `useEffect` calls disappear: Server Components fetch directly server-side, with no client-side delay.",
        "`useEffect` for fetching remains relevant for client-specific data: scroll position, connection state, real-time data via WebSocket.",
        "If you do need to fetch client-side, prefer TanStack Query (`useQuery`) which handles caching, loading, and errors — rather than a manual `useEffect` + `useState`.",
      ],
      codeExample: {
        language: "tsx",
        code: `// ✅ Server Component — no useEffect needed
async function UserProfile({ userId }: { userId: string }) {
  const user = await prisma.user.findUnique({ where: { id: userId } })
  return <p>{user?.name}</p>
}

// ✅ Client Component with TanStack Query (when client fetch is needed)
"use client"
import { useQuery } from "@tanstack/react-query"

function UserProfile({ userId }: { userId: string }) {
  const { data: user, isLoading } = useQuery({
    queryKey: ["user", userId],
    queryFn: () => fetch(\`/api/users/\${userId}\`).then(r => r.json()),
  })
  if (isLoading) return <p>Loading...</p>
  return <p>{user?.name}</p>
}`,
      },
    },
  ],
  commonMistakes: [
    "Omitting the dependency array — the effect runs after every render, almost always causing a performance bug or infinite loop.",
    "Depending on an object or array created during render — each render creates a new reference, so the effect re-runs endlessly.",
    "Not returning cleanup for timers, subscriptions, and event listeners — leaking resources or ghost effects after unmount.",
    "Putting code in `useEffect` that could be computed during render (data derivation, filtering) — unnecessary and a source of latency.",
    "Calling an async function directly: `useEffect(async () => {})` — the cleanup must be a synchronous function. Declare the async function inside the effect.",
  ],
  bestPractices: [
    "Always declare all values used in the effect in the dependency array (ESLint `exhaustive-deps` rule).",
    "For functions used inside an effect, declare them inside the effect or memoize with `useCallback`.",
    "Always return a cleanup when the effect creates a persistent resource.",
    "Before writing a `useEffect`, ask: can this be computed during render or done in a Server Component?",
    "For client-side fetching, prefer TanStack Query over a manual `useEffect` + `useState`.",
  ],
  whenToUse: [
    "Synchronizing with an external system: external API, WebSocket, timer, localStorage.",
    "Adding or removing event listeners on `window` or `document`.",
    "Triggering an action in response to a value change (e.g., logging a route change).",
  ],
  whenToAvoid: [
    "To transform or derive data — do it during render or with `useMemo`.",
    "To fetch data in a Next.js app — prefer a Server Component or TanStack Query.",
    "To reset state in response to a prop change — use a `key` or compute during render.",
  ],
  exercise: {
    prompt:
      "Create a `useWindowWidth` custom hook (in `src/hooks/use-window-width.ts`) that returns the current window width in real time. Use `useEffect` to add a `resize` listener, return the cleanup that removes it, and initialize state with `window.innerWidth`. Be careful not to access `window` during SSR.",
    correction: [
      "Initialize state with `useState(0)` to avoid accessing `window` during SSR.",
      "In the `useEffect`, read `window.innerWidth` to set the real initial value, then add `window.addEventListener('resize', handler)`.",
      "Return `() => window.removeEventListener('resize', handler)` as cleanup.",
      "Empty dependency array `[]` — the subscription is created only on mount.",
    ],
  },
  quiz: [
    {
      id: "effect-deps-empty",
      question: "What happens if you pass `[]` as the dependency array to `useEffect`?",
      options: [
        "The effect runs after every render",
        "The effect runs once after the component mounts",
        "The effect never runs",
        "The effect runs before the first render",
      ],
      correctOptionIndex: 1,
      explanation:
        "An empty array means there are no dependencies that can change. React runs the effect once after the first render (mount), then never re-runs it. The cleanup will run on unmount.",
    },
    {
      id: "effect-cleanup",
      question: "When does the function returned by `useEffect` (the cleanup) run?",
      options: [
        "Only when the component unmounts",
        "Before each re-run of the effect, and on unmount",
        "Before the first render of the component",
        "After every render, regardless of the dependency array",
      ],
      correctOptionIndex: 1,
      explanation:
        "The cleanup runs in two situations: before the effect re-runs (when dependencies change) to clean up the previous effect, and when the component unmounts. That's why it's used to remove event listeners or stop timers.",
    },
    {
      id: "effect-object-dep",
      question: "Why does depending on an `options` object created during render cause an infinite loop?",
      options: [
        "Because React forbids objects in the dependency array",
        "Because a new object is created on every render — different reference → effect re-runs → setState → re-render → new object...",
        "Because useEffect can't compare nested objects",
        "Because objects are always `undefined` in the dependency array",
      ],
      correctOptionIndex: 1,
      explanation:
        "React compares dependencies with `Object.is`. Two distinct objects in memory are never equal even if they have the same properties: `{} !== {}`. On each render, a new object is created, React detects a dependency change, re-runs the effect, which may trigger a setState, which re-renders, and so on.",
    },
    {
      id: "effect-vs-server",
      question: "In a Next.js app, what's the best way to load a page's initial data?",
      options: [
        "`useEffect` + `useState` in a Client Component",
        "A Server Component that fetches directly (prisma, fetch) without useEffect",
        "`useEffect` with `async/await` directly in the callback",
        "A `useLayoutEffect` to avoid content flash",
      ],
      correctOptionIndex: 1,
      explanation:
        "Server Components can fetch directly without any `useEffect` or state. Data is available from the initial render — no client-side loading flash. `useEffect` remains useful for client-specific data (geolocation, browser preferences, real-time).",
    },
  ],
  checklist: [
    {
      id: "understand-effect-timing",
      text: "I understand that `useEffect` runs after render, not during, and its role is to synchronize with the outside world.",
    },
    {
      id: "know-deps-array",
      text: "I know that `[]` = once on mount, `[val]` = on each change of `val`, omitted = after every render (avoid).",
    },
    {
      id: "know-cleanup",
      text: "I always return a cleanup when my effect creates a timer, listener, or subscription.",
    },
    {
      id: "avoid-object-deps",
      text: "I don't put objects or arrays created during render in the dependency array.",
    },
    {
      id: "prefer-server-component",
      text: "In Next.js, I prefer a Server Component or TanStack Query over useEffect + useState for fetching data.",
    },
  ],
};
