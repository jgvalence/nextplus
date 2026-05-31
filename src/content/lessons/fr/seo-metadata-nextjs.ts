import type { LessonContent } from "../types";

export const seoMetadataNextjs: LessonContent = {
  slug: "seo-metadata-nextjs",
  mentalModel:
    "La Metadata API de Next.js remplace les balises `<head>` manuelles : exporter `metadata` (statique) ou `generateMetadata` (dynamique) depuis une page suffit pour injecter title, description, Open Graph et robots. Next.js garantit que ces métadonnées sont dans le HTML rendu côté serveur — visibles par les crawlers sans JavaScript.",
  sections: [
    {
      title: "Metadata statique",
      body: [
        "Exporter un objet `metadata` depuis une page ou un layout injecte automatiquement les balises correspondantes dans le `<head>`. C'est la méthode la plus simple pour des pages dont le contenu ne dépend pas de paramètres dynamiques.",
        "Les métadonnées se fusionnent le long de la hiérarchie de layouts — un layout peut définir des valeurs par défaut, et les pages enfants les surchargent.",
        "Next.js génère automatiquement `<title>`, `<meta name=\"description\">`, les balises Open Graph et Twitter Card à partir d'un seul objet.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/app/[lang]/modules/page.tsx
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Modules — Next.js Learning Lab",
  description: "Catalogue des modules de formation Next.js : App Router, Server Components, Prisma, Zod et plus.",
  openGraph: {
    title: "Modules — Next.js Learning Lab",
    description: "Apprenez Next.js avec des modules structurés et des exercices pratiques.",
    type: "website",
  },
}

export default function ModulesPage() {
  return <main>...</main>
}`,
      },
    },
    {
      title: "generateMetadata — metadata dynamique",
      body: [
        "`generateMetadata` est une fonction asynchrone exportée depuis une page qui reçoit les `params` de la route. Elle permet de générer des métadonnées basées sur les données de la page — titre d'une leçon, description d'un module.",
        "Elle peut appeler Prisma ou n'importe quelle source de données. Next.js la déduplique avec les données chargées dans la page grâce à `fetch` memoization.",
        "En cas de données manquantes (page not found), retourner des métadonnées génériques plutôt que de lever une exception.",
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
    return { title: "Leçon introuvable — Next.js Learning Lab" }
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
      title: "Template de titre",
      body: [
        "Le `title.template` dans le layout racine (ou de langue) définit un format commun pour tous les titres des pages enfants. Plus besoin de répéter le nom du site dans chaque page.",
        "`%s` est remplacé par le titre de la page enfant. Le `title.default` s'applique si la page n'exporte pas de titre.",
        "Cette approche garantit la cohérence des titres à travers l'application et évite les doublons.",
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
  description: "Apprenez Next.js avec des modules structurés et des exercices pratiques.",
}

// Une page enfant définit seulement son propre titre
// src/app/[lang]/modules/page.tsx
export const metadata: Metadata = {
  title: "Modules", // Résultat : "Modules — Next.js Learning Lab"
}`,
      },
    },
    {
      title: "robots.txt et sitemap.xml",
      body: [
        "Next.js génère `robots.txt` et `sitemap.xml` à partir de fichiers de route spéciaux dans `src/app/` — pas besoin de fichiers statiques manuels.",
        "`src/app/robots.ts` exporte une fonction qui retourne un objet `MetadataRoute.Robots`. `src/app/sitemap.ts` retourne un tableau d'URLs avec leurs métadonnées de fréquence et priorité.",
        "Le sitemap doit lister toutes les pages indexables avec leur date de dernière modification. Pour une app multilingue, inclure les deux locales.",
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
    sitemap: "https://monapp.com/sitemap.xml",
  }
}

// src/app/sitemap.ts
import type { MetadataRoute } from "next"
import { getCourseModules } from "@/content/courses"

export default function sitemap(): MetadataRoute.Sitemap {
  const frModules = getCourseModules("fr")

  const modulePaths = frModules.flatMap((mod) => [
    { url: \`https://monapp.com/fr/modules/\${mod.slug}\`, lastModified: new Date() },
    { url: \`https://monapp.com/en/modules/\${mod.slug}\`, lastModified: new Date() },
    ...mod.lessons.map((l) => ([
      { url: \`https://monapp.com/fr/modules/\${mod.slug}/\${l.slug}\`, lastModified: new Date() },
      { url: \`https://monapp.com/en/modules/\${mod.slug}/\${l.slug}\`, lastModified: new Date() },
    ])).flat(),
  ])

  return [
    { url: "https://monapp.com/fr", lastModified: new Date() },
    { url: "https://monapp.com/en", lastModified: new Date() },
    ...modulePaths,
  ]
}`,
      },
    },
    {
      title: "Données structurées JSON-LD",
      body: [
        "JSON-LD est un format de données structurées compris par Google pour afficher des rich snippets dans les résultats de recherche (breadcrumbs, articles, cours). Il s'injecte via une balise `<script type=\"application/ld+json\">`.",
        "Next.js permet d'injecter JSON-LD directement dans le JSX d'une page avec `dangerouslySetInnerHTML` — la seule utilisation légitime de cette API dans ce contexte.",
        "Pour une app pédagogique, les types `Course`, `Article` et `BreadcrumbList` sont les plus pertinents.",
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
        {/* Contenu de la leçon */}
      </main>
    </>
  )
}`,
      },
    },
  ],
  commonMistakes: [
    "Utiliser des balises `<meta>` manuelles dans le JSX — elles ne sont pas dédupliquées par Next.js et peuvent créer des doublons.",
    "Oublier `generateMetadata` sur les pages dynamiques — le title affiché dans l'onglet et partagé sur les réseaux est générique.",
    "Ne pas inclure les deux locales dans le sitemap d'une app multilingue — les pages de l'autre langue ne sont pas indexées.",
    "Utiliser le même `description` pour toutes les pages — les crawlers pénalisent le contenu dupliqué.",
  ],
  bestPractices: [
    "Définir un `title.template` dans le layout pour la cohérence — les pages n'exportent que leur titre court.",
    "Générer les métadonnées Open Graph pour toutes les pages importantes — elles s'affichent dans les aperçus sur les réseaux sociaux.",
    "Inclure `lastModified` dans le sitemap — Google l'utilise pour prioriser le recrawl.",
    "Tester les métadonnées avec les DevTools (onglet Elements > head) et des outils comme Open Graph Debugger.",
  ],
  whenToUse: [
    "`metadata` statique : pages dont le contenu est fixe (page modules, page d'accueil).",
    "`generateMetadata` : pages dynamiques dont le titre dépend des paramètres de route (leçon, profil).",
    "`robots.ts` / `sitemap.ts` : dès que l'app est déployée et doit être indexée.",
    "JSON-LD : pour des contenus structurés (cours, articles) qui bénéficient de rich snippets Google.",
  ],
  whenToAvoid: [
    "Ne pas mettre de données sensibles dans les métadonnées Open Graph — elles sont publiques.",
    "Ne pas indexer les pages d'authentification, de profil privé ou d'administration — utiliser `robots: { index: false }`.",
  ],
  exercise: {
    prompt:
      "Ajoute `generateMetadata` à la page de leçon (`[lessonSlug]/page.tsx`) pour générer : (1) un titre au format `[titre de la leçon] — [titre du module] — Next.js Learning Lab`, (2) une description avec le summary de la leçon, (3) une balise Open Graph `type: 'article'`. Gérer le cas où la leçon n'existe pas.",
    correction: [
      "Récupérer les modules avec `getCourseModules(lang)`, trouver le module et la leçon par slug.",
      "Si leçon introuvable : retourner `{ title: 'Leçon introuvable' }` sans erreur.",
      "Sinon : `{ title: \`\${lesson.title} — \${module.title}\`, description: lesson.summary, openGraph: { type: 'article', ... } }`.",
      "Le `title.template` du layout ajoute automatiquement `— Next.js Learning Lab`.",
    ],
  },
  quiz: [
    {
      id: "seo-static-vs-dynamic",
      question: "Quelle différence entre `metadata` et `generateMetadata` ?",
      options: [
        "`metadata` est pour le client, `generateMetadata` pour le serveur",
        "`metadata` est statique (valeur fixe), `generateMetadata` est asynchrone et peut accéder aux params et aux données",
        "`metadata` ne supporte pas Open Graph, `generateMetadata` oui",
        "Aucune différence — les deux font la même chose",
      ],
      correctOptionIndex: 1,
      explanation:
        "`metadata` est un objet littéral exporté — ses valeurs sont fixes au moment du build. `generateMetadata` est une fonction asynchrone qui reçoit `params` et peut appeler des APIs ou la base de données pour générer des métadonnées basées sur la route courante.",
    },
    {
      id: "seo-title-template",
      question: "À quoi sert `title.template` dans le layout ?",
      options: [
        "À définir la police du titre",
        "À définir un format commun (`%s — Nom du site`) que les pages enfants complètent avec leur propre titre",
        "À générer le sitemap automatiquement",
        "À traduire le titre selon la locale",
      ],
      correctOptionIndex: 1,
      explanation:
        "`%s` dans le template est remplacé par le titre exporté par la page enfant. Cela garantit que tous les titres suivent le même format sans le répéter dans chaque page.",
    },
    {
      id: "seo-jsonld",
      question: "Pourquoi utiliser JSON-LD dans les pages ?",
      options: [
        "Pour accélérer le rendu côté client",
        "Pour fournir des données structurées aux moteurs de recherche (rich snippets)",
        "Pour remplacer les balises Open Graph",
        "Pour améliorer l'accessibilité",
      ],
      correctOptionIndex: 1,
      explanation:
        "JSON-LD est un format de données structurées compris par Google et Bing. Il permet d'afficher des rich snippets dans les résultats de recherche — breadcrumbs, fiches de cours, articles — qui augmentent le taux de clic.",
    },
  ],
  checklist: [
    {
      id: "title-template",
      text: "Mon layout définit un `title.template` pour que toutes les pages suivent le même format.",
    },
    {
      id: "dynamic-metadata",
      text: "Les pages dynamiques ([lessonSlug], [moduleSlug]) utilisent `generateMetadata` pour des titres et descriptions spécifiques.",
    },
    {
      id: "sitemap",
      text: "Mon `sitemap.ts` liste toutes les pages indexables, y compris les deux locales.",
    },
    {
      id: "open-graph",
      text: "Les pages importantes ont des métadonnées Open Graph pour les aperçus sur les réseaux sociaux.",
    },
  ],
  resources: [
    "Documentation Next.js — Metadata",
    "Documentation Next.js — generateMetadata",
    "Documentation Next.js — robots.txt et sitemap",
    "Schema.org — JSON-LD types",
  ],
};
