import type { LessonContent } from "../types";

export const layoutsEtPages: LessonContent = {
  slug: "layouts-et-pages",
  mentalModel:
    "Une page rend le contenu propre à une route. Un layout rend l'interface partagée autour de plusieurs routes et reste en place pendant la navigation entre ses enfants.",
  sections: [
    {
      title: "Le problème que les layouts résolvent",
      body: [
        "Sans layout, il faudrait répéter sur chaque page le header, la navigation, les espacements et parfois les providers.",
        "Un layout permet de définir une seule fois ce cadre commun, puis de laisser chaque page se concentrer sur son contenu.",
      ],
    },
    {
      title: "Exemple minimal",
      body: [
        "`app/page.tsx` rend le contenu de `/`.",
        "`app/layout.tsx` rend le cadre racine partagé par l'application.",
        "`app/modules/layout.tsx` pourrait ajouter un cadre spécifique à toutes les routes sous `/modules`.",
      ],
    },
    {
      title: "Layouts imbriqués",
      body: [
        "`app/layout.tsx` est le layout racine. Il enveloppe toutes les routes de l'application placées sous `app/`.",
        "Si tu ajoutes un autre layout plus bas, par exemple `app/modules/layout.tsx`, il ne remplace pas le layout racine : il vient s'ajouter à l'intérieur.",
        "Les layouts se composent selon la hiérarchie des dossiers. Un layout enfant s'affiche donc dans le `children` du layout parent.",
        "Cela permet de partager un shell global, puis une navigation locale pour une section précise, sans recopier toute l'interface.",
      ],
    },
    {
      title: "Ce qui enveloppe quoi",
      body: [
        "Pour `/modules`, Next.js rendrait `app/layout.tsx`, puis `app/modules/layout.tsx` s'il existe, puis `app/modules/page.tsx`.",
        "Pour `/modules/app-router`, Next.js rendrait `app/layout.tsx`, puis `app/modules/layout.tsx`, puis éventuellement `app/modules/[moduleSlug]/layout.tsx`, puis la page finale.",
        "Plus une route est profonde, plus elle peut être enveloppée par plusieurs layouts successifs.",
      ],
      codeExample: {
        language: "txt",
        code: `app/layout.tsx
└── app/modules/layout.tsx
    └── app/modules/[moduleSlug]/layout.tsx
        └── app/modules/[moduleSlug]/page.tsx`,
      },
    },
    {
      title: "Exemple réaliste dans ce projet",
      body: [
        "Le layout racine contient les balises `html` et `body`.",
        "Le layout localisé sous `[lang]` fournit l'interface commune avec sidebar, navigation et sélection de langue.",
        "Les pages de modules et de leçons se contentent alors d'afficher leur contenu spécifique.",
      ],
    },
  ],
  commonMistakes: [
    "Mettre toute la logique de l'application dans un layout par confort.",
    "Oublier que les layouts restent partagés pendant certaines navigations et ne doivent pas servir de substitut à une vérification fine d'autorisation.",
    "Dupliquer le même shell dans plusieurs pages au lieu de créer un layout adapté.",
    "Croire qu'un layout enfant remplace automatiquement le layout parent.",
  ],
  bestPractices: [
    "Utiliser un layout quand plusieurs pages partagent réellement une interface.",
    "Garder les vérifications sensibles proches des données ou des actions concernées.",
    "Préférer plusieurs petits layouts bien placés à un layout racine gigantesque.",
  ],
  whenToUse: [
    "Pour un header, une sidebar ou une navigation commune.",
    "Pour une section entière qui partage un contexte visuel ou fonctionnel.",
    "Pour éviter la duplication de structure entre pages proches.",
  ],
  whenToAvoid: [
    "Éviter un layout si une seule page en bénéficie.",
    "Éviter d'y placer une logique métier qui ne concerne pas toutes les routes enfants.",
  ],
  exercise: {
    prompt:
      "Tu veux que toutes les routes `/modules/*` aient une colonne latérale avec le sommaire du module, mais pas la page d'accueil. Où placerais-tu le layout correspondant ?",
    correction: [
      "Dans `app/modules/layout.tsx` si la colonne concerne toute la section modules.",
      "Dans `app/modules/[moduleSlug]/layout.tsx` si elle ne concerne que le détail d'un module et ses leçons.",
      "Le bon emplacement dépend du périmètre réel de partage de l'interface.",
    ],
  },
  quiz: [
    {
      id: "layout-vs-page",
      question:
        "Quelle est la différence essentielle entre un layout et une page ?",
      options: [
        "Un layout peut être async ; une page ne le peut pas",
        "Un layout enveloppe plusieurs routes et persiste pendant la navigation ; une page rend le contenu spécifique à une route",
        "Une page est partagée entre plusieurs routes ; un layout est spécifique à une route",
        "Un layout est toujours un Server Component ; une page peut être un Client Component",
      ],
      correctOptionIndex: 1,
      explanation:
        "Un layout définit une interface partagée qui reste en place lors des navigations dans son périmètre. Une page fournit le contenu unique d'une URL précise.",
    },
    {
      id: "nested-layout-behavior",
      question:
        "Vous ajoutez `app/modules/layout.tsx`. Que se passe-t-il pour `app/layout.tsx` ?",
      options: [
        "Il est remplacé par le layout des modules",
        "Les deux layouts sont rendus, le layout modules étant imbriqué dans le layout racine",
        "Seul le layout modules s'applique aux routes `/modules/*`",
        "Le layout racine est désactivé pour les routes `/modules/*`",
      ],
      correctOptionIndex: 1,
      explanation:
        "Les layouts se composent selon la hiérarchie des dossiers. Un layout enfant est imbriqué à l'intérieur de son parent, pas en remplacement.",
    },
    {
      id: "layout-scope",
      question:
        "Où placer un layout qui ajoute une colonne latérale à toutes les routes `/modules/*` ?",
      options: [
        "`app/layout.tsx`",
        "`app/modules/layout.tsx`",
        "`app/modules/[moduleSlug]/layout.tsx`",
        "`app/sidebar/layout.tsx`",
      ],
      correctOptionIndex: 1,
      explanation:
        "`app/modules/layout.tsx` enveloppe toutes les routes sous `/modules`, ce qui est le bon périmètre pour cette colonne latérale.",
    },
  ],
  checklist: [
    {
      id: "distinguish-page-from-layout",
      text: "Je sais distinguer une page d'un layout.",
    },
    {
      id: "place-layout-at-right-scope",
      text: "Je sais où placer un layout selon les routes qui doivent le partager.",
    },
    {
      id: "understand-nested-layouts",
      text: "Je comprends qu'un layout enfant s'ajoute au layout parent au lieu de le remplacer.",
    },
    {
      id: "avoid-root-layout-catch-all",
      text: "Je sais éviter de transformer le layout racine en fourre-tout.",
    },
  ],
  resources: [
    "Documentation Next.js — Layouts and pages",
    "Documentation Next.js — Project structure",
  ],
};
