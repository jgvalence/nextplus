import type { LessonContent } from "../types";

export const usememoUsecallback: LessonContent = {
  slug: "usememo-usecallback",
  mentalModel:
    "`useMemo(fn, deps)` memoizes the **result** of a computation. `useCallback(fn, deps)` memoizes the **reference** of a function. Both avoid recomputing or recreating something on every render. Rule: only use them if the recomputation cost is measurable, or if an unstable reference causes cascade re-renders in child components.",
  sections: [
    {
      title: "Why references change on every render",
      body: [
        "In JavaScript, every function call creates new references for objects, arrays, and functions declared inside it. During a React render, everything declared in the component body is recreated.",
        "This becomes a problem when a value is passed as a prop to a `memo`-wrapped child component, or when it's in a dependency array of a `useEffect` or another hook.",
        "`useMemo` and `useCallback` keep the same reference in memory as long as dependencies don't change — React can then detect there was no change.",
      ],
    },
    {
      title: "useMemo — memoizing a computation",
      body: [
        "`useMemo(() => computation, deps)` runs the function and caches its result. On each render, if dependencies haven't changed, React returns the cached value without re-running the function.",
        "When to use it: expensive computations (sort, filter, aggregation) on large lists, or building an object whose stable reference is needed.",
        "Don't memoize every computation — `useMemo` has its own cost (dependency comparison, memory storage). A simple computation like `items.length` doesn't warrant memoization.",
      ],
      codeExample: {
        language: "tsx",
        code: `import { useMemo, useState } from "react"

function ProductList({ products }: { products: Product[] }) {
  const [search, setSearch] = useState("")
  const [sortBy, setSortBy] = useState<"name" | "price">("name")

  // Memoized: recomputes only if products, search, or sortBy changes
  const filtered = useMemo(() => {
    return products
      .filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => a[sortBy] > b[sortBy] ? 1 : -1)
  }, [products, search, sortBy])

  return (
    <>
      <input value={search} onChange={e => setSearch(e.target.value)} />
      <ul>{filtered.map(p => <li key={p.id}>{p.name}</li>)}</ul>
    </>
  )
}`,
      },
    },
    {
      title: "useCallback — memoizing a function",
      body: [
        "`useCallback(fn, deps)` is equivalent to `useMemo(() => fn, deps)` — it returns the same function reference as long as dependencies don't change.",
        "Its main use: preventing child components wrapped in `React.memo` from re-rendering unnecessarily because a function prop is recreated on every parent render.",
        "Also useful for functions in a `useEffect` dependency array — without `useCallback`, the effect re-runs on every render because the function is a new reference.",
      ],
      codeExample: {
        language: "tsx",
        code: `import { memo, useCallback, useState } from "react"

function Parent() {
  const [count, setCount] = useState(0)
  const [text, setText] = useState("") // ← state unrelated to Child

  // Without useCallback: typing in the input re-renders Parent
  //   → new reference → memo sees a change → Child re-renders needlessly
  // With useCallback: handleClick keeps the same reference as long as count doesn't change
  //   → memo blocks Child re-render when typing in the input
  const handleClick = useCallback(() => {
    console.log("count:", count)
  }, [count])

  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button onClick={() => setCount(c => c + 1)}>+1</button>
      <Child onClick={handleClick} />
    </>
  )
}

const Child = memo(function Child({ onClick }: { onClick: () => void }) {
  console.log("Child rendered") // visible in the browser console
  return <button onClick={onClick}>Action</button>
})

// Without useCallback — console shows "Child rendered" on every keystroke
// With useCallback  — console shows "Child rendered" only when count changes`,
      },
    },
    {
      title: "React.memo — only re-render when props change",
      body: [
        "`React.memo(Component)` wraps a component so it only re-renders when its props have changed. Without `memo`, a child component re-renders on every parent render, even if its props are identical.",
        "`memo` compares props by reference (`Object.is`). For it to be effective, object and function props passed to it must be stable — hence the usefulness of `useMemo` and `useCallback` in the parent.",
        "The complete triad: `memo` on the child component + `useCallback` for handlers + `useMemo` for objects passed as props.",
      ],
      codeExample: {
        language: "tsx",
        code: `import { memo, useCallback, useMemo } from "react"

// Child component — only re-renders if items or onSelect changes
const ItemList = memo(function ItemList({
  items,
  onSelect,
}: {
  items: Item[]
  onSelect: (id: string) => void
}) {
  return (
    <ul>
      {items.map(item => (
        <li key={item.id} onClick={() => onSelect(item.id)}>
          {item.name}
        </li>
      ))}
    </ul>
  )
})

function Parent({ allItems }: { allItems: Item[] }) {
  const [filter, setFilter] = useState("")

  // Stable reference for the filtered list
  const filtered = useMemo(
    () => allItems.filter(i => i.name.includes(filter)),
    [allItems, filter]
  )

  // Stable reference for the handler
  const handleSelect = useCallback((id: string) => {
    console.log("selected:", id)
  }, [])

  return <ItemList items={filtered} onSelect={handleSelect} />
}`,
      },
    },
    {
      title: "When NOT to memoize",
      body: [
        "Memoization isn't free: it consumes memory and adds the cost of dependency comparison on every render. For lightweight components, it can be slower than just recomputing.",
        "Don't memoize by default or as a precaution. Measure first with React DevTools Profiler to identify components that re-render unnecessarily.",
        "If a component isn't wrapped in `memo`, `useCallback` on its handlers is useless — props aren't compared anyway.",
      ],
      codeExample: {
        language: "tsx",
        code: `// ❌ Useless memoization — trivial computation
const doubled = useMemo(() => count * 2, [count])

// ✅ Just one line
const doubled = count * 2

// ❌ Useless useCallback if Child isn't in memo
const handleClick = useCallback(() => doSomething(), [])

// ✅ Regular function if the child re-renders anyway
function handleClick() { doSomething() }

// ✅ Relevant useMemo — sort on a large list
const sorted = useMemo(
  () => [...items].sort(compareFn),
  [items, compareFn]
)`,
      },
    },
  ],
  commonMistakes: [
    "Memoizing everything by default \"just in case\" — this adds complexity without real performance gains.",
    "Using `useCallback` on a handler without `memo` on the child component — useless because props aren't compared.",
    "Forgetting dependencies in `useMemo` or `useCallback` — the computation uses a stale (old) value without React knowing.",
    "Thinking `useMemo` prevents all re-renders — it memoizes a computation, not the component. To prevent re-renders, use `React.memo` on the component.",
    "Memoizing primitives (`string`, `number`) — they're compared by value, not reference, so `useMemo` adds nothing.",
  ],
  bestPractices: [
    "Start without memoization. Add it if React DevTools Profiler shows costly re-renders.",
    "The triad: `React.memo` on the child component + `useCallback` for functions + `useMemo` for objects passed as props.",
    "Always include all values used in `useMemo` / `useCallback` in the dependency array.",
    "Prefer moving state down the tree rather than memoizing — it's often simpler and more performant.",
  ],
  whenToUse: [
    "`useMemo`: expensive computations on large lists, building objects with stable references needed as props for `memo` components.",
    "`useCallback`: functions passed as props to `memo` components, functions in `useEffect` dependency arrays.",
    "`React.memo`: child components receiving stable props that re-render frequently due to the parent.",
  ],
  whenToAvoid: [
    "For simple computations or primitive values — the memoization cost exceeds the gain.",
    "If the child component isn't in `React.memo` — `useCallback` changes nothing.",
    "Before measuring the problem with the profiler.",
  ],
  exercise: {
    prompt:
      "Create a `FilterableTable` component that receives an array of 1000 `items: { id: string; name: string; category: string }[]`. Add a search input and a category selector. Memoize the filtered list with `useMemo`. Extract each row's rendering into a `TableRow` component wrapped in `React.memo`. Pass a memoized `onSelect` handler with `useCallback`.",
    correction: [
      "Declare `const filtered = useMemo(() => items.filter(...), [items, search, category])`.",
      "Create `const TableRow = memo(function TableRow({ item, onSelect }) { ... })`.",
      "Create `const handleSelect = useCallback((id: string) => { ... }, [])` in the parent.",
      "Verify in React DevTools Profiler that `TableRow` doesn't re-render when typing in the filter if the item isn't affected.",
    ],
  },
  quiz: [
    {
      id: "usememo-vs-usecallback",
      question: "What is the main difference between `useMemo` and `useCallback`?",
      options: [
        "`useMemo` is for primitive values, `useCallback` for objects",
        "`useMemo` memoizes the result of a function, `useCallback` memoizes the reference of the function itself",
        "`useCallback` is faster than `useMemo`",
        "There's no difference — they're aliases",
      ],
      correctOptionIndex: 1,
      explanation:
        "`useMemo(() => compute(), deps)` runs `compute` and caches its result (a value). `useCallback(fn, deps)` caches `fn` itself (a function reference). In fact, `useCallback(fn, deps)` is equivalent to `useMemo(() => fn, deps)`.",
    },
    {
      id: "memo-without-usecallback",
      question:
        "A child component is in `React.memo`. Its parent passes a handler defined with `function handleClick() {}`. What happens?",
      options: [
        "The child doesn't re-render — `memo` compares functions by their content",
        "The child re-renders on every parent render — the function is a new reference each render",
        "This causes a TypeScript error",
        "The child only re-renders if other props change",
      ],
      correctOptionIndex: 1,
      explanation:
        "`React.memo` compares props by reference (`Object.is`). A function declared in the component body is recreated on each render — it's a new reference, so `memo` detects a \"change\" and re-renders the child. To stabilize the reference, wrap the function in `useCallback`.",
    },
    {
      id: "usememo-when",
      question: "What's the general rule for deciding to use `useMemo`?",
      options: [
        "Use it for all computations — it's always more performant",
        "Use it only for primitive values",
        "Use it if the computation is expensive or if a stable reference is needed to avoid cascade re-renders",
        "Use it only in list components",
      ],
      correctOptionIndex: 2,
      explanation:
        "`useMemo` has its own cost: dependency comparison + memory allocation. For trivial computations, this cost can exceed the gain. Use it when the computation is measurably expensive (filtering/sorting large lists) or when a stable reference is needed for a dependency array or `memo` component props.",
    },
  ],
  checklist: [
    {
      id: "understand-reference-instability",
      text: "I understand why functions and objects declared in a component have a new reference on every render.",
    },
    {
      id: "know-usememo",
      text: "I know how to use `useMemo` to memoize an expensive computation or an object with a stable reference.",
    },
    {
      id: "know-usecallback",
      text: "I know how to use `useCallback` to stabilize a function reference passed to a `memo` component or used in a `useEffect`.",
    },
    {
      id: "know-react-memo",
      text: "I know how to wrap a component in `React.memo` to prevent re-renders when its props haven't changed.",
    },
    {
      id: "measure-before-optimize",
      text: "I measure with React DevTools Profiler before adding `useMemo` or `useCallback` — I don't memoize by default.",
    },
  ],
};
