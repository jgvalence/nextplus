import type { LessonContent } from "../types";

export const userefDom: LessonContent = {
  slug: "useref-dom",
  mentalModel:
    "`useRef(initialValue)` returns a `{ current: value }` object whose **reference stays stable across renders**. Mutating `ref.current` does not trigger a re-render. Two uses: accessing a DOM node by passing the ref to `ref={}`, or storing a mutable value that must persist without triggering a render.",
  sections: [
    {
      title: "Two distinct uses of useRef",
      body: [
        "DOM access: passing `ref` to a JSX element (`<input ref={inputRef} />`) connects the ref to the real DOM node. `inputRef.current` is then the HTML element, available in effects and handlers.",
        "Persistent value: storing a value that must survive re-renders without causing them. Typically a timer ID, a 'component mounted' flag, or a previous value.",
        "The difference from `useState`: changing `ref.current` is silent — React doesn't know the value changed and doesn't re-render. That's a feature, not a bug.",
      ],
    },
    {
      title: "Accessing a DOM element",
      body: [
        "To access a DOM element: create `const ref = useRef<HTMLInputElement>(null)`, pass `ref={ref}` to the element, then read `ref.current` in a handler or `useEffect`.",
        "The ref is available in `useEffect` (after render) and in event handlers (during user interaction). It's not available during render — `ref.current` is `null` on the first render.",
        "Typical use cases: programmatic `focus()`, reading size (`getBoundingClientRect`), triggering a `click()` or `scroll()`.",
      ],
      codeExample: {
        language: "tsx",
        code: `import { useRef } from "react"

function SearchInput() {
  const inputRef = useRef<HTMLInputElement>(null)

  function handleButtonClick() {
    // Direct DOM access — no state needed
    inputRef.current?.focus()
  }

  return (
    <div>
      <input ref={inputRef} type="text" placeholder="Search..." />
      <button onClick={handleButtonClick}>
        Focus input
      </button>
    </div>
  )
}

// Example: scroll to an element
function Article() {
  const titleRef = useRef<HTMLHeadingElement>(null)

  return (
    <>
      <button onClick={() => titleRef.current?.scrollIntoView()}>
        Go to title
      </button>
      <h1 ref={titleRef}>My article</h1>
    </>
  )
}`,
      },
    },
    {
      title: "Storing a value between renders",
      body: [
        "Sometimes you need to retain a value between renders without triggering a re-render. `useRef` is the solution — it's a \"box\" React doesn't watch.",
        "Typical case: storing a timer ID (`setInterval`) to be able to cancel it later. Storing in state would cause a useless re-render on every change.",
        "Another common case: keeping the **previous value** of a prop or state to compare with the current value.",
      ],
      codeExample: {
        language: "tsx",
        code: `import { useRef, useEffect, useState } from "react"

// Storing a timer ID
function Stopwatch() {
  const [running, setRunning] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setElapsed(e => e + 100)
      }, 100)
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [running])

  return (
    <div>
      <p>{(elapsed / 1000).toFixed(1)}s</p>
      <button onClick={() => setRunning(r => !r)}>
        {running ? "Pause" : "Start"}
      </button>
    </div>
  )
}

// Keeping the previous value
function usePrevious<T>(value: T): T | undefined {
  const prevRef = useRef<T | undefined>(undefined)
  useEffect(() => {
    prevRef.current = value
  })
  return prevRef.current
}`,
      },
    },
    {
      title: "useRef vs useState — when to choose",
      body: [
        "Choose `useState` if changing the value should trigger a re-render to update the display.",
        "Choose `useRef` if the value is used in handlers or effects but should never appear directly in the rendered JSX.",
        "A common anti-pattern: reading `ref.current` in rendered JSX (`<p>{ref.current}</p>`). If the value changes, React doesn't know it needs to re-render — the display stays stale. Use `useState` in this case.",
      ],
      codeExample: {
        language: "tsx",
        code: `// ✅ useState — value is displayed, render must update
const [count, setCount] = useState(0)
return <p>Counter: {count}</p>

// ✅ useRef — value is only used in a handler, not in JSX
const latestValue = useRef(0)
function handleSave() {
  // Always the freshest value, even inside a stale closure
  saveToServer(latestValue.current)
}

// ❌ Anti-pattern — ref.current in JSX, display doesn't update
const countRef = useRef(0)
countRef.current += 1
return <p>Counter: {countRef.current}</p> // always shows 1!`,
      },
    },
  ],
  commonMistakes: [
    "Reading `ref.current` during render and displaying it in JSX — the component doesn't re-render when `ref.current` changes, the display stays stale.",
    "Accessing `ref.current` before the component mounts — the ref is `null` during the first render; it's only available in `useEffect` and event handlers.",
    "Using `useRef` where `useState` is needed, to avoid a re-render — if the value needs to be displayed, use `useState`.",
    "Typing the ref `useRef<HTMLInputElement>()` without `null` as the initial value — TypeScript will require `current` to be non-null, which can cause errors.",
  ],
  bestPractices: [
    "Always initialize with `null` for DOM refs: `useRef<HTMLElement>(null)`.",
    "Use optional chaining `ref.current?.focus()` to avoid errors if the ref isn't attached yet.",
    "Never read `ref.current` in rendered JSX — only in handlers and effects.",
    "For forwardRef (exposing a ref to a parent component), use `React.forwardRef` with `useImperativeHandle` to control what's exposed.",
  ],
  whenToUse: [
    "Directly accessing a DOM element: focus, scroll, measuring size.",
    "Storing a timer ID or subscription identifier to be able to cancel it.",
    "Keeping the previous value of a state or prop for comparison.",
    "Avoiding stale closures in handlers that need an always-fresh value.",
  ],
  whenToAvoid: [
    "When the value needs to be displayed in JSX — use `useState`.",
    "To share state between components — use `useState` + props or Zustand.",
    "As a substitute for `useState` to \"avoid re-renders\" — if the value needs to be reactive, use `useState`.",
  ],
  exercise: {
    prompt:
      "Create a `VideoPlayer` component with a native `<video>` tag. Use `useRef<HTMLVideoElement>(null)` to access it. Add two buttons: 'Play' that calls `videoRef.current?.play()` and 'Pause' that calls `videoRef.current?.pause()`. The component should have no `useState` — the playback state is managed directly by the DOM element.",
    correction: [
      "Create `const videoRef = useRef<HTMLVideoElement>(null)`.",
      "Pass `ref={videoRef}` to the `<video src='...'>` tag.",
      "Play button: `onClick={() => videoRef.current?.play()}`.",
      "Pause button: `onClick={() => videoRef.current?.pause()}`.",
      "No `useState` needed — we drive the DOM API directly via the ref.",
    ],
  },
  quiz: [
    {
      id: "useref-rerender",
      question: "What happens when you mutate `ref.current`?",
      options: [
        "React triggers a re-render to update the display",
        "Nothing special — React doesn't watch `ref.current`, no re-render is triggered",
        "React throws an error because refs are immutable",
        "The value is reset on the next render",
      ],
      correctOptionIndex: 1,
      explanation:
        "`ref.current` is a mutable property of an ordinary object. React doesn't observe it. Mutating it doesn't trigger a re-render. That's exactly why it's used to store values that don't need to cause a re-render (timer IDs, flags, previous values).",
    },
    {
      id: "useref-timing",
      question: "At what point is `ref.current` available (non-null) for a DOM ref?",
      options: [
        "During render, as soon as the JSX element is declared",
        "After the first render, in a `useEffect` or an event handler",
        "Immediately after `useRef(null)`",
        "Only in the parent component",
      ],
      correctOptionIndex: 1,
      explanation:
        "React attaches the ref to the DOM after rendering the component. During the render itself, `ref.current` is still `null`. That's why you access the ref in `useEffect` (which runs after render) or in user event handlers (which fire after the initial render).",
    },
    {
      id: "useref-vs-usestate",
      question: "You want to display how many times a button has been clicked. `useRef` or `useState`?",
      options: [
        "`useRef` — to avoid unnecessary re-renders",
        "`useState` — because the value is displayed in JSX and must trigger a re-render when it changes",
        "Both are equivalent for this use case",
        "`useRef` if the counter is small, `useState` if large",
      ],
      correctOptionIndex: 1,
      explanation:
        "The value needs to be displayed in JSX. If you use `useRef`, React doesn't know the value changed and the display stays stale. `useState` is the right answer: each `setCount` triggers a re-render that updates the display.",
    },
  ],
  checklist: [
    {
      id: "understand-ref-stable",
      text: "I understand that `ref.current` can be mutated without triggering a re-render — that's its fundamental difference from `useState`.",
    },
    {
      id: "know-dom-ref",
      text: "I know how to attach a ref to a DOM element with `ref={myRef}` and use it in a handler or `useEffect`.",
    },
    {
      id: "know-ref-timing",
      text: "I know `ref.current` is `null` during render — I only access it in handlers and effects.",
    },
    {
      id: "know-useref-vs-usestate",
      text: "I choose `useRef` for values that don't need to be displayed, and `useState` for reactive values.",
    },
  ],
};
