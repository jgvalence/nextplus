import type { LessonContent } from "../types";

export const introductionTestsNextjs: LessonContent = {
  slug: "introduction-tests-nextjs",
  mentalModel:
    "A Next.js application is tested at three levels: **unit** (a pure function, no dependencies, < 10 ms), **integration** (a Server Action with mocked Prisma and auth), and **E2E** (a real browser on a real server). Tool per level: Vitest for unit/integration, Playwright for E2E. The lower a test sits in the pyramid, the faster and more numerous it should be.",
  sections: [
    {
      title: "Why test a Next.js application",
      body: [
        "Next.js combines server code (Server Components, Server Actions) with client code (Client Components). Without tests, a change to a Server Action can break the UI silently — TypeScript won't catch it at compile time.",
        "Tests let you detect regressions before deploying, document expected behavior, and refactor with confidence.",
        "The goal isn't 100% coverage — it's to test what matters: critical paths, edge cases, business rules.",
      ],
    },
    {
      title: "The testing pyramid",
      body: [
        "**Unit tests** — test a single unit (function, Zod schema, component) in isolation. Fast (< 10 ms), numerous, no side effects. Example: validating a Zod schema.",
        "**Integration tests** — test several units together with mocks: a Server Action with mocked Prisma and auth calls. Still fast, but cover more logic.",
        "**E2E tests** — simulate a real user in a real browser on a real server. Slow (several seconds), brittle if written poorly, but give the highest confidence on full user journeys.",
        "The rule: many unit tests, fewer integration tests, few E2E tests. A Zod validation bug is detected in 5 ms — Playwright is not needed for that.",
      ],
    },
    {
      title: "Vitest — unit and integration tests",
      body: [
        "Vitest is compatible with Jest syntax (`describe`, `it`, `expect`, `vi.mock`) but significantly faster. It's the natural choice for Next.js / Vite projects.",
        "It runs in Node.js. For React components, configure the `jsdom` environment in `vitest.config.ts`.",
        "The `setupFiles` file initializes `@testing-library/jest-dom` to access DOM matchers (`toBeInTheDocument`, `toBeDisabled`, etc.).",
      ],
      codeExample: {
        language: "ts",
        code: `// vitest.config.ts
import { defineConfig } from "vitest/config"
import react from "@vitejs/plugin-react"
import path from "path"

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["src/test/setup.ts"],
    exclude: ["node_modules", "e2e"],
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
})`,
      },
    },
    {
      title: "React Testing Library — testing components",
      body: [
        "React Testing Library (RTL) renders React components in jsdom and lets you interact with them as a user would.",
        "The core principle: test **visible behavior**, not implementation. Find elements by their role (`getByRole`), visible text (`getByText`), or form label (`getByLabelText`) — never by `className` or internal structure.",
        "`@testing-library/user-event` simulates keyboard and mouse interactions in the correct sequence with the proper events.",
      ],
    },
    {
      title: "Playwright — E2E tests",
      body: [
        "Playwright launches a real browser (Chromium, Firefox, WebKit) and drives the application exactly like a human user: navigation, clicks, typing, visual verification.",
        "Unlike Vitest, Playwright actually starts the Next.js server (or connects to an existing one). Tests are slower but cover the full integration.",
        "The `playwright.config.ts` defines `baseURL`, target browsers, and a `webServer` command to start the dev server automatically.",
      ],
      codeExample: {
        language: "ts",
        code: `// playwright.config.ts
import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: "http://localhost:3000" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
  },
})`,
      },
    },
    {
      title: "Project structure",
      body: [
        "Vitest tests: in `__tests__/` folders next to the code — `src/actions/__tests__/`, `src/components/__tests__/`. Extension `.test.ts` or `.test.tsx`.",
        "Playwright tests: in `e2e/` at the project root. Extension `.spec.ts`.",
        "Commands: `npx vitest run` to run unit/integration tests once, `npx playwright test` for E2E.",
      ],
      codeExample: {
        language: "bash",
        code: `# Unit / integration tests (Vitest)
npx vitest run

# Watch mode during development
npx vitest

# E2E tests — starts the server automatically if needed
npx playwright test`,
      },
    },
  ],
  commonMistakes: [
    "Using Playwright to test Server Action logic — Vitest with mocks is 100× faster and gives better control over error cases.",
    "Testing implementation rather than behavior: checking that a private method was called instead of what the user receives.",
    "Forgetting `vi.clearAllMocks()` in `beforeEach` — a mock configured in one test can pollute subsequent tests.",
  ],
  bestPractices: [
    "Start with unit tests on Zod schemas — zero special configuration, instant feedback.",
    "Place tests next to the tested code (`__tests__/`), not in a global `tests/` folder.",
    "Name tests like specifications: `it('returns UNAUTHENTICATED when no session', ...)`.",
    "Reserve E2E tests for critical user journeys: login, main form, key navigation.",
  ],
  whenToUse: [
    "Unit test: for any pure logic (Zod schema, utility function, calculation).",
    "Vitest integration test: for Server Actions with mocked dependencies.",
    "Playwright E2E test: for critical end-to-end user journeys.",
  ],
  whenToAvoid: [
    "E2E for testing server-side validation — too slow, too fragile. Use a Vitest integration test.",
    "Testing implementation details that will change during a refactor without changing observable behavior.",
  ],
  exercise: {
    prompt:
      "Look at the Vitest configuration in `vitest.config.ts` and the setup file in `src/test/setup.ts`. Then run `npx vitest run` and observe the results. How many tests pass? What is the total duration?",
    correction: [
      "Open a terminal and run `npx vitest run`.",
      "Observe the summary: number of test files, number of tests, duration.",
      "Identify the suites: `checklist.test.ts`, `favorites.test.ts`, `progress.test.ts`, `lesson-quiz.test.tsx`.",
      "All tests should pass. If a test fails, read the error message carefully.",
    ],
  },
  quiz: [
    {
      id: "pyramid-level",
      question: "What is the main characteristic of unit tests compared to E2E tests?",
      options: [
        "They are closer to the real user experience",
        "They are fast, numerous, and test a single isolated unit",
        "They use a real browser",
        "They test the full application integration",
      ],
      correctOptionIndex: 1,
      explanation:
        "Unit tests are fast (< 10 ms) and isolate a single unit. They form the base of the pyramid: numerous, stable, reliable. E2E tests are the opposite — valuable for critical journeys, but too expensive to write for every use case.",
    },
    {
      id: "tool-choice",
      question: "Which tool should you use to test a Server Action's behavior?",
      options: [
        "Playwright — because Server Actions run on the server",
        "Vitest with vi.mock — to isolate the logic without starting the server",
        "Cypress — because it handles network requests better",
        "Jest — because Vitest isn't compatible with Next.js",
      ],
      correctOptionIndex: 1,
      explanation:
        "Vitest with `vi.mock` is the right choice: mock Prisma and auth, and test each case in milliseconds. Playwright would start the whole server, be 100× slower, and make it hard to test error cases (null session, invalid data).",
    },
    {
      id: "rtl-philosophy",
      question: "According to React Testing Library's philosophy, how should you find a button in a test?",
      options: [
        "`document.querySelector('.btn-submit')`",
        "`wrapper.find(Button)` — by the React component",
        "`screen.getByRole('button', { name: 'Submit' })`",
        "`screen.getByTestId('submit-button')`",
      ],
      correctOptionIndex: 2,
      explanation:
        "`getByRole` with an accessible name is the recommended method — it tests what a user (or screen reader) sees. `getByTestId` should be avoided as it corresponds to nothing visible. `querySelector` by class is fragile to CSS refactoring.",
    },
    {
      id: "playwright-vs-vitest",
      question: "What is the main difference between a Playwright test and a Vitest test?",
      options: [
        "Playwright uses TypeScript, Vitest uses JavaScript",
        "Playwright launches a real browser with a real Next.js server; Vitest runs in Node.js",
        "Playwright can't test authentication",
        "Vitest is more precise for visual assertions",
      ],
      correctOptionIndex: 1,
      explanation:
        "Playwright launches a real browser and relies on the running Next.js server. Vitest runs in Node.js with jsdom to simulate the DOM — no server, no database, much faster. They complement each other: Vitest for logic, Playwright for journeys.",
    },
  ],
  checklist: [
    {
      id: "understand-pyramid",
      text: "I understand the three testing levels and when to use each one (unit, integration, E2E).",
    },
    {
      id: "know-vitest",
      text: "I know that Vitest replaces Jest in this project and is compatible with its syntax (`describe`, `it`, `expect`, `vi.mock`).",
    },
    {
      id: "know-rtl",
      text: "I understand React Testing Library's philosophy: test visible behavior, not implementation.",
    },
    {
      id: "know-playwright",
      text: "I know that Playwright launches a real browser and is reserved for critical user journeys.",
    },
    {
      id: "know-structure",
      text: "I know where to place tests: `__tests__/` next to code for Vitest, `e2e/` at the root for Playwright.",
    },
  ],
  resources: [
    "Vitest Documentation",
    "React Testing Library Documentation",
    "Playwright Documentation",
    "The Testing Trophy — Kent C. Dodds",
  ],
};
