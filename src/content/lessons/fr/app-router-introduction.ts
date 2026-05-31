import type { LessonContent } from "../types";

export const appRouterIntroduction: LessonContent = {
  slug: "app-router-introduction",
  mentalModel:
    "L'App Router organise une application Next.js autour de segments de routes et de fichiers spéciaux. Les dossiers décrivent l'URL ; les fichiers comme `page.tsx`, `layout.tsx`, `loading.tsx` ou `error.tsx` décrivent ce qui doit être rendu à cet endroit.",
  sections: [
    {
      title: "Le problème que l'App Router résout",
      body: [
        "Une application web grandit vite : pages, layouts, chargements, erreurs, métadonnées et accès aux données doivent rester faciles à localiser.",
        "L'App Router rapproche ces responsabilités de la route concernée. Au lieu de disperser la logique entre plusieurs couches, on place près d'un segment ce qui concerne ce segment.",
      ],
    },
    {
      title: "À retenir",
      body: [
        "Les dossiers définissent la structure de l'URL.",
        "Les fichiers spéciaux définissent le comportement du segment.",
        "Un dossier seul ne crée pas encore une page visible. Une route devient publique lorsqu'elle contient un `page.tsx` ou un `route.ts`.",
      ],
    },
    {
      title: "Exemple minimal",
      body: [
        "`src/app/page.tsx` rend la route `/`.",
        "`src/app/modules/page.tsx` rend la route `/modules`.",
        "`src/app/modules/[moduleSlug]/page.tsx` rend une route dynamique comme `/modules/app-router`.",
      ],
      codeExample: {
        language: "tsx",
        code: `// src/app/modules/[moduleSlug]/page.tsx
export default async function ModulePage({
  params,
}: {
  params: Promise<{ moduleSlug: string }>
}) {
  const { moduleSlug } = await params

  return <h1>{moduleSlug}</h1>
}`,
      },
    },
    {
      title: "Exemple réaliste dans ce projet",
      body: [
        "Le projet utilise déjà cette structure : `/fr/modules` liste les modules, `/fr/modules/app-router` affiche un module, et `/fr/modules/app-router/app-router-introduction` affiche une leçon.",
        "La route est lisible directement depuis l'arborescence, ce qui aide autant pour apprendre que pour maintenir le code.",
      ],
    },
  ],
  commonMistakes: [
    "Croire qu'un dossier crée automatiquement une page accessible.",
    "Confondre le nom d'un dossier avec le contenu réellement rendu.",
    "Créer une hiérarchie de dossiers très profonde sans besoin réel, puis perdre la lisibilité des routes.",
  ],
  bestPractices: [
    "Nommer les segments d'URL avec des termes stables et compréhensibles.",
    "Garder les fichiers liés à une route près de cette route quand cela améliore la lisibilité.",
    "Utiliser les routes dynamiques pour les entités répétées comme des modules, des leçons ou des articles.",
  ],
  whenToUse: [
    "Pour organiser une application Next.js moderne avec l'App Router.",
    "Quand plusieurs routes partagent une structure ou des comportements communs.",
    "Quand tu veux que l'arborescence explique naturellement le parcours de l'utilisateur.",
  ],
  whenToAvoid: [
    "Éviter de créer des segments uniquement pour ranger du code sans réfléchir à l'URL produite.",
    "Éviter de multiplier les segments imbriqués si une route plus simple suffit.",
  ],
  exercise: {
    prompt:
      "Imagine une section de cours avec une page `/modules`, une page de détail `/modules/app-router`, puis une leçon `/modules/app-router/layouts-et-pages`. Quels dossiers et quels `page.tsx` créerais-tu dans `app/` ?",
    correction: [
      "`app/modules/page.tsx` pour `/modules`.",
      "`app/modules/[moduleSlug]/page.tsx` pour les détails d'un module.",
      "`app/modules/[moduleSlug]/[lessonSlug]/page.tsx` pour les leçons.",
      "Les segments dynamiques évitent de créer un dossier manuel pour chaque module ou chaque leçon.",
    ],
  },
  quiz: [
    {
      id: "folder-vs-page",
      question: "Que crée un dossier seul dans l'App Router ?",
      options: [
        "Une page visible et accessible aux visiteurs",
        "Un segment de route (pas encore une page publique)",
        "Un layout qui enveloppe toutes les routes enfants",
        "Une route dynamique pour toute l'application",
      ],
      correctOptionIndex: 1,
      explanation:
        "Un dossier seul crée un segment de route. Il faut un fichier `page.tsx` à l'intérieur pour que l'URL soit accessible publiquement.",
    },
    {
      id: "file-makes-route-accessible",
      question: "Quel fichier rend un segment de route accessible publiquement ?",
      options: ["`route.tsx`", "`segment.tsx`", "`page.tsx`", "`index.tsx`"],
      correctOptionIndex: 2,
      explanation:
        "Dans l'App Router, `page.tsx` (ou `route.ts` pour les routes API) est le fichier qui expose le segment aux visiteurs.",
    },
    {
      id: "dynamic-route-purpose",
      question: "Quand une route dynamique comme `[slug]` est-elle appropriée ?",
      options: [
        "Quand une seule page nécessite un rendu conditionnel",
        "Quand de nombreuses entités similaires partagent la même structure de page",
        "Quand une route doit être privée",
        "Quand une route a besoin d'un layout",
      ],
      correctOptionIndex: 1,
      explanation:
        "Les segments dynamiques comme `[moduleSlug]` ou `[lessonSlug]` sont conçus pour de nombreuses entités similaires — articles, utilisateurs, produits — qui partagent la même structure de composant.",
    },
  ],
  checklist: [
    {
      id: "distinguish-route-segment-from-page",
      text: "Je sais distinguer un segment de route d'une page visible.",
    },
    {
      id: "explain-page-file-role",
      text: "Je sais expliquer le rôle de `page.tsx`.",
    },
    {
      id: "infer-app-structure-from-url",
      text: "Je sais lire une URL et retrouver sa structure probable dans `app/`.",
    },
    {
      id: "choose-dynamic-route-when-needed",
      text: "Je sais quand une route dynamique est plus adaptée qu'une route écrite à la main.",
    },
  ],
  resources: [
    "Documentation Next.js — Project structure",
    "Documentation Next.js — Layouts and pages",
  ],
};
