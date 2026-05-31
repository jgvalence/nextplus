import type { LessonContent } from "../types";

export const accessibilityNextjs: LessonContent = {
  slug: "accessibilite-nextjs",
  mentalModel:
    "Accessibility in Next.js plays out at three levels: the produced HTML (semantics, aria, contrast), navigation (focus, route announcer, keyboard shortcuts), and testing (jest-axe for WCAG rules, Playwright for user journeys). shadcn/ui components already implement common aria patterns — leverage this foundation before adding anything.",
  sections: [
    {
      title: "Dynamic html lang per locale",
      body: [
        "The `lang` attribute on `<html>` tells screen readers the page language. In a multilingual Next.js app, it must change dynamically based on the current locale.",
        "The root layout `src/app/[lang]/layout.tsx` receives the locale in its `params`. Pass this value to the `lang` attribute of `<html>`.",
        "Without the correct `lang`, screen readers pronounce text with the wrong language — one of the most common WCAG 3.1.1 violations.",
      ],
      codeExample: {
        language: "tsx",
        code: `// src/app/[lang]/layout.tsx
import type { Locale } from "@/i18n/locales"

type Props = {
  children: React.ReactNode
  params: Promise<{ lang: Locale }>
}

export default async function LangLayout({ children, params }: Props) {
  const { lang } = await params

  return (
    <html lang={lang} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  )
}`,
      },
    },
    {
      title: "Route announcer — accessible navigation",
      body: [
        "When a user navigates to a new page in a SPA, screen readers don't detect it automatically. Next.js includes a built-in route announcer that announces the page title to screen readers after each client-side navigation.",
        "The route announcer works automatically in the App Router as long as pages have a `<title>` or a properly defined `<h1>` tag. No additional configuration needed.",
        "Ensure each page has a unique and descriptive title — via `export const metadata` or the `<h1>` tag — so the announcement is useful.",
      ],
      codeExample: {
        language: "tsx",
        code: `// Each page must have a descriptive title
// Method 1: Metadata API (recommended)
export const metadata = {
  title: "Modules — Next.js Learning Lab",
}

// Method 2: Visible and descriptive h1
export default function ModulesPage() {
  return (
    <main>
      <h1>Training modules</h1>
      {/* ... */}
    </main>
  )
}`,
      },
    },
    {
      title: "Aria patterns with shadcn/ui",
      body: [
        "shadcn components (Dialog, DropdownMenu, Select, Tabs, Accordion) implement WAI-ARIA patterns: `role`, `aria-expanded`, `aria-controls`, `aria-labelledby`. Don't rewrite them — leverage them.",
        "For custom components, use appropriate aria attributes: `aria-label` on icon-only buttons, `aria-live` for dynamically updating zones, `role=\"alert\"` for error messages.",
        "`aria-label` vs `aria-labelledby`: use `aria-label` when the label is not visible in the DOM, `aria-labelledby` when it is (reference by ID).",
      ],
      codeExample: {
        language: "tsx",
        code: `// ❌ Icon-only button without accessible label
<button onClick={toggle}>
  <X className="size-4" />
</button>

// ✅ With aria-label
<button onClick={toggle} aria-label="Close modal">
  <X className="size-4" aria-hidden="true" />
</button>

// ✅ Error message announced to screen readers
{error && (
  <p role="alert" className="text-destructive text-sm">
    {error}
  </p>
)}

// ✅ Dynamic content zone
<div aria-live="polite" aria-atomic="true">
  {isLoading ? "Loading..." : data?.count + " results"}
</div>`,
      },
    },
    {
      title: "Keyboard navigation and focus management",
      body: [
        "All interactive elements (buttons, links, inputs) must be keyboard accessible. Never remove the focus outline without providing a visible alternative style.",
        "shadcn/ui applies `ring` on focus by default — keep this behavior. Don't write `outline-none` without replacing it with `focus-visible:ring-2`.",
        "After an action (opening a modal, submitting a form), move focus to the relevant element: first form error, modal close button.",
      ],
      codeExample: {
        language: "tsx",
        code: `// ❌ Removes focus without an alternative
<button className="outline-none">Click</button>

// ✅ Visible focus with ring (shadcn default style)
<button className="focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
  Click
</button>

// ✅ Move focus after submission with error
"use client"
import { useRef } from "react"

export function Form() {
  const errorRef = useRef<HTMLParagraphElement>(null)

  async function handleSubmit() {
    const result = await saveAction(data)
    if ("error" in result) {
      // Focus on error message after action
      errorRef.current?.focus()
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <p ref={errorRef} role="alert" tabIndex={-1} className="text-destructive">
        {error}
      </p>
      {/* ... */}
    </form>
  )
}`,
      },
    },
    {
      title: "Automated accessibility testing",
      body: [
        "`jest-axe` automatically checks WCAG rules in unit tests. It detects the most common violations: images without alt, interactive elements without labels, incorrect heading structure.",
        "Playwright can check accessibility in E2E tests with `@axe-core/playwright`. Test complete user journeys (form, modal, navigation) in addition to isolated components.",
        "Automated tests cover about 30% of WCAG criteria — complement with manual keyboard tests and a screen reader for the remaining 70%.",
      ],
      codeExample: {
        language: "tsx",
        code: `// Test with jest-axe
import { render } from "@testing-library/react"
import { axe, toHaveNoViolations } from "jest-axe"

expect.extend(toHaveNoViolations)

test("LessonCard is accessible", async () => {
  const { container } = render(
    <LessonCard
      title="App Router"
      slug="app-router-introduction"
      done={false}
    />
  )

  const results = await axe(container)
  expect(results).toHaveNoViolations()
})

// Playwright E2E test with axe
import { checkA11y } from "@axe-core/playwright"

test("modules page is accessible", async ({ page }) => {
  await page.goto("/en/modules")
  await checkA11y(page)
})`,
      },
    },
  ],
  commonMistakes: [
    "Forgetting `lang` on the `<html>` or keeping it statically set to one language in a multilingual app.",
    "Removing the focus outline with `outline-none` without providing a visible alternative.",
    "Icon-only buttons without `aria-label` — screen readers announce an empty button.",
    "Error messages without `role=\"alert\"` — screen readers don't announce them automatically.",
  ],
  bestPractices: [
    "Test keyboard navigation on every new feature — Tab, Shift+Tab, Enter, Escape, arrows.",
    "Use `jest-axe` in all component tests — the cost is minimal, the benefits are significant.",
    "Prefer shadcn components that already implement aria patterns — don't rewrite them.",
    "Check contrast with Chrome DevTools (Accessibility pane) or a tool like Colour Contrast Analyser.",
  ],
  whenToUse: [
    "`aria-label`: on icon-only buttons, links whose visible text alone is not descriptive.",
    "`role=\"alert\"`: on error messages and important notifications.",
    "`aria-live`: on zones that update without page reload (counters, search results).",
    "shadcn Dialog/DropdownMenu/Select: for all complex interactive components — they manage focus and aria.",
  ],
  whenToAvoid: [
    "Don't add `aria-hidden` to elements needed for navigation — it makes them invisible to screen readers.",
    "Don't use color alone to communicate information (error, success) — combine with text or an icon.",
  ],
  exercise: {
    prompt:
      "You have a \"Delete\" button containing only a Lucide `<Trash2>` icon. Make this button accessible: (1) add a label for screen readers, (2) hide the icon from assistive technology, (3) add a visible focus state consistent with the shadcn design system.",
    correction: [
      "`aria-label=\"Delete lesson\"` on the `<button>` to describe the action.",
      "`aria-hidden=\"true\"` on the `<Trash2>` icon to avoid double reading.",
      "Tailwind classes: `focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-md` — consistent with shadcn.",
      "Optional: add a `<span className=\"sr-only\">Delete lesson</span>` as an alternative to `aria-label`.",
    ],
  },
  quiz: [
    {
      id: "a11y-lang-attr",
      question: "Why is the `lang` attribute on `<html>` important?",
      options: [
        "For SEO only",
        "So screen readers use the correct pronunciation and language",
        "So Next.js detects the locale automatically",
        "For browsers that don't support CSS",
      ],
      correctOptionIndex: 1,
      explanation:
        "Screen readers use the `lang` attribute to select the text-to-speech language. Without it (or with the wrong value), text is pronounced in the screen reader's default language — often incomprehensible for the user.",
    },
    {
      id: "a11y-aria-label",
      question: "When should you use `aria-label` on a button?",
      options: [
        "On all buttons for extra clarity",
        "Only when the button contains only text",
        "When the button doesn't contain visible descriptive text (icon-only)",
        "Only for delete buttons",
      ],
      correctOptionIndex: 2,
      explanation:
        "`aria-label` is needed when the button doesn't contain visible text that describes its action. For an icon-only button, without `aria-label`, screen readers just announce \"button\" without specifying what it does.",
    },
    {
      id: "a11y-jest-axe-coverage",
      question: "Approximately what percentage of WCAG criteria do automated tests (jest-axe, axe-core) cover?",
      options: [
        "100% — all criteria are automatable",
        "70%",
        "30%",
        "5% — accessibility is almost entirely evaluated manually",
      ],
      correctOptionIndex: 2,
      explanation:
        "Automated tools like axe-core cover about 30% of WCAG criteria — mainly syntactic violations (missing aria, heading structure, contrast). The remaining 70% (meaning, workflow, contextual keyboard navigation) require manual testing.",
    },
  ],
  checklist: [
    {
      id: "html-lang",
      text: "My `<html lang>` is dynamic and matches the current locale.",
    },
    {
      id: "icon-buttons",
      text: "All my icon-only buttons have a descriptive `aria-label`.",
    },
    {
      id: "focus-visible",
      text: "I don't remove the focus outline without providing a visible alternative style.",
    },
    {
      id: "jest-axe",
      text: "My component tests use jest-axe to automatically detect WCAG violations.",
    },
  ],
  resources: [
    "WAI-ARIA Authoring Practices Guide",
    "jest-axe Documentation",
    "Next.js Documentation — Accessibility",
    "WCAG 2.1 — Success Criteria",
  ],
};
