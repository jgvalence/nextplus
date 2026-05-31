import type { LessonContent } from "../types";

export const internationalisationNextjs: LessonContent = {
  slug: "internationalisation-nextjs",
  mentalModel:
    "L'internationalisation dans Next.js repose sur le segment `[lang]` dans l'URL : chaque route est préfixée par la locale (`/fr/...`, `/en/...`). Les dictionnaires sont chargés côté serveur — pas de bundle JS de traductions côté client. Le contenu pédagogique est séparé des traductions d'interface.",
  sections: [
    {
      title: "Structure des routes localisées",
      body: [
        "L'App Router de Next.js gère l'i18n via un segment dynamique `[lang]` à la racine de `src/app/`. Toutes les pages sont imbriquées dans ce segment : `src/app/[lang]/dashboard/page.tsx`.",
        "Un middleware (`src/middleware.ts`) intercepte les requêtes sans préfixe de locale et redirige vers la langue par défaut. Il lit la langue depuis l'URL, les préférences du navigateur, ou un cookie.",
        "Les slugs techniques (URL des modules et leçons) restent identiques entre les langues — seul le contenu affiché change.",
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

  // Ignorer les assets et API routes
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
      title: "Dictionnaires par domaine fonctionnel",
      body: [
        "Les traductions d'interface sont organisées par langue et par domaine dans `src/i18n/dictionaries/`. Chaque fichier couvre un périmètre fonctionnel : navigation, dashboard, leçons.",
        "Charger le dictionnaire côté serveur dans un Server Component ou dans la `page.tsx`, puis passer les textes traduits aux composants via props. Pas de bundle de traductions envoyé au client.",
        "Un helper `getDictionary(lang)` charge dynamiquement le fichier de la locale courante avec `import()` pour éviter de charger toutes les langues.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/i18n/dictionaries/fr/shell.ts
export const shell = {
  nav: {
    modules: "Modules",
    dashboard: "Tableau de bord",
    academy: "Academy",
  },
  auth: {
    signIn: "Se connecter",
    signOut: "Se déconnecter",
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
      title: "Utiliser la locale dans les Server Components",
      body: [
        "Le segment `[lang]` est disponible dans les `params` de chaque page. Le passer aux composants qui en ont besoin, ou charger le dictionnaire directement dans la page.",
        "Le type `Locale` est défini dans `src/i18n/locales.ts` — utiliser ce type pour garantir que seules les locales supportées sont acceptées.",
        "Ne pas utiliser `useParams()` dans un Server Component — les params sont disponibles directement depuis les props de la page.",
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
      title: "Séparer traductions et contenu pédagogique",
      body: [
        "Les traductions d'interface (labels, boutons, titres de navigation) vivent dans `src/i18n/dictionaries/`. Le contenu pédagogique (leçons, cours) vit dans `src/content/` et est organisé par locale.",
        "Ne jamais mélanger les deux : une leçon n'est pas une traduction — c'est du contenu différent selon la langue, pas une version traduite mot à mot.",
        "Les leçons sont dans `src/content/lessons/fr/` et `src/content/lessons/en/`. La fonction `getLesson(slug, lang)` charge la bonne version selon la locale.",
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
      title: "Language switcher et navigation",
      body: [
        "Un language switcher remplace le segment `[lang]` dans l'URL courante. Il ne redirige pas vers la page d'accueil — il garde l'utilisateur sur la même page, dans l'autre langue.",
        "Utiliser `usePathname()` pour lire le chemin courant, puis construire le nouveau chemin en substituant la locale.",
        "Stocker la préférence de langue dans un cookie pour que le middleware puisse rediriger automatiquement à la prochaine visite.",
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
    // Remplace /fr/... par /en/... (ou inverse)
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
    "Charger les dictionnaires dans un Client Component avec `fetch` — les traductions doivent être chargées côté serveur pour ne pas les inclure dans le bundle JS.",
    "Utiliser une seule clé de traduction pour du contenu qui diffère significativement entre les langues — préférer des fichiers de contenu séparés.",
    "Oublier de passer la locale aux composants enfants qui en ont besoin — la locale doit descendre depuis la page via props ou context.",
    "Utiliser des strings hardcodées dans les composants au lieu des dictionnaires — découvert trop tard lors de l'ajout d'une nouvelle langue.",
  ],
  bestPractices: [
    "Charger les dictionnaires une seule fois dans la page ou le layout, puis passer les textes traduits via props.",
    "Typer la locale avec `type Locale = 'fr' | 'en'` — une string non typée peut introduire des clés manquantes silencieuses.",
    "Tester systématiquement les deux locales lors de l'ajout d'une nouvelle feature — les bugs d'i18n se cachent facilement.",
    "Garder les slugs d'URL en anglais et stables entre les langues, sauf besoin SEO fort spécifique.",
  ],
  whenToUse: [
    "Segment `[lang]` : dès qu'une application supporte plusieurs langues et que les URLs doivent être localisées.",
    "Dictionnaires serveur : pour toutes les traductions d'interface — labels, boutons, messages.",
    "Fichiers de contenu séparés : pour le contenu pédagogique, marketing ou éditorial qui diffère par langue.",
  ],
  whenToAvoid: [
    "Ne pas utiliser de bibliothèques i18n côté client (react-intl, i18next) si Next.js App Router + dictionnaires serveur suffisent — le bundle client grossit inutilement.",
    "Ne pas localiser les slugs techniques (routes, identifiants) sauf besoin SEO explicite — cela complique la gestion des redirections.",
  ],
  exercise: {
    prompt:
      "Crée la structure minimale pour supporter `fr` et `en` : le type `Locale`, un dictionnaire `shell` pour chaque langue avec au moins `nav.modules` et `auth.signIn`, et la fonction `getDictionary(locale)` qui charge dynamiquement le bon fichier.",
    correction: [
      "`src/i18n/locales.ts` : `export type Locale = 'fr' | 'en'`.",
      "`src/i18n/dictionaries/fr/shell.ts` et `en/shell.ts` avec les clés `nav.modules` et `auth.signIn`.",
      "`getDictionary` utilise `import('./dictionaries/' + locale + '/shell')` avec un switch ou une map pour rester typé.",
      "Dans `src/app/[lang]/layout.tsx`, appeler `getDictionary(lang)` et passer le dict aux composants de layout.",
    ],
  },
  quiz: [
    {
      id: "i18n-dict-loading",
      question: "Où doit-on charger les dictionnaires de traduction dans une app Next.js App Router ?",
      options: [
        "Dans un Client Component avec useEffect",
        "Dans un Server Component ou une page, côté serveur",
        "Dans un store Zustand initialisé au démarrage",
        "Dans un fichier global importé partout",
      ],
      correctOptionIndex: 1,
      explanation:
        "Les dictionnaires chargés côté serveur ne font pas partie du bundle JS client. Le texte traduit est rendu en HTML avant d'être envoyé au navigateur — pas de flash de contenu non traduit, pas de bundle de traductions.",
    },
    {
      id: "i18n-slug-stability",
      question: "Pourquoi garder les slugs d'URL identiques entre les langues ?",
      options: [
        "Parce que Next.js l'impose techniquement",
        "Pour simplifier les redirections, la génération de liens et la gestion des liens partagés",
        "Pour économiser des octets dans l'URL",
        "Parce que les moteurs de recherche préfèrent les slugs en anglais",
      ],
      correctOptionIndex: 1,
      explanation:
        "Des slugs stables simplifient le language switcher (substitution simple de `/fr/` par `/en/`), évitent les redirections complexes et permettent de partager des liens qui fonctionnent dans n'importe quelle langue.",
    },
    {
      id: "i18n-content-vs-dict",
      question: "Quelle est la différence entre un dictionnaire de traduction et un fichier de contenu localisé ?",
      options: [
        "Aucune — ce sont deux noms pour la même chose",
        "Un dictionnaire traduit des clés UI, un fichier de contenu contient du contenu pédagogique ou éditorial complet",
        "Les dictionnaires sont pour le français, les fichiers de contenu pour l'anglais",
        "Les dictionnaires sont côté client, les fichiers de contenu côté serveur",
      ],
      correctOptionIndex: 1,
      explanation:
        "Un dictionnaire traduit des labels UI (`nav.modules`, `auth.signIn`). Un fichier de contenu contient du texte complet par langue (leçon, article) — le contenu peut différer significativement entre les langues, ce n'est pas une traduction mot à mot.",
    },
  ],
  checklist: [
    {
      id: "lang-segment",
      text: "Je sais que la locale vient du segment `[lang]` dans l'URL et descend via les props de page.",
    },
    {
      id: "server-dict",
      text: "Je charge les dictionnaires côté serveur, pas dans un Client Component.",
    },
    {
      id: "content-vs-dict",
      text: "Je sépare les traductions d'interface (dictionnaires) du contenu pédagogique (fichiers de contenu).",
    },
    {
      id: "locale-type",
      text: "J'utilise le type `Locale` pour que TypeScript détecte les locales non supportées.",
    },
  ],
  resources: [
    "Documentation Next.js — Internationalization",
    "Documentation Next.js — Middleware",
  ],
};
