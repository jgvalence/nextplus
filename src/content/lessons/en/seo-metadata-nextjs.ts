import type { LessonContent } from "../types";

export const seoMetadataNextjs: LessonContent = {
  slug: "seo-metadata-nextjs",
  mentalModel:
    "Next.js's Metadata API replaces manual `<head>` tags: exporting `metadata` (static) or `generateMetadata` (dynamic) from a page is enough to inject title, description, Open Graph, and robots. Next.js guarantees these metadata are in the server-rendered HTML — visible to crawlers without JavaScript.",
  sections: [
    {
      title: "Static metadata",
      body: [
        "Exporting a `metadata` object from a page or layout automatically injects the corresponding tags into `<head>`. This is the simplest method for pages whose content doesn't depend on dynamic parameters.",
        "Metadata merges along the layout hierarchy — a layout can define default values, and child pages override them.",
        "Next.js automatically generates `<title>`, `<meta name=\"description\">`, Open Graph tags, and Twitter Cards from a single object.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/app/[lang]/modules/page.tsx
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Modules — Next.js Learning Lab",
  description: "Catalog of Next.js training modules: App Router, Server Components, Prisma, Zod, and more.",
  openGraph: {
    title: "Modules — Next.js Learning Lab",
    description: "Learn Next.js with structured modules and practical exercises.",
    type: "website",
  },
}

export default function ModulesPage() {
  return <main>...</main>
}`,
      },
    },
    {
      title: "generateMetadata — dynamic metadata",
      body: [
        "`generateMetadata` is an async function exported from a page that receives the route's `params`. It allows generating metadata based on page data — a lesson title, a module description.",
        "It can call Prisma or any data source. Next.js deduplicates it with data loaded in the page through `fetch` memoization.",
        "If data is missing (page not found), return generic metadata rather than throwing an exception.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/app/[lang]/modules/[moduleSlug]/[lessonSlug]/page.tsx
import type { Metadata } from "next"
import { getCourseModules } from "@/content/courses"
import type { Locale } from "@/i18n/locales"

type Props = {
  params: Promise<{ lang: Locale; moduleSlug: string; lessonSlug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, moduleSlug, lessonSlug } = await params
  const modules = getCourseModules(lang)
  const module = modules.find((m) => m.slug === moduleSlug)
  const lesson = module?.lessons.find((l) => l.slug === lessonSlug)

  if (!lesson) {
    return { title: "Lesson not found — Next.js Learning Lab" }
  }

  return {
    title: \`\${lesson.title} — \${module?.title} — Next.js Learning Lab\`,
    description: lesson.summary,
    openGraph: {
      title: lesson.title,
      description: lesson.summary ?? undefined,
      type: "article",
    },
  }
}`,
      },
    },
    {
      title: "Title template",
      body: [
        "The `title.template` in the root (or language) layout defines a common format for all child page titles. No need to repeat the site name in every page.",
        "`%s` is replaced by the child page's title. The `title.default` applies if the page doesn't export a title.",
        "This approach guarantees consistent titles across the application and avoids duplication.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/app/[lang]/layout.tsx
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: {
    template: "%s — Next.js Learning Lab",
    default: "Next.js Learning Lab",
  },
  description: "Learn Next.js with structured modules and practical exercises.",
}

// A child page only defines its own title
// src/app/[lang]/modules/page.tsx
export const metadata: Metadata = {
  title: "Modules", // Result: "Modules — Next.js Learning Lab"
}`,
      },
    },
    {
      title: "robots.txt and sitemap.xml",
      body: [
        "Next.js generates `robots.txt` and `sitemap.xml` from special route files in `src/app/` — no need for manual static files.",
        "`src/app/robots.ts` exports a function returning a `MetadataRoute.Robots` object. `src/app/sitemap.ts` returns an array of URLs with their frequency and priority metadata.",
        "The sitemap should list all indexable pages with their last modified date. For a multilingual app, include both locales.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/app/robots.ts
import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/api/",
    },
    sitemap: "https://myapp.com/sitemap.xml",
  }
}

// src/app/sitemap.ts
import type { MetadataRoute } from "next"
import { getCourseModules } from "@/content/courses"

export default function sitemap(): MetadataRoute.Sitemap {
  const frModules = getCourseModules("fr")

  const modulePaths = frModules.flatMap((mod) => [
    { url: \`https://myapp.com/fr/modules/\${mod.slug}\`, lastModified: new Date() },
    { url: \`https://myapp.com/en/modules/\${mod.slug}\`, lastModified: new Date() },
    ...mod.lessons.map((l) => ([
      { url: \`https://myapp.com/fr/modules/\${mod.slug}/\${l.slug}\`, lastModified: new Date() },
      { url: \`https://myapp.com/en/modules/\${mod.slug}/\${l.slug}\`, lastModified: new Date() },
    ])).flat(),
  ])

  return [
    { url: "https://myapp.com/fr", lastModified: new Date() },
    { url: "https://myapp.com/en", lastModified: new Date() },
    ...modulePaths,
  ]
}`,
      },
    },
    {
      title: "JSON-LD structured data",
      body: [
        "JSON-LD is a structured data format understood by Google to display rich snippets in search results (breadcrumbs, articles, courses). It's injected via a `<script type=\"application/ld+json\">` tag.",
        "Next.js allows injecting JSON-LD directly in a page's JSX with `dangerouslySetInnerHTML` — the only legitimate use of this API in this context.",
        "For an educational app, the `Course`, `Article`, and `BreadcrumbList` types are the most relevant.",
      ],
      codeExample: {
        language: "tsx",
        code: `// src/app/[lang]/modules/[moduleSlug]/[lessonSlug]/page.tsx
export default async function LessonPage({ params }: Props) {
  const { lang, moduleSlug, lessonSlug } = await params
  const lesson = getLesson(lessonSlug, lang)

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    name: lesson?.title,
    description: lesson?.summary,
    inLanguage: lang,
    isPartOf: {
      "@type": "Course",
      name: "Next.js Learning Lab",
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main>
        {/* Lesson content */}
      </main>
    </>
  )
}`,
      },
    },
  ],
  commonMistakes: [
    "Using manual `<meta>` tags in JSX — they are not deduplicated by Next.js and can create duplicates.",
    "Forgetting `generateMetadata` on dynamic pages — the title shown in the tab and shared on social media is generic.",
    "Not including both locales in the sitemap of a multilingual app — the other language's pages are not indexed.",
    "Using the same `description` for all pages — crawlers penalize duplicate content.",
  ],
  bestPractices: [
    "Define a `title.template` in the layout for consistency — pages only export their short title.",
    "Generate Open Graph metadata for all important pages — they appear in social media link previews.",
    "Include `lastModified` in the sitemap — Google uses it to prioritize recrawling.",
    "Test metadata with DevTools (Elements tab > head) and tools like Open Graph Debugger.",
  ],
  whenToUse: [
    "Static `metadata`: pages with fixed content (modules page, homepage).",
    "`generateMetadata`: dynamic pages whose title depends on route parameters (lesson, profile).",
    "`robots.ts` / `sitemap.ts`: as soon as the app is deployed and needs to be indexed.",
    "JSON-LD: for structured content (courses, articles) that benefits from Google rich snippets.",
  ],
  whenToAvoid: [
    "Don't put sensitive data in Open Graph metadata — it's public.",
    "Don't index authentication pages, private profiles, or admin areas — use `robots: { index: false }`.",
  ],
  exercise: {
    prompt:
      "Add `generateMetadata` to the lesson page (`[lessonSlug]/page.tsx`) to generate: (1) a title in the format `[lesson title] — [module title] — Next.js Learning Lab`, (2) a description using the lesson summary, (3) an Open Graph tag with `type: 'article'`. Handle the case where the lesson doesn't exist.",
    correction: [
      "Fetch modules with `getCourseModules(lang)`, find the module and lesson by slug.",
      "If lesson not found: return `{ title: 'Lesson not found' }` without error.",
      "Otherwise: `{ title: \\`\\${lesson.title} — \\${module.title}\\`, description: lesson.summary, openGraph: { type: 'article', ... } }`.",
      "The layout's `title.template` automatically appends `— Next.js Learning Lab`.",
    ],
  },
  quiz: [
    {
      id: "seo-static-vs-dynamic",
      question: "What is the difference between `metadata` and `generateMetadata`?",
      options: [
        "`metadata` is for the client, `generateMetadata` for the server",
        "`metadata` is static (fixed value), `generateMetadata` is async and can access params and data",
        "`metadata` doesn't support Open Graph, `generateMetadata` does",
        "No difference — both do the same thing",
      ],
      correctOptionIndex: 1,
      explanation:
        "`metadata` is a literal object exported — its values are fixed at build time. `generateMetadata` is an async function that receives `params` and can call APIs or the database to generate metadata based on the current route.",
    },
    {
      id: "seo-title-template",
      question: "What is `title.template` in the layout used for?",
      options: [
        "To define the title font",
        "To define a common format (`%s — Site Name`) that child pages complete with their own title",
        "To automatically generate the sitemap",
        "To translate the title based on locale",
      ],
      correctOptionIndex: 1,
      explanation:
        "`%s` in the template is replaced by the title exported by the child page. This ensures all titles follow the same format without repeating it in every page.",
    },
    {
      id: "seo-jsonld",
      question: "Why use JSON-LD in pages?",
      options: [
        "To speed up client-side rendering",
        "To provide structured data to search engines (rich snippets)",
        "To replace Open Graph tags",
        "To improve accessibility",
      ],
      correctOptionIndex: 1,
      explanation:
        "JSON-LD is a structured data format understood by Google and Bing. It allows displaying rich snippets in search results — breadcrumbs, course cards, articles — that increase click-through rates.",
    },
  ],
  checklist: [
    {
      id: "title-template",
      text: "My layout defines a `title.template` so all pages follow the same format.",
    },
    {
      id: "dynamic-metadata",
      text: "Dynamic pages ([lessonSlug], [moduleSlug]) use `generateMetadata` for specific titles and descriptions.",
    },
    {
      id: "sitemap",
      text: "My `sitemap.ts` lists all indexable pages, including both locales.",
    },
    {
      id: "open-graph",
      text: "Important pages have Open Graph metadata for social media link previews.",
    },
  ],
  resources: [
    "Next.js Documentation — Metadata",
    "Next.js Documentation — generateMetadata",
    "Next.js Documentation — robots.txt and sitemap",
    "Schema.org — JSON-LD types",
  ],
};
