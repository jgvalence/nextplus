import type { LessonContent } from "../types";

export const testsE2ePlaywright: LessonContent = {
  slug: "tests-e2e-playwright",
  mentalModel:
    "A Playwright test simulates a real user in a real browser: it navigates, clicks, reads, and verifies what's visible on screen. It knows nothing about the implementation — only what the browser displays. It's the best possible coverage, but also the slowest and most brittle if selectors are chosen poorly.",
  sections: [
    {
      title: "When to use Playwright",
      body: [
        "Playwright is expensive (several seconds per test) — it doesn't replace Vitest tests. It covers what they can't: real rendering in the browser, navigation between pages, interactions with the Next.js server under real conditions.",
        "Ideal cases: verifying that a page loads, that navigation works, that a critical form submits and shows the right result, that dark mode applies.",
        "Cases to avoid: testing validation logic, server error cases, or states that are hard to trigger manually — those are much better covered by Vitest.",
      ],
    },
    {
      title: "Playwright configuration",
      body: [
        "Configuration lives in `playwright.config.ts`. The `webServer` option automatically starts `npm run dev` before tests if the server isn't already running (`reuseExistingServer: true` in local dev).",
        "`baseURL` defines the base URL. In tests, `page.goto('/fr/modules')` is equivalent to `page.goto('http://localhost:3000/fr/modules')`.",
        "The `testDir: './e2e'` option limits Playwright to `.spec.ts` files in the `e2e/` folder. Vitest excludes this folder via `exclude: ['e2e']` in its config.",
      ],
      codeExample: {
        language: "ts",
        code: `// playwright.config.ts
import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: "http://localhost:3000", trace: "on-first-retry" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,  // reuse server in local dev
    timeout: 120000,
  },
})`,
      },
    },
    {
      title: "Structure of a Playwright test",
      body: [
        "Tests use `test` (alias for `it`) and `test.describe` to group them. The test function receives a `{ page }` object — the browser instance for that test.",
        "`page.goto(url)` navigates to a URL. `expect(page).toHaveTitle(/regex/)` verifies the page title.",
        "Playwright automatically waits for elements to be ready before interacting — no `sleep` or explicit delays needed.",
      ],
      codeExample: {
        language: "ts",
        code: `// e2e/navigation.spec.ts
import { test, expect } from "@playwright/test"

test.describe("Basic navigation", () => {
  test("home page loads", async ({ page }) => {
    await page.goto("/")
    await expect(page).toHaveTitle(/Next/i)
  })

  test("French module list loads", async ({ page }) => {
    await page.goto("/fr/modules")
    await expect(
      page.getByRole("heading", { name: /App Router/i })
    ).toBeVisible()
  })
})`,
      },
    },
    {
      title: "Finding elements and making assertions",
      body: [
        "Playwright uses `Locator`s — lazily evaluated selectors. `page.getByRole('heading', { name: /App Router/i })` finds a heading whose text matches the regex.",
        "The same principles as React Testing Library apply: prefer accessible roles and visible text over CSS selectors.",
        "`expect(locator).toBeVisible()` verifies the element is visible on screen. `expect(page).toHaveURL('/fr/modules')` checks the current URL. `expect(locator).toHaveText('content')` checks the text.",
      ],
      codeExample: {
        language: "ts",
        code: `test("a lesson page loads", async ({ page }) => {
  await page.goto("/en/modules/app-router/app-router-introduction")

  // Verify a level-1 heading
  await expect(
    page.getByRole("heading", { name: /App Router/i, level: 1 })
  ).toBeVisible()
})

test("dashboard displays the Dashboard text", async ({ page }) => {
  await page.goto("/en/dashboard")
  await expect(page.getByText("Dashboard")).toBeVisible()
})`,
      },
    },
    {
      title: "Best practices for reliable E2E tests",
      body: [
        "**Avoid fragile selectors**: no `page.locator('.sidebar-item:nth-child(3)')`. Prefer stable text or `data-testid` attributes if necessary.",
        "**Don't test visual details**: Playwright isn't for pixel-perfect snapshot tests. It verifies presence, visibility, and text.",
        "**Use `reuseExistingServer`** in local dev to avoid starting a new server on every run — this dramatically speeds up development.",
        "**Keep E2E tests few in number**: 5 to 20 tests covering critical journeys. Comprehensive coverage belongs in Vitest tests.",
      ],
    },
    {
      title: "Running and debugging tests",
      body: [
        "`npx playwright test` runs all E2E tests. `npx playwright test --ui` opens a graphical interface to inspect each step.",
        "`npx playwright show-report` displays the HTML report after execution.",
        "If a test fails, enable `trace: 'on'` in `playwright.config.ts` to record a full trace (screenshots, network, console) that can be replayed in the Playwright UI.",
      ],
      codeExample: {
        language: "bash",
        code: `# Run all E2E tests
npx playwright test

# UI mode (graphical interface, test replayer)
npx playwright test --ui

# Run a specific file
npx playwright test e2e/navigation.spec.ts

# Show the HTML report from the last run
npx playwright show-report`,
      },
    },
  ],
  commonMistakes: [
    "Writing E2E tests for cases Vitest can cover — every Playwright test takes 2-5 seconds; reserve them for what can't be tested otherwise.",
    "Using CSS selectors or positions (`nth-child`) instead of roles and text — they break as soon as you refactor the HTML.",
    "Waiting with `page.waitForTimeout(2000)` — Playwright has automatic wait mechanisms. `waitForTimeout` is always a symptom of a fragile test.",
    "Leaving E2E tests dependent on a specific database state without resetting it — tests become non-reproducible.",
  ],
  bestPractices: [
    "Group tests by user journey in clear `test.describe` blocks.",
    "Name tests as scenarios: `test('module list loads', ...)`.",
    "Use `page.getByRole` and `page.getByText` — the same rules as React Testing Library.",
    "Cover public journeys first (pages without auth) to avoid the complexity of session management in tests.",
  ],
  whenToUse: [
    "To verify that pages load correctly with a real server.",
    "To test navigation between pages.",
    "For critical forms whose result depends on the full integration (frontend + backend + DB).",
  ],
  whenToAvoid: [
    "For testing form validation — too slow, use a Vitest or RTL test.",
    "For testing server error cases — hard to trigger in a real browser, prefer Vitest integration tests.",
    "For testing each UI component — that's React Testing Library's job.",
  ],
  exercise: {
    prompt:
      "Open `e2e/navigation.spec.ts` and add a test that verifies that a lesson page (`/fr/modules/app-router/app-router-introduction`) shows a level-1 heading containing \"App Router\". Then run `npx playwright test` to verify the test passes (the dev server must be running or `reuseExistingServer` must be `true`).",
    correction: [
      "Add inside the existing `test.describe`: `test('a French lesson page loads', async ({ page }) => {...})`.",
      "In the test: `await page.goto('/fr/modules/app-router/app-router-introduction')`.",
      "Verify the heading: `await expect(page.getByRole('heading', { name: /App Router/i, level: 1 })).toBeVisible()`.",
      "Run `npx playwright test` — the test should pass.",
    ],
  },
  quiz: [
    {
      id: "when-playwright",
      question: "In which case is Playwright the best tool?",
      options: [
        "For testing the validation logic of a Server Action",
        "For verifying that a page loads correctly in a real browser",
        "For testing the internal state of a React component",
        "For testing Zod transformations",
      ],
      correctOptionIndex: 1,
      explanation:
        "Playwright excels at testing what requires a real browser and real server: navigation, page loading, full integration. Validation logic, component state, and Zod schemas are tested much more efficiently with Vitest.",
    },
    {
      id: "locator-best",
      question: "Which Playwright selector is the most robust for finding a \"Login\" button?",
      options: [
        "`page.locator('.login-btn')`",
        "`page.locator('button:nth-child(2)')`",
        "`page.getByRole('button', { name: 'Login' })`",
        "`page.locator('[data-id=\"login\"]')`",
      ],
      correctOptionIndex: 2,
      explanation:
        "`getByRole` is the recommended selector — it tests accessibility and is stable to refactoring. The CSS class and `nth-child` position break as soon as you modify the HTML or CSS. A custom `data-id` is acceptable but less preferable since it requires modifying the component for testing purposes.",
    },
    {
      id: "auto-wait",
      question: "Why shouldn't you use `page.waitForTimeout(2000)` in Playwright tests?",
      options: [
        "Because Playwright doesn't support `waitForTimeout`",
        "Because it makes tests slow and fragile — Playwright automatically waits for elements to be ready",
        "Because 2000 ms isn't enough in CI tests",
        "Because it conflicts with `reuseExistingServer`",
      ],
      correctOptionIndex: 1,
      explanation:
        "Playwright has automatic wait mechanisms: `expect(locator).toBeVisible()` waits until the element is visible (configurable timeout). `waitForTimeout` is a blind fixed delay — sometimes too short, sometimes too long. It's always the symptom of a fragile test.",
    },
    {
      id: "reuseExistingServer",
      question: "What does `reuseExistingServer: !process.env.CI` do in `playwright.config.ts`?",
      options: [
        "Disables E2E tests in CI",
        "Reuses an already-running dev server in local dev, and always starts a fresh server in CI",
        "Reuses the server between test files in the same run",
        "Enables headless mode only in CI",
      ],
      correctOptionIndex: 1,
      explanation:
        "In local dev (`CI` not set), `!process.env.CI` is `true`: Playwright reuses the running `npm run dev` server if available, greatly speeding up test launches. In CI (`CI=true`), it's `false`: Playwright always starts a fresh server, guaranteeing a clean environment.",
    },
  ],
  checklist: [
    {
      id: "know-scope",
      text: "I know Playwright is reserved for critical journeys — not for every test case.",
    },
    {
      id: "use-role-playwright",
      text: "I use `page.getByRole` and `page.getByText` rather than CSS selectors or `nth-child` positions.",
    },
    {
      id: "no-wait-timeout",
      text: "I don't use `page.waitForTimeout` — I let Playwright wait automatically with `expect(...).toBeVisible()`.",
    },
    {
      id: "know-commands",
      text: "I know how to run `npx playwright test` and `npx playwright test --ui` for debugging.",
    },
    {
      id: "know-reuse-server",
      text: "I understand `reuseExistingServer`: reuse the dev server in local dev to speed up tests.",
    },
  ],
  resources: [
    "Playwright Documentation",
    "Playwright — Locators",
    "Playwright — Best Practices",
    "Playwright Test UI Mode",
  ],
};
