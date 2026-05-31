import type { LessonContent } from "../types";

export const usestateFundamentals: LessonContent = {
  slug: "usestate-fondamentaux",
  mentalModel:
    "`useState` is a memory box local to the component. Every time its setter is called, React re-renders the component with the new value. The value never changes during the current render — it will be available on the next render.",
  sections: [
    {
      title: "Why useState exists",
      body: [
        "A React component is a function that returns JSX. By default, it retains nothing between executions — each render starts from scratch.",
        "`useState` lets you 'remember' a value between renders. React stores that value outside the component function and re-injects it on every re-render.",
        "Without `useState`, a local variable would be reset on every render and the UI would never reflect user interactions.",
      ],
    },
    {
      title: "Basic syntax",
      body: [
        "`useState` takes an initial value as its argument and returns a tuple: `[currentValue, setterFunction]`.",
        "The naming convention is `[myValue, setMyValue]` — the setter is always prefixed with `set`.",
        "The initial value is only read once, on the first render. To avoid an expensive computation on every render, pass an initializer function: `useState(() => expensiveCalc())`.",
      ],
      codeExample: {
        language: "tsx",
        code: `"use client"

import { useState } from "react"

export function Counter() {
  const [count, setCount] = useState(0)

  return (
    <div>
      <p>Counter: {count}</p>
      <button onClick={() => setCount(count + 1)}>+1</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  )
}`,
      },
    },
    {
      title: "Updating state based on the previous value",
      body: [
        "When the new value depends on the current one, use the functional form of the setter: `setCount(prev => prev + 1)`.",
        "Without this form, two successive calls in the same handler would both use the same initial value (stale closure) and one of the increments would be lost.",
      ],
      codeExample: {
        language: "tsx",
        code: `// ❌ Problem: two rapid clicks only increment by 1
function handleDoubleIncrement() {
  setCount(count + 1) // count = 5
  setCount(count + 1) // count = 5 again (not 6!)
}

// ✅ Correct: each call receives the most recent value
function handleDoubleIncrement() {
  setCount(prev => prev + 1) // prev = 5 → 6
  setCount(prev => prev + 1) // prev = 6 → 7
}`,
      },
    },
    {
      title: "State with objects and arrays",
      body: [
        "React compares references, not deep values. To trigger a re-render, replace the entire object or array — never mutate it directly.",
        "For objects, use spread: `setUser(prev => ({ ...prev, name: 'Alice' }))`.",
        "For arrays: `setItems(prev => [...prev, newItem])` to add, `setItems(prev => prev.filter(i => i.id !== id))` to remove.",
      ],
      codeExample: {
        language: "tsx",
        code: `const [user, setUser] = useState({ name: "Alice", age: 30 })

// ❌ Direct mutation — no re-render
user.name = "Bob"
setUser(user)

// ✅ New object — re-render triggered
setUser(prev => ({ ...prev, name: "Bob" }))`,
      },
    },
    {
      title: "Dependencies and the rules of hooks",
      body: [
        "`useState` (like all hooks) can only be called at the top level of a component or a custom hook — never inside a condition, a loop, or a nested function.",
        "React identifies each `useState` by its call order. Changing the order between renders (via a condition) corrupts the internal state.",
      ],
      codeExample: {
        language: "tsx",
        code: `// ❌ Forbidden — conditional hook call
if (condition) {
  const [value, setValue] = useState(0) // React error
}

// ✅ Always at the top level
const [value, setValue] = useState(0)
if (condition) {
  setValue(42)
}`,
      },
    },
  ],
  commonMistakes: [
    "Mutating an object or array directly instead of creating a new reference — React doesn't detect the change and won't re-render.",
    "Reading state right after calling the setter and expecting the new value — it will only be available on the next render.",
    "Using `useState` for data that can be derived from other state — prefer a variable computed directly in the component body.",
    "Initializing state with a heavy computation without a lazy initializer: `useState(calc())` calls `calc` on every render, `useState(() => calc())` calls it only once.",
  ],
  bestPractices: [
    "Name state and its setter clearly: `[isOpen, setIsOpen]`, not `[val, setVal]`.",
    "Group related state into a single object if their values always change together.",
    "Prefer the functional form `set(prev => ...)` whenever the new value depends on the previous one.",
    "Keep state as low as possible in the tree — only lift it if multiple components need it.",
  ],
  whenToUse: [
    "For any local state of an interactive component: toggle, counter, controlled field, dynamic list.",
    "When a value needs to persist between renders but remains private to the component.",
  ],
  whenToAvoid: [
    "For server data — prefer TanStack Query (`useQuery`).",
    "For state shared between distant components in the tree — prefer Zustand or lift the state up.",
    "For a value that shouldn't trigger a re-render when it changes — prefer `useRef`.",
    "For values computable from other data — a local variable in the component is enough.",
  ],
  exercise: {
    prompt:
      "Create a `TodoList` component with a controlled text input and an 'Add' button. Each click should add an item to a list displayed below. A 'Delete' button on each item should remove it from the list.",
    correction: [
      "Two states: `const [text, setText] = useState('')` for the field, `const [items, setItems] = useState<string[]>([])` for the list.",
      "The input: `<input value={text} onChange={e => setText(e.target.value)} />`.",
      "Add: `setItems(prev => [...prev, text])` then `setText('')` to clear the field.",
      "Delete at index i: `setItems(prev => prev.filter((_, idx) => idx !== i))`.",
    ],
  },
  quiz: [
    {
      id: "useState-render-timing",
      question: "What happens if you read state right after calling its setter?",
      options: [
        "The state already has the new value",
        "The state still has the old value — the update is asynchronous",
        "React immediately triggers a synchronous re-render",
        "An error is thrown",
      ],
      correctOptionIndex: 1,
      explanation:
        "The setter schedules a re-render; the state doesn't change during the current render. The new value will be available on the next render.",
    },
    {
      id: "useState-object-mutation",
      question: "Why does directly mutating a state object not trigger a re-render?",
      options: [
        "React only watches primitive types",
        "React compares references: same reference = no change detected",
        "You need to use `useReducer` for objects",
        "State objects are frozen by React",
      ],
      correctOptionIndex: 1,
      explanation:
        "React uses `Object.is` to compare the old and new value. Mutating the object in place keeps the same reference — React sees no change and skips the re-render.",
    },
    {
      id: "useState-rule",
      question: "Why can't `useState` be called inside a condition?",
      options: [
        "It's a TypeScript limitation",
        "React identifies hooks by their call order — a conditional call changes that order",
        "Conditions are not supported in functional components",
        "It would cause an infinite re-render loop",
      ],
      correctOptionIndex: 1,
      explanation:
        "React maintains an internal list of hooks in the order they are called. If a condition skips a hook, the following hooks are shifted — React associates the wrong values with the wrong hooks.",
    },
  ],
  checklist: [
    {
      id: "understand-rerender",
      text: "I understand that calling a setter triggers a re-render and that the new value is not immediately available.",
    },
    {
      id: "functional-update",
      text: "I know how to use the functional form `set(prev => ...)` when the new value depends on the previous one.",
    },
    {
      id: "no-mutation",
      text: "I never mutate a state object or array directly — I always create a new reference.",
    },
    {
      id: "hooks-rule",
      text: "I always place hooks at the top level of the component, never inside a condition or loop.",
    },
    {
      id: "when-to-avoid",
      text: "I can identify when `useState` is not the right tool (server data, shared state, value without re-render).",
    },
  ],
  resources: [
    "React documentation — useState",
    "React documentation — Rules of Hooks",
  ],
};
