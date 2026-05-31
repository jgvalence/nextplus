import type { LessonContent } from "../types";

export const accessibiliteNextjs: LessonContent = {
  slug: "accessibilite-nextjs",
  mentalModel:
    "L'accessibilité dans Next.js se joue à trois niveaux : le HTML produit (sémantique, aria, contraste), la navigation (focus, route announcer, raccourcis clavier) et les tests (jest-axe pour les règles WCAG, Playwright pour les parcours utilisateurs). Les composants shadcn implémentent déjà les patterns aria courants — tirer profit de cette base avant d'ajouter quoi que ce soit.",
  sections: [
    {
      title: "html lang dynamique par locale",
      body: [
        "L'attribut `lang` du `<html>` informe les lecteurs d'écran de la langue de la page. Dans une app Next.js multilingue, il doit changer dynamiquement selon la locale courante.",
        "Le layout racine `src/app/[lang]/layout.tsx` reçoit la locale dans ses `params`. Passer cette valeur à l'attribut `lang` du `<html>`.",
        "Sans `lang` correct, les lecteurs d'écran prononcent le texte avec la mauvaise langue — une des violations WCAG 3.1.1 les plus fréquentes.",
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
      title: "Route announcer — navigation accessible",
      body: [
        "Quand un utilisateur navigue vers une nouvelle page dans une SPA, les lecteurs d'écran ne le détectent pas automatiquement. Next.js inclut un route announcer intégré qui annonce le titre de la page aux lecteurs d'écran après chaque navigation côté client.",
        "Le route announcer fonctionne automatiquement dans l'App Router tant que les pages ont un `<title>` ou une balise `<h1>` correctement définie. Pas de configuration supplémentaire nécessaire.",
        "S'assurer que chaque page a un titre unique et descriptif — via `export const metadata` ou la balise `<h1>` — pour que l'annonce soit utile.",
      ],
      codeExample: {
        language: "tsx",
        code: `// Chaque page doit avoir un titre descriptif
// Méthode 1 : Metadata API (recommandée)
export const metadata = {
  title: "Modules — Next.js Learning Lab",
}

// Méthode 2 : h1 visible et descriptif
export default function ModulesPage() {
  return (
    <main>
      <h1>Modules de formation</h1>
      {/* ... */}
    </main>
  )
}`,
      },
    },
    {
      title: "Aria patterns avec shadcn/ui",
      body: [
        "Les composants shadcn (Dialog, DropdownMenu, Select, Tabs, Accordion) implémentent les patterns aria WAI-ARIA : `role`, `aria-expanded`, `aria-controls`, `aria-labelledby`. Ne pas les réécrire — en tirer profit.",
        "Pour les composants custom, utiliser les attributs aria appropriés : `aria-label` sur les boutons icon-only, `aria-live` pour les zones qui se mettent à jour dynamiquement, `role=\"alert\"` pour les messages d'erreur.",
        "`aria-label` vs `aria-labelledby` : utiliser `aria-label` quand le label n'est pas visible dans le DOM, `aria-labelledby` quand il l'est (référence par ID).",
      ],
      codeExample: {
        language: "tsx",
        code: `// ❌ Bouton icon-only sans label accessible
<button onClick={toggle}>
  <X className="size-4" />
</button>

// ✅ Avec aria-label
<button onClick={toggle} aria-label="Fermer la modale">
  <X className="size-4" aria-hidden="true" />
</button>

// ✅ Message d'erreur annoncé aux lecteurs d'écran
{error && (
  <p role="alert" className="text-destructive text-sm">
    {error}
  </p>
)}

// ✅ Zone de contenu dynamique
<div aria-live="polite" aria-atomic="true">
  {isLoading ? "Chargement..." : data?.count + " résultats"}
</div>`,
      },
    },
    {
      title: "Navigation clavier et gestion du focus",
      body: [
        "Tous les éléments interactifs (boutons, liens, inputs) doivent être accessibles au clavier. Ne jamais supprimer l'outline de focus sans proposer un style alternatif visible.",
        "shadcn/ui applique `ring` au focus par défaut — conserver ce comportement. Ne pas écrire `outline-none` sans le remplacer par `focus-visible:ring-2`.",
        "Après une action (ouverture de modale, soumission de formulaire), déplacer le focus vers l'élément pertinent : première erreur du formulaire, bouton de fermeture de la modale.",
      ],
      codeExample: {
        language: "tsx",
        code: `// ❌ Supprime le focus sans alternative
<button className="outline-none">Cliquer</button>

// ✅ Focus visible avec ring (style shadcn par défaut)
<button className="focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
  Cliquer
</button>

// ✅ Déplacer le focus après soumission avec erreur
"use client"
import { useRef } from "react"

export function Form() {
  const errorRef = useRef<HTMLParagraphElement>(null)

  async function handleSubmit() {
    const result = await saveAction(data)
    if ("error" in result) {
      // Focus sur le message d'erreur après l'action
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
      title: "Tests d'accessibilité automatisés",
      body: [
        "`jest-axe` vérifie les règles WCAG automatiquement dans les tests unitaires. Il détecte les violations les plus courantes : images sans alt, éléments interactifs sans label, structure de titres incorrecte.",
        "Playwright peut vérifier l'accessibilité dans les tests E2E avec `@axe-core/playwright`. Tester les parcours complets (formulaire, modale, navigation) en plus des composants isolés.",
        "Les tests automatisés couvrent environ 30 % des critères WCAG — compléter avec des tests manuels au clavier et avec un lecteur d'écran pour les 70 % restants.",
      ],
      codeExample: {
        language: "tsx",
        code: `// test avec jest-axe
import { render } from "@testing-library/react"
import { axe, toHaveNoViolations } from "jest-axe"

expect.extend(toHaveNoViolations)

test("LessonCard est accessible", async () => {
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

// Test E2E Playwright avec axe
import { checkA11y } from "@axe-core/playwright"

test("page modules est accessible", async ({ page }) => {
  await page.goto("/fr/modules")
  await checkA11y(page)
})`,
      },
    },
  ],
  commonMistakes: [
    "Oublier `lang` sur le `<html>` ou le garder statique en français dans une app multilingue.",
    "Supprimer l'outline de focus avec `outline-none` sans proposer d'alternative visible.",
    "Boutons icon-only sans `aria-label` — les lecteurs d'écran annoncent un bouton vide.",
    "Messages d'erreur sans `role=\"alert\"` — les lecteurs d'écran ne les annoncent pas automatiquement.",
  ],
  bestPractices: [
    "Tester la navigation clavier sur chaque nouvelle feature — Tab, Shift+Tab, Enter, Escape, flèches.",
    "Utiliser `jest-axe` dans tous les tests de composants — le coût est minimal, les bénéfices sont importants.",
    "Préférer les composants shadcn qui implémentent déjà les patterns aria — ne pas les réécrire.",
    "Vérifier le contraste avec les DevTools Chrome (Accessibility pane) ou un outil comme Colour Contrast Analyser.",
  ],
  whenToUse: [
    "`aria-label` : sur les boutons icon-only, les liens dont le texte seul n'est pas descriptif.",
    "`role=\"alert\"` : sur les messages d'erreur et les notifications importantes.",
    "`aria-live` : sur les zones qui se mettent à jour sans rechargement de page (compteurs, résultats de recherche).",
    "shadcn Dialog/DropdownMenu/Select : pour tous les composants interactifs complexes — ils gèrent le focus et l'aria.",
  ],
  whenToAvoid: [
    "Ne pas ajouter `aria-hidden` sur des éléments nécessaires à la navigation — cela les rend invisibles aux lecteurs d'écran.",
    "Ne pas utiliser uniquement la couleur pour communiquer une information (erreur, succès) — combiner avec du texte ou une icône.",
  ],
  exercise: {
    prompt:
      "Tu as un bouton \"Supprimer\" qui contient uniquement une icône Lucide `<Trash2>`. Rends ce bouton accessible : (1) ajoute un label pour les lecteurs d'écran, (2) cache l'icône aux technologies d'assistance, (3) ajoute un état de focus visible conforme au design system shadcn.",
    correction: [
      "`aria-label=\"Supprimer la leçon\"` sur le `<button>` pour décrire l'action.",
      "`aria-hidden=\"true\"` sur l'icône `<Trash2>` pour éviter la double lecture.",
      "Classes Tailwind : `focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-md` — cohérent avec shadcn.",
      "Optionnel : ajouter un `<span className=\"sr-only\">Supprimer la leçon</span>` comme alternative à `aria-label`.",
    ],
  },
  quiz: [
    {
      id: "a11y-lang-attr",
      question: "Pourquoi l'attribut `lang` sur `<html>` est-il important ?",
      options: [
        "Pour le SEO uniquement",
        "Pour que les lecteurs d'écran utilisent la bonne prononciation et langue",
        "Pour que Next.js détecte la locale automatiquement",
        "Pour les navigateurs qui ne supportent pas CSS",
      ],
      correctOptionIndex: 1,
      explanation:
        "Les lecteurs d'écran utilisent l'attribut `lang` pour sélectionner la langue de synthèse vocale. Sans lui (ou avec la mauvaise valeur), le texte est prononcé dans la langue par défaut du lecteur — souvent incompréhensible pour l'utilisateur.",
    },
    {
      id: "a11y-aria-label",
      question: "Quand utiliser `aria-label` sur un bouton ?",
      options: [
        "Sur tous les boutons pour plus de clarté",
        "Uniquement quand le bouton ne contient que du texte",
        "Quand le bouton ne contient pas de texte visible descriptif (icon-only)",
        "Uniquement pour les boutons de suppression",
      ],
      correctOptionIndex: 2,
      explanation:
        "`aria-label` est nécessaire quand le bouton ne contient pas de texte visible qui décrit son action. Pour un bouton icône-seulement, sans `aria-label`, les lecteurs d'écran annoncent juste \"bouton\" sans préciser ce qu'il fait.",
    },
    {
      id: "a11y-jest-axe-coverage",
      question: "Quel pourcentage des critères WCAG les tests automatisés (jest-axe, axe-core) couvrent-ils environ ?",
      options: [
        "100 % — tous les critères sont automatisables",
        "70 %",
        "30 %",
        "5 % — l'accessibilité s'évalue presque uniquement manuellement",
      ],
      correctOptionIndex: 2,
      explanation:
        "Les outils automatisés comme axe-core couvrent environ 30 % des critères WCAG — principalement les violations syntaxiques (aria manquants, structure de titres, contraste). Les 70 % restants (sens, workflow, navigation clavier contextuelle) nécessitent des tests manuels.",
    },
  ],
  checklist: [
    {
      id: "html-lang",
      text: "Mon `<html lang>` est dynamique et correspond à la locale courante.",
    },
    {
      id: "icon-buttons",
      text: "Tous mes boutons icon-only ont un `aria-label` descriptif.",
    },
    {
      id: "focus-visible",
      text: "Je ne supprime pas l'outline de focus sans proposer un style alternatif visible.",
    },
    {
      id: "jest-axe",
      text: "Mes tests de composants utilisent jest-axe pour détecter les violations WCAG automatiquement.",
    },
  ],
  resources: [
    "WAI-ARIA Authoring Practices Guide",
    "Documentation jest-axe",
    "Documentation Next.js — Accessibility",
    "WCAG 2.1 — Critères de succès",
  ],
};
