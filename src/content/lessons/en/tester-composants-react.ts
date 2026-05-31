import type { LessonContent } from "../types";

export const testerComposantsReact: LessonContent = {
  slug: "tester-composants-react",
  mentalModel:
    "React Testing Library is built on a single principle: test what the user sees and does, not how the component is implemented. Find elements by their accessible role (`getByRole`), visible text (`getByText`), or form label (`getByLabelText`). Interactions go through `userEvent`, which simulates real events in the correct order.",
  sections: [
    {
      title: "React Testing Library principles",
      body: [
        "React Testing Library (RTL) renders a component in a jsdom environment and exposes an API to find elements in the DOM as a user would perceive them.",
        "The fundamental rule: never find an element by its CSS class or internal `id` — those implementation details change without affecting behavior. Find by accessible role, visible text, or form label.",
        "The `@testing-library/jest-dom` module adds expressive matchers: `toBeInTheDocument()`, `toBeDisabled()`, `toHaveTextContent()`. It's loaded via `setupFiles` in `vitest.config.ts`.",
      ],
    },
    {
      title: "Rendering a component and finding elements",
      body: [
        "`render(<MyComponent prop=\"value\" />)` mounts the component in a jsdom container. The function returns utilities (`getBy*`, `queryBy*`, `findBy*`) but you generally use `screen` — which searches across the whole DOM.",
        "`screen.getByRole('button', { name: 'Submit' })` finds an accessible button whose name is \"Submit\". The accessible name comes from the button's text, its `aria-label`, or `aria-labelledby`.",
        "Difference between `getBy*`, `queryBy*` and `findBy*`: `getBy` throws if not found (good for positive assertions), `queryBy` returns `null` (good for verifying absence), `findBy` is async and waits for the element to appear.",
      ],
      codeExample: {
        language: "tsx",
        code: `import { render, screen } from "@testing-library/react"
import { LessonQuiz } from "@/components/lesson-quiz"

it("displays the title and questions", () => {
  render(<LessonQuiz questions={questions} labels={labels} />)

  // Find by visible text
  expect(screen.getByText("Quiz")).toBeInTheDocument()

  // Find by role + accessible name
  expect(screen.getByRole("button", { name: "Submit" })).toBeInTheDocument()

  // Verify an element is absent (queryBy returns null when not found)
  expect(screen.queryByText("Score")).not.toBeInTheDocument()
})`,
      },
    },
    {
      title: "Simulating interactions with userEvent",
      body: [
        "`userEvent.setup()` creates an instance that simulates events in a realistic sequence: `pointerdown`, `pointerup`, `click`, etc. Always use `await user.click()` — it returns a Promise.",
        "Don't use `fireEvent` except in very specific cases — it fires a single low-level event without the intermediary events, which may not match what React expects.",
        "Place `userEvent.setup()` in each test or in a helper — not in `beforeEach`, since the instance is tied to the rendered component.",
      ],
      codeExample: {
        language: "tsx",
        code: `import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { LessonQuiz } from "@/components/lesson-quiz"

it("enables the button when all questions are answered", async () => {
  const user = userEvent.setup()
  render(<LessonQuiz questions={questions} labels={labels} />)

  // Button is disabled initially
  expect(screen.getByRole("button", { name: "Submit" })).toBeDisabled()

  // Click the answers
  await user.click(screen.getByText("Paris"))
  await user.click(screen.getByText("4"))

  // Button is now enabled
  expect(screen.getByRole("button", { name: "Submit" })).not.toBeDisabled()
})`,
      },
    },
    {
      title: "Testing states after interaction",
      body: [
        "After simulating an interaction, verify that the DOM reflects the new state: elements that appeared, elements that disappeared, updated text.",
        "For elements that appear asynchronously (after a request, after a delay), use `findBy*` which returns a Promise and waits for the element to appear.",
        "A well-tested component covers: the initial state, each important transition (interaction → new state), and edge states (no data, invalid data).",
      ],
      codeExample: {
        language: "tsx",
        code: `it("displays the score and explanations after submission", async () => {
  const user = userEvent.setup()
  render(<LessonQuiz questions={questions} labels={labels} />)

  // Answer the questions
  await user.click(screen.getByText("Paris"))  // correct
  await user.click(screen.getByText("3"))      // incorrect

  // Submit
  await user.click(screen.getByRole("button", { name: "Submit" }))

  // Verify elements that appeared
  expect(screen.getByText(/Score: 1 \/ 2/)).toBeInTheDocument()
  expect(screen.getByText(/Paris is the capital of France\./)).toBeInTheDocument()

  // Verify we can retry
  expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument()
})`,
      },
    },
    {
      title: "Reset and independent tests",
      body: [
        "RTL mounts each `render()` in a clean container. After each test, the DOM is cleaned up automatically (via `afterEach(cleanup)`, called automatically with Vitest in globals mode).",
        "Each test must be independent: it renders its own component with the needed props, simulates its own interactions, and makes its own assertions. No sharing of rendered components between tests.",
        "If a component needs a context (TanStack Query Provider, ThemeProvider), wrap it in a wrapper passed to `render`: `render(<Component />, { wrapper: Providers })`.",
      ],
    },
  ],
  commonMistakes: [
    "Finding elements by CSS class (`querySelector('.btn')`) — fragile to refactoring and doesn't test accessibility.",
    "Using `fireEvent.click` instead of `userEvent.click` — `fireEvent` doesn't simulate the full event sequence and can produce false positives.",
    "Forgetting `await` before `user.click()` or `user.type()` — these operations are async and React may not have updated the DOM if you don't wait.",
    "Testing internal state (a `useState` value) instead of the DOM — what matters is what the user sees, not React variables.",
  ],
  bestPractices: [
    "Prefer `getByRole` — it's the query closest to what a user (or screen reader) perceives.",
    "Use `screen` rather than utilities returned by `render` — `screen` is easier to debug and independent of the container.",
    "When a test fails, use `screen.debug()` to print the current DOM to the console.",
    "Name tests like user specifications: `it('displays the score after quiz submission', ...)`.",
  ],
  whenToUse: [
    "For testing Client Components that have interactive behavior (state, events).",
    "To verify that a component correctly displays its props.",
    "To test the visual states of a component (empty, loaded, error, disabled).",
  ],
  whenToAvoid: [
    "For testing Server Components — they have no interactive logic and are better verified with an E2E test or by inspecting the rendered HTML.",
    "For testing Server Action logic — use a dedicated Vitest integration test.",
  ],
  exercise: {
    prompt:
      "Look at the `LessonQuiz` component in `src/components/lesson-quiz.tsx` and the existing tests in `src/components/__tests__/lesson-quiz.test.tsx`. Add a test that verifies that after a retry (clicking \"Retry\"), the Submit button is disabled again. Refer to the existing tests for the structure and test data.",
    correction: [
      "In the test file, add a new `it('resets the quiz after retry', async () => {...})`.",
      "Create `const user = userEvent.setup()` and render the component with `render(<LessonQuiz questions={questions} labels={labels} />)`.",
      "Answer all questions: `await user.click(screen.getByText('Paris'))` and `await user.click(screen.getByText('4'))`.",
      "Submit: `await user.click(screen.getByRole('button', { name: 'Submit' }))`.",
      "Click Retry: `await user.click(screen.getByRole('button', { name: 'Retry' }))`.",
      "Verify the Submit button is disabled again: `expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled()`.",
    ],
  },
  quiz: [
    {
      id: "getByRole",
      question: "Why is `getByRole('button', { name: 'Submit' })` preferred over `querySelector('.btn-submit')`?",
      options: [
        "Because `getByRole` is faster",
        "Because it tests accessibility and visible behavior, not a CSS detail that can change without impact",
        "Because `querySelector` doesn't work with jsdom",
        "Because `getByRole` supports TypeScript",
      ],
      correctOptionIndex: 1,
      explanation:
        "`getByRole` finds elements by their ARIA role and accessible name — exactly what a user or screen reader sees. A CSS refactor renaming `.btn-submit` won't break this test. But if the button changes text or loses accessibility, the test will fail — which is desirable.",
    },
    {
      id: "userEvent-vs-fireEvent",
      question: "What is the difference between `userEvent.click` and `fireEvent.click`?",
      options: [
        "`userEvent.click` is synchronous, `fireEvent.click` is async",
        "`userEvent.click` simulates the full event sequence (pointerdown, pointerup, click); `fireEvent.click` only fires the click event",
        "`fireEvent.click` is recommended for components with `useState`",
        "There's no difference for React components",
      ],
      correctOptionIndex: 1,
      explanation:
        "`userEvent.click` simulates the complete click behavior: `pointerover`, `pointerdown`, `mousedown`, `pointerup`, `mouseup`, `click`. `fireEvent.click` only sends the `click` event. Some React components listen to intermediary events — `userEvent` is more faithful to real browser behavior.",
    },
    {
      id: "queryBy-vs-getBy",
      question: "Which query should you use to verify that an element is **not** in the DOM?",
      options: [
        "`screen.getByText('Score')` + `not.toBeInTheDocument()`",
        "`screen.queryByText('Score')` + `not.toBeInTheDocument()`",
        "`screen.findByText('Score')` + `not.toBeInTheDocument()`",
        "`screen.getByText('Score')` + `toBeNull()`",
      ],
      correctOptionIndex: 1,
      explanation:
        "`getByText` throws if the element is not found — you can't use it to verify absence. `queryByText` returns `null` when the element isn't in the DOM, which lets you write `expect(...).not.toBeInTheDocument()`. `findByText` is async and waits for the element to appear — not suited for verifying absence.",
    },
    {
      id: "async-await",
      question: "Why do you need `await user.click()` and not just `user.click()` without await?",
      options: [
        "Because `userEvent` is a Promise-based library",
        "Because React updates the DOM asynchronously and `await` allows state updates to propagate before assertions",
        "Because `await` is required for all functions in TypeScript",
        "Because jsdom simulates events with a delay",
      ],
      correctOptionIndex: 1,
      explanation:
        "`user.click()` returns a Promise. Without `await`, React hasn't had time to process the event and re-render the component before the assertions. With `await`, you ensure that all state updates triggered by the click are applied before checking the DOM.",
    },
  ],
  checklist: [
    {
      id: "use-screen",
      text: "I use `screen` to find elements — not the utilities returned directly by `render`.",
    },
    {
      id: "use-role",
      text: "I find elements by `getByRole`, `getByText` or `getByLabelText` — never by CSS class or `data-testid`.",
    },
    {
      id: "use-userEvent",
      text: "I use `userEvent.setup()` and `await user.click()` to simulate interactions — not `fireEvent`.",
    },
    {
      id: "test-queryBy-absence",
      text: "I use `queryByText` (not `getByText`) to verify that an element is absent from the DOM.",
    },
    {
      id: "test-states",
      text: "I test at minimum the initial state and the important transitions of the component.",
    },
  ],
  resources: [
    "React Testing Library Documentation",
    "@testing-library/user-event Documentation",
    "React Testing Library Queries — recommended priority",
    "Jest DOM — available matchers",
  ],
};
