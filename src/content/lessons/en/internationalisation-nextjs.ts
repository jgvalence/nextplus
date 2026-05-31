import type { LessonContent } from "../types";

export const internationalisationNextjs: LessonContent = {
  slug: "internationalisation-nextjs",
  mentalModel:
    "Internationalization in Next.js is based on the `[lang]` segment in the URL: every route is prefixed by the locale (`/fr/...`, `/en/...`). Dictionaries are loaded server-side — no translation JS bundle sent to the client. Educational content is kept separate from UI translations.",
  sections: [
    {
      title: "Localized route structure",
      body: [
        "Next.js App Router handles i18n via a dynamic `[lang]` segment at the root of `src/app/`. All pages are nested under this segment: `src/app/[lang]/dashboard/page.tsx`.",
        "A middleware (`src/middleware.ts`) intercepts requests without a locale prefix and redirects to the default language. It reads the language from the URL, browser preferences, or a cookie.",
        "Technical slugs (module and lesson URLs) remain identical across languages — only the displayed content changes.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/middleware.ts
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

const locales = ["fr", "en"]
const defaultLocale = "fr"

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Ignore assets and API routes
  if (pathname.startsWith("/_next") || pathname.startsWith("/api")) {
    return NextResponse.next()
  }

  const hasLocale = locales.some(
    (locale) => pathname.startsWith(\`/\${locale}/\`) || pathname === \`/\${locale}\`
  )

  if (!hasLocale) {
    return NextResponse.redirect(
      new URL(\`/\${defaultLocale}\${pathname}\`, request.url)
    )
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}`,
      },
    },
    {
      title: "Dictionaries by functional domain",
      body: [
        "UI translations are organized by language and domain in `src/i18n/dictionaries/`. Each file covers a functional scope: navigation, dashboard, lessons.",
        "Load the dictionary server-side in a Server Component or `page.tsx`, then pass the translated texts to components via props. No translation bundle is sent to the client.",
        "A `getDictionary(lang)` helper dynamically loads the current locale's file with `import()` to avoid loading all languages.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/i18n/dictionaries/en/shell.ts
export const shell = {
  nav: {
    modules: "Modules",
    dashboard: "Dashboard",
    academy: "Academy",
  },
  auth: {
    signIn: "Sign in",
    signOut: "Sign out",
  },
}

// src/i18n/get-dictionary.ts
import type { Locale } from "./locales"

export async function getDictionary(locale: Locale) {
  return import(\`./dictionaries/\${locale}/shell\`).then((m) => m.shell)
}`,
      },
    },
    {
      title: "Using the locale in Server Components",
      body: [
        "The `[lang]` segment is available in each page's `params`. Pass it to components that need it, or load the dictionary directly in the page.",
        "The `Locale` type is defined in `src/i18n/locales.ts` — use this type to ensure only supported locales are accepted.",
        "Don't use `useParams()` in a Server Component — params are available directly from the page's props.",
      ],
      codeExample: {
        language: "tsx",
        code: `// src/app/[lang]/modules/page.tsx
import { getDictionary } from "@/i18n/get-dictionary"
import type { Locale } from "@/i18n/locales"

type Props = { params: Promise<{ lang: Locale }> }

export default async function ModulesPage({ params }: Props) {
  const { lang } = await params
  const dict = await getDictionary(lang)

  return (
    <main>
      <h1>{dict.nav.modules}</h1>
      {/* ... */}
    </main>
  )
}`,
      },
    },
    {
      title: "Separating translations from educational content",
      body: [
        "UI translations (labels, buttons, navigation titles) live in `src/i18n/dictionaries/`. Educational content (lessons, courses) lives in `src/content/` organized by locale.",
        "Never mix the two: a lesson is not a translation — it's different content per language, not a word-for-word translated version.",
        "Lessons are in `src/content/lessons/fr/` and `src/content/lessons/en/`. A `getLesson(slug, lang)` function loads the correct version based on the locale.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/content/lessons/index.ts
import { lessonContentBySlug as frLessons } from "./fr"
import { lessonContentBySlug as enLessons } from "./en"
import type { Locale } from "@/i18n/locales"
import type { LessonContent } from "./types"

const lessonsByLocale: Record<Locale, Record<string, LessonContent>> = {
  fr: frLessons,
  en: enLessons,
}

export function getLesson(slug: string, locale: Locale): LessonContent | undefined {
  return lessonsByLocale[locale][slug]
}`,
      },
    },
    {
      title: "Language switcher and navigation",
      body: [
        "A language switcher replaces the `[lang]` segment in the current URL. It doesn't redirect to the homepage — it keeps the user on the same page in the other language.",
        "Use `usePathname()` to read the current path, then build the new path by substituting the locale.",
        "Store the language preference in a cookie so the middleware can redirect automatically on the next visit.",
      ],
      codeExample: {
        language: "tsx",
        code: `"use client"

import { usePathname, useRouter } from "next/navigation"
import type { Locale } from "@/i18n/locales"

export function LanguageSwitcher({ currentLang }: { currentLang: Locale }) {
  const pathname = usePathname()
  const router = useRouter()

  function switchTo(lang: Locale) {
    // Replace /en/... with /fr/... (or vice versa)
    const newPath = pathname.replace(\`/\${currentLang}\`, \`/\${lang}\`)
    router.push(newPath)
  }

  return (
    <div>
      <button onClick={() => switchTo("fr")} disabled={currentLang === "fr"}>FR</button>
      <button onClick={() => switchTo("en")} disabled={currentLang === "en"}>EN</button>
    </div>
  )
}`,
      },
    },
  ],
  commonMistakes: [
    "Loading dictionaries in a Client Component with `fetch` — translations should be loaded server-side to avoid including them in the JS bundle.",
    "Using a single translation key for content that differs significantly between languages — prefer separate content files.",
    "Forgetting to pass the locale to child components that need it — the locale must flow down from the page via props or context.",
    "Using hardcoded strings in components instead of dictionaries — discovered too late when adding a new language.",
  ],
  bestPractices: [
    "Load dictionaries once in the page or layout, then pass translated texts via props.",
    "Type the locale with `type Locale = 'fr' | 'en'` — an untyped string can silently introduce missing keys.",
    "Systematically test both locales when adding a new feature — i18n bugs hide easily.",
    "Keep URL slugs in English and stable across languages, unless there's a specific strong SEO need.",
  ],
  whenToUse: [
    "`[lang]` segment: as soon as an application supports multiple languages and URLs must be localized.",
    "Server dictionaries: for all UI translations — labels, buttons, messages.",
    "Separate content files: for educational, marketing, or editorial content that differs by language.",
  ],
  whenToAvoid: [
    "Don't use client-side i18n libraries (react-intl, i18next) if Next.js App Router + server dictionaries are sufficient — the client bundle grows unnecessarily.",
    "Don't localize technical slugs (routes, identifiers) unless there's an explicit SEO need — it complicates redirect management.",
  ],
  exercise: {
    prompt:
      "Create the minimal structure to support `fr` and `en`: the `Locale` type, a `shell` dictionary for each language with at least `nav.modules` and `auth.signIn`, and a `getDictionary(locale)` function that dynamically loads the right file.",
    correction: [
      "`src/i18n/locales.ts`: `export type Locale = 'fr' | 'en'`.",
      "`src/i18n/dictionaries/fr/shell.ts` and `en/shell.ts` with the `nav.modules` and `auth.signIn` keys.",
      "`getDictionary` uses `import('./dictionaries/' + locale + '/shell')` with a switch or map to stay typed.",
      "In `src/app/[lang]/layout.tsx`, call `getDictionary(lang)` and pass the dict to layout components.",
    ],
  },
  quiz: [
    {
      id: "i18n-dict-loading",
      question: "Where should translation dictionaries be loaded in a Next.js App Router app?",
      options: [
        "In a Client Component with useEffect",
        "In a Server Component or a page, server-side",
        "In a Zustand store initialized at startup",
        "In a global file imported everywhere",
      ],
      correctOptionIndex: 1,
      explanation:
        "Dictionaries loaded server-side are not part of the client JS bundle. Translated text is rendered as HTML before being sent to the browser — no flash of untranslated content, no translation bundle.",
    },
    {
      id: "i18n-slug-stability",
      question: "Why keep URL slugs identical across languages?",
      options: [
        "Because Next.js technically requires it",
        "To simplify redirects, link generation, and shared link management",
        "To save bytes in the URL",
        "Because search engines prefer English slugs",
      ],
      correctOptionIndex: 1,
      explanation:
        "Stable slugs simplify the language switcher (simple `/fr/` to `/en/` substitution), avoid complex redirects, and allow sharing links that work in any language.",
    },
    {
      id: "i18n-content-vs-dict",
      question: "What is the difference between a translation dictionary and a localized content file?",
      options: [
        "None — they are two names for the same thing",
        "A dictionary translates UI keys, a content file contains full educational or editorial content",
        "Dictionaries are for French, content files for English",
        "Dictionaries are client-side, content files are server-side",
      ],
      correctOptionIndex: 1,
      explanation:
        "A dictionary translates UI labels (`nav.modules`, `auth.signIn`). A content file contains full text per language (lesson, article) — content can differ significantly between languages, it is not a word-for-word translation.",
    },
  ],
  checklist: [
    {
      id: "lang-segment",
      text: "I know the locale comes from the `[lang]` segment in the URL and flows down via page props.",
    },
    {
      id: "server-dict",
      text: "I load dictionaries server-side, not in a Client Component.",
    },
    {
      id: "content-vs-dict",
      text: "I separate UI translations (dictionaries) from educational content (content files).",
    },
    {
      id: "locale-type",
      text: "I use the `Locale` type so TypeScript catches unsupported locales.",
    },
  ],
  resources: [
    "Next.js Documentation — Internationalization",
    "Next.js Documentation — Middleware",
  ],
};
