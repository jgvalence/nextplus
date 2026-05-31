import type { LessonContent } from "../types";

export const layoutsAndPages: LessonContent = {
  slug: "layouts-et-pages",
  mentalModel:
    "A page renders route-specific content. A layout renders shared interface around several routes and stays in place while navigating between its children.",
  sections: [
    {
      title: "The problem layouts solve",
      body: [
        "Without layouts, every page would repeat headers, navigation, spacing, and sometimes providers.",
        "A layout lets you define that common frame once, then lets each page focus on its own content.",
      ],
    },
    {
      title: "Minimal example",
      body: [
        "`app/page.tsx` renders the content for `/`.",
        "`app/layout.tsx` renders the root frame shared by the application.",
        "`app/modules/layout.tsx` could add a frame specific to every route under `/modules`.",
      ],
    },
    {
      title: "Nested layouts",
      body: [
        "`app/layout.tsx` is the root layout. It wraps every application route placed under `app/`.",
        "If you add another layout lower in the tree, for example `app/modules/layout.tsx`, it does not replace the root layout: it is added inside it.",
        "Layouts compose according to the folder hierarchy. A child layout therefore renders inside the `children` of its parent layout.",
        "This lets you share a global shell, then add local navigation for one section without duplicating the whole interface.",
      ],
    },
    {
      title: "What wraps what",
      body: [
        "For `/modules`, Next.js would render `app/layout.tsx`, then `app/modules/layout.tsx` if it exists, then `app/modules/page.tsx`.",
        "For `/modules/app-router`, Next.js would render `app/layout.tsx`, then `app/modules/layout.tsx`, then optionally `app/modules/[moduleSlug]/layout.tsx`, then the final page.",
        "The deeper a route is, the more successive layouts can wrap it.",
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
      title: "Realistic example in this project",
      body: [
        "The root layout owns the `html` and `body` tags.",
        "The localized layout under `[lang]` provides the shared interface with sidebar, navigation, and language switching.",
        "Module and lesson pages can then focus on their own content.",
      ],
    },
  ],
  commonMistakes: [
    "Putting all application logic inside a layout for convenience.",
    "Forgetting that layouts remain shared across some navigations and should not replace fine-grained authorization checks.",
    "Duplicating the same shell in several pages instead of extracting an appropriate layout.",
    "Thinking that a child layout automatically replaces its parent layout.",
  ],
  bestPractices: [
    "Use a layout when several pages genuinely share an interface.",
    "Keep sensitive checks close to the data or actions they protect.",
    "Prefer several small, well-placed layouts over one giant root layout.",
  ],
  whenToUse: [
    "For a shared header, sidebar, or navigation.",
    "For an entire section that shares visual or functional context.",
    "To avoid duplicating structure across related pages.",
  ],
  whenToAvoid: [
    "Avoid a layout if only one page benefits from it.",
    "Avoid placing business logic there when it does not concern all child routes.",
  ],
  exercise: {
    prompt:
      "You want every `/modules/*` route to have a side column with the module outline, but not the home page. Where would you place the corresponding layout?",
    correction: [
      "In `app/modules/layout.tsx` if the column applies to the whole modules section.",
      "In `app/modules/[moduleSlug]/layout.tsx` if it only applies to module detail pages and lessons.",
      "The right location depends on the real scope of the shared interface.",
    ],
  },
  quiz: [
    {
      id: "layout-vs-page",
      question: "What is the key difference between a layout and a page?",
      options: [
        "A layout can be async; a page cannot",
        "A layout wraps several routes and persists during navigation; a page renders route-specific content",
        "A page is shared across routes; a layout is specific to one route",
        "A layout is always a Server Component; a page can be a Client Component",
      ],
      correctOptionIndex: 1,
      explanation:
        "A layout defines shared UI that stays across navigations within its scope. A page provides the unique content for a specific URL.",
    },
    {
      id: "nested-layout-behavior",
      question:
        "You add `app/modules/layout.tsx`. What happens to `app/layout.tsx`?",
      options: [
        "It is replaced by the modules layout",
        "Both layouts render, with the modules layout nested inside the root layout",
        "Only the modules layout applies to `/modules/*` routes",
        "The root layout is disabled for `/modules/*` routes",
      ],
      correctOptionIndex: 1,
      explanation:
        "Layouts compose according to the folder hierarchy. A child layout is nested inside its parent, not a replacement.",
    },
    {
      id: "layout-scope",
      question:
        "Where would you place a layout that adds a sidebar to all `/modules/*` routes?",
      options: [
        "`app/layout.tsx`",
        "`app/modules/layout.tsx`",
        "`app/modules/[moduleSlug]/layout.tsx`",
        "`app/sidebar/layout.tsx`",
      ],
      correctOptionIndex: 1,
      explanation:
        "`app/modules/layout.tsx` wraps every route under `/modules`, which is the correct scope for this sidebar.",
    },
  ],
  checklist: [
    {
      id: "distinguish-page-from-layout",
      text: "I can distinguish a page from a layout.",
    },
    {
      id: "place-layout-at-right-scope",
      text: "I know where to place a layout based on which routes should share it.",
    },
    {
      id: "understand-nested-layouts",
      text: "I understand that a child layout is added inside its parent instead of replacing it.",
    },
    {
      id: "avoid-root-layout-catch-all",
      text: "I know how to avoid turning the root layout into a catch-all.",
    },
  ],
  resources: [
    "Next.js docs — Layouts and pages",
    "Next.js docs — Project structure",
  ],
};
