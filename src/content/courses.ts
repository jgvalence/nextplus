import type { Locale } from "@/i18n/locales";

export type CourseLesson = {
  slug: string;
  title: string;
  summary: string;
  position: number;
};

export type CourseModule = {
  slug: string;
  title: string;
  description: string;
  position: number;
  lessons: CourseLesson[];
};

const coursesByLocale: Record<Locale, CourseModule[]> = {
  fr: [
    {
      slug: "tests-nextjs",
      title: "Tester une application Next.js",
      description:
        "Stratégies et outils pour tester les Server Actions, les composants React et les parcours utilisateurs.",
      position: 17,
      lessons: [
        {
          slug: "introduction-tests-nextjs",
          title: "Pourquoi et comment tester dans Next.js",
          summary:
            "Vue d'ensemble des niveaux de tests — unitaire, intégration, E2E — et du bon outil pour chaque situation.",
          position: 1,
        },
        {
          slug: "tester-schemas-zod",
          title: "Tester les schémas Zod",
          summary:
            "Valider les contrats d'entrée des Server Actions avec des tests unitaires rapides et sans mocks.",
          position: 2,
        },
        {
          slug: "tester-server-actions",
          title: "Tester les Server Actions",
          summary:
            "Isoler la logique d'une Server Action avec des mocks Prisma et auth pour tester chaque cas d'usage.",
          position: 3,
        },
        {
          slug: "tester-composants-react",
          title: "Tester les composants React",
          summary:
            "Rendre et interagir avec des Client Components dans un environnement jsdom grâce à React Testing Library.",
          position: 4,
        },
        {
          slug: "tests-e2e-playwright",
          title: "Tests E2E avec Playwright",
          summary:
            "Simuler des parcours utilisateurs complets dans un vrai navigateur et détecter les régressions d'interface.",
          position: 5,
        },
      ],
    },
    {
      slug: "app-router",
      title: "App Router",
      description: "Comprendre la structure moderne d'une application Next.js.",
      position: 1,
      lessons: [
        {
          slug: "app-router-introduction",
          title: "Pourquoi l'App Router existe",
          summary: "Le problème que l'App Router résout et ce qu'il change.",
          position: 1,
        },
        {
          slug: "layouts-et-pages",
          title: "Layouts et pages",
          summary:
            "Comprendre comment les routes deviennent visibles dans l'application.",
          position: 2,
        },
        {
          slug: "route-handlers",
          title: "Route Handlers",
          summary:
            "Créer des endpoints HTTP avec route.ts : GET, POST, DELETE, params dynamiques, webhooks et quand choisir un Route Handler plutôt qu'une Server Action.",
          position: 3,
        },
      ],
    },
    {
      slug: "server-client-components",
      title: "Server Components et Client Components",
      description: "Comprendre où tourne le code dans une application Next.js.",
      position: 2,
      lessons: [
        {
          slug: "server-components-par-defaut",
          title: "Les Server Components par défaut",
          summary: "Pourquoi Next.js rend le serveur comme point de départ.",
          position: 1,
        },
        {
          slug: "frontiere-client",
          title: "Isoler la partie interactive",
          summary: 'Comment placer "use client" au plus près du besoin sans contaminer le reste de la page.',
          position: 2,
        },
      ],
    },
    {
      slug: "server-actions",
      title: "use client, use server et Server Actions",
      description: "Relier les directives Next.js aux mutations serveur.",
      position: 3,
      lessons: [
        {
          slug: "directives-nextjs",
          title: "Les directives Next.js",
          summary: 'Ce que signifient vraiment "use client" et "use server".',
          position: 1,
        },
        {
          slug: "premiere-server-action",
          title: "Première Server Action",
          summary: "Créer une mutation simple, validée et sécurisée.",
          position: 2,
        },
      ],
    },
    {
      slug: "hooks-react",
      title: "Hooks React",
      description:
        "Maîtriser les hooks fondamentaux de React : état, effets, mémoïsation, refs et hooks personnalisés.",
      position: 4,
      lessons: [
        {
          slug: "usestate-fondamentaux",
          title: "useState — les fondamentaux",
          summary:
            "Comprendre comment React mémorise l'état local, déclenche les re-renders et éviter les pièges courants.",
          position: 1,
        },
        {
          slug: "useeffect-dependances",
          title: "useEffect — effets et dépendances",
          summary:
            "Synchroniser un composant avec l'extérieur : tableau de dépendances, cleanup et pièges à éviter.",
          position: 2,
        },
        {
          slug: "usememo-usecallback",
          title: "useMemo et useCallback — mémoïsation",
          summary:
            "Mémoïser les calculs coûteux et stabiliser les références de fonctions pour éviter les re-renders en cascade.",
          position: 3,
        },
        {
          slug: "useref-dom",
          title: "useRef — DOM et valeurs persistantes",
          summary:
            "Accéder à un élément DOM et stocker des valeurs entre les rendus sans déclencher de re-render.",
          position: 4,
        },
        {
          slug: "hooks-personnalises",
          title: "Hooks personnalisés",
          summary:
            "Extraire et réutiliser de la logique d'état dans des hooks sur-mesure, avec des exemples concrets.",
          position: 5,
        },
      ],
    },
    {
      slug: "server-actions-avancees",
      title: "Server Actions — Approfondissement",
      description:
        "Aller plus loin avec les Server Actions : validation avancée, gestion des erreurs, revalidation et sécurité.",
      position: 5,
      lessons: [
        {
          slug: "revalidation-cache",
          title: "Revalidation et cache",
          summary:
            "Invalider le cache Next.js après une mutation avec `revalidatePath` et `revalidateTag`.",
          position: 1,
        },
        {
          slug: "gestion-erreurs-server-actions",
          title: "Gestion des erreurs et retours structurés",
          summary:
            "Retourner des objets d'erreur structurés depuis une Server Action et les afficher dans le formulaire avec useActionState.",
          position: 2,
        },
        {
          slug: "securite-server-actions",
          title: "Sécurité des Server Actions",
          summary:
            "Vérifier la session, l'ownership et protéger contre les abus avec le rate limiting — ordre canonique de défense.",
          position: 3,
        },
      ],
    },
    {
      slug: "prisma",
      title: "Prisma",
      description:
        "Modéliser sa base de données, écrire des requêtes typées et gérer les migrations dans une application Next.js.",
      position: 6,
      lessons: [
        {
          slug: "schema-et-modeles",
          title: "Schéma et modèles",
          summary:
            "Comprendre la structure d'un fichier schema.prisma : modèles, types scalaires, relations et attributs.",
          position: 1,
        },
        {
          slug: "requetes-prisma",
          title: "Requêtes Prisma",
          summary:
            "Écrire des requêtes CRUD typées avec `findMany`, `create`, `update`, `upsert`, `include` et `select`.",
          position: 2,
        },
        {
          slug: "migrations-prisma",
          title: "Migrations Prisma",
          summary:
            "Créer, appliquer et gérer les migrations de schéma : cycle de vie, migrations destructives et déploiement en production.",
          position: 3,
        },
      ],
    },
    {
      slug: "zod",
      title: "Zod",
      description:
        "Valider les données avec des schémas TypeScript-first : types de base, parsing, transformations et messages d'erreur.",
      position: 7,
      lessons: [
        {
          slug: "introduction-zod",
          title: "Introduction à Zod",
          summary:
            "Comprendre ce qu'est un schéma Zod, comment parser et valider des données, et inférer les types TypeScript automatiquement.",
          position: 1,
        },
        {
          slug: "zod-transformations",
          title: "Transformations, coercions et refinements",
          summary:
            "Convertir des valeurs après validation avec `.transform()`, coercer les champs de formulaire et ajouter des règles custom avec `.refine()` et `.superRefine()`.",
          position: 2,
        },
        {
          slug: "zod-avance",
          title: "Zod avancé — composition et inférence",
          summary:
            "`z.infer` vs `z.input`, dériver des schémas avec `.partial()`, `.omit()`, `.extend()`, unions discriminées et schémas récursifs.",
          position: 3,
        },
      ],
    },
    {
      slug: "react-hook-form",
      title: "React Hook Form",
      description:
        "Créer des formulaires performants avec React Hook Form : enregistrement des champs, validation avec Zod, gestion des erreurs et soumission vers une Server Action.",
      position: 8,
      lessons: [
        {
          slug: "introduction-rhf",
          title: "React Hook Form — les fondamentaux",
          summary:
            "Comprendre pourquoi RHF évite les re-renders pendant la frappe, et maîtriser useForm, register, handleSubmit et formState.",
          position: 1,
        },
        {
          slug: "validation-zod-rhf",
          title: "Validation avec Zod et zodResolver",
          summary:
            "Brancher un schéma Zod sur RHF avec zodResolver, afficher les erreurs par champ et partager le schéma entre client et serveur.",
          position: 2,
        },
        {
          slug: "rhf-server-action",
          title: "Soumettre vers une Server Action",
          summary:
            "Connecter React Hook Form à une Server Action via useActionState, gérer les erreurs serveur dans le formulaire et réinitialiser après succès.",
          position: 3,
        },
      ],
    },
    {
      slug: "state-management",
      title: "State management",
      description:
        "Choisir le bon outil selon la nature de l'état : useState, Zustand, TanStack Query ou URL — et comprendre pourquoi la confusion entre ces outils cause la majorité des bugs de state.",
      position: 9,
      lessons: [
        {
          slug: "quel-outil-de-state",
          title: "Quel outil de state choisir",
          summary:
            "Cadre de décision pour choisir entre useState, Zustand, TanStack Query et URL state selon la nature et la portée de l'état.",
          position: 1,
        },
        {
          slug: "zustand-pratique",
          title: "Zustand en pratique",
          summary:
            "Créer un store, utiliser des sélecteurs précis, gérer des actions asynchrones et persister l'état avec le middleware persist.",
          position: 2,
        },
        {
          slug: "tanstack-query-pratique",
          title: "TanStack Query en pratique",
          summary:
            "useQuery pour les lectures, useMutation pour les mutations, invalidation du cache et mise à jour optimiste.",
          position: 3,
        },
      ],
    },
    {
      slug: "auth",
      title: "Authentification",
      description:
        "Mettre en place l'authentification dans Next.js avec Auth.js v5 : configuration, providers OAuth, accès à la session et protection des routes et Server Actions.",
      position: 10,
      lessons: [
        {
          slug: "authentification-nextauth",
          title: "Auth.js v5 dans Next.js",
          summary:
            "Configurer Auth.js v5, accéder à la session depuis n'importe quel contexte serveur et protéger les pages et Server Actions.",
          position: 1,
        },
        {
          slug: "middleware-nextjs",
          title: "Middleware et protection des routes",
          summary:
            "Configurer le middleware Next.js pour protéger les routes, détecter la locale et gérer les redirections avec callbackUrl.",
          position: 2,
        },
        {
          slug: "autorisation-roles",
          title: "Autorisation — rôles et ownership",
          summary:
            "Ajouter des rôles au modèle User, les propager dans le JWT, protéger les routes admin dans le middleware et vérifier rôle et ownership dans les Server Actions.",
          position: 3,
        },
      ],
    },
    {
      slug: "architecture",
      title: "Architecture et bonnes pratiques",
      description:
        "Structurer une application Next.js en couches claires, appliquer le patron Server Component par défaut et organiser les Server Actions, composants et utilitaires.",
      position: 11,
      lessons: [
        {
          slug: "architecture-bonnes-pratiques",
          title: "Architecture d'une app Next.js",
          summary:
            "Responsabilités de chaque couche (app, components, actions, lib, store), règle Server Component par défaut et patron des Server Actions.",
          position: 1,
        },
      ],
    },
    {
      slug: "internationalisation",
      title: "Internationalisation",
      description:
        "Ajouter le support multilingue à une app Next.js : routes localisées avec [lang], dictionnaires serveur, séparation du contenu pédagogique et language switcher.",
      position: 12,
      lessons: [
        {
          slug: "internationalisation-nextjs",
          title: "i18n dans Next.js",
          summary:
            "Structure des routes localisées, chargement des dictionnaires côté serveur, séparation traductions/contenu et language switcher.",
          position: 1,
        },
      ],
    },
    {
      slug: "debug",
      title: "Debug et erreurs fréquentes",
      description:
        "Identifier et résoudre les erreurs les plus courantes dans une application Next.js : hydration mismatch, cache stale, Server Action rejetée, import côté client.",
      position: 13,
      lessons: [
        {
          slug: "erreurs-frequentes-nextjs",
          title: "Erreurs fréquentes dans Next.js",
          summary:
            "Comprendre et corriger hydration mismatch, cache stale, appel Prisma depuis le client, et les pièges des directives \"use client\" / \"use server\".",
          position: 1,
        },
        {
          slug: "outils-debug-nextjs",
          title: "Outils de debug",
          summary:
            "React DevTools, Network tab, Prisma query logs et mode inspect — chaque outil pour son domaine.",
          position: 2,
        },
      ],
    },
    {
      slug: "nextjs-ia",
      title: "Next.js avec l'IA",
      description:
        "Intégrer l'IA dans une application Next.js : appeler l'API Claude, streamer les réponses avec le AI SDK de Vercel et concevoir des interfaces de chat.",
      position: 14,
      lessons: [
        {
          slug: "integrer-ia-nextjs",
          title: "Intégrer l'IA dans Next.js",
          summary:
            "Appeler l'API Claude depuis une Route Handler, streamer les réponses avec useChat et afficher les tokens en temps réel.",
          position: 1,
        },
      ],
    },
    {
      slug: "accessibilite",
      title: "Accessibilité & RGAA",
      description:
        "Rendre une application Next.js accessible : html lang, route announcer, aria patterns des composants shadcn et tests d'accessibilité avec jest-axe et Playwright.",
      position: 15,
      lessons: [
        {
          slug: "accessibilite-nextjs",
          title: "Accessibilité dans Next.js",
          summary:
            "html lang dynamique, route announcer, aria patterns shadcn, contraste, et tests automatisés avec jest-axe et Playwright.",
          position: 1,
        },
      ],
    },
    {
      slug: "seo-metadata",
      title: "SEO & Metadata API",
      description:
        "Optimiser le référencement d'une app Next.js avec la Metadata API : metadata statique et dynamique, Open Graph, robots.txt, sitemap et JSON-LD.",
      position: 16,
      lessons: [
        {
          slug: "seo-metadata-nextjs",
          title: "SEO et Metadata API",
          summary:
            "Définir des métadonnées statiques et dynamiques avec `generateMetadata`, configurer Open Graph, générer robots.txt, sitemap.xml et données structurées JSON-LD.",
          position: 1,
        },
      ],
    },
    {
      slug: "claude-code-ia",
      title: "Claude Code & IA",
      description:
        "Maîtriser les outils Claude Code, concevoir des systèmes IA robustes et développer des workflows de développement augmentés par l'IA.",
      position: 18,
      lessons: [
        {
          slug: "architecture-ia",
          title: "Architecture des systèmes IA",
          summary:
            "Comprendre les quatre composants fondamentaux d'un système IA : LLM, outils, contexte et mémoire à long terme.",
          position: 1,
        },
        {
          slug: "organiser-skills-claude-code",
          title: "Organiser ses Skills Claude Code",
          summary:
            "Créer et structurer des fichiers Skill réutilisables, choisir la bonne portée (projet vs utilisateur) et nommer ses commandes slash.",
          position: 2,
        },
        {
          slug: "ecrire-claude-md",
          title: "Écrire un bon CLAUDE.md",
          summary:
            "Structurer la mémoire procédurale du projet : directive @import, règles non-négociables et ce qui ne doit pas y figurer.",
          position: 3,
        },
        {
          slug: "patterns-mcp",
          title: "Patterns MCP",
          summary:
            "Choisir entre serveur MCP, Server Action et tool use direct selon le déclencheur et la réutilisabilité attendue.",
          position: 4,
        },
        {
          slug: "claude-comme-reviewer",
          title: "Claude comme reviewer",
          summary:
            "Construire des prompts de review efficaces, structurer le cycle code → review → correction et choisir l'angle selon l'objectif.",
          position: 5,
        },
        {
          slug: "settings-json-claude",
          title: ".claude/settings.json",
          summary:
            "Pré-approuver les commandes sûres, configurer les hooks PostToolUse et gérer la portée projet vs utilisateur.",
          position: 6,
        },
        {
          slug: "gerer-contexte-conversations",
          title: "Gérer le contexte et les conversations",
          summary:
            "Appliquer la règle 'une tâche = une conversation', maintenir CLAUDE.md et todo.md pour la persistance entre sessions.",
          position: 7,
        },
        {
          slug: "choisir-son-modele",
          title: "Choisir son modèle",
          summary:
            "Comprendre la famille Claude (Haiku/Sonnet/Opus), leurs différences de coût et de capacité, et comment router les requêtes selon le cas d'usage.",
          position: 8,
        },
        {
          slug: "structurer-system-prompt",
          title: "Structurer un system prompt",
          summary:
            "Utiliser les balises XML pour séparer contexte, instructions et exemples, et éviter les formulations contre-productives sur Claude 4.x.",
          position: 9,
        },
        {
          slug: "concevoir-agent-simple",
          title: "Concevoir un agent simple",
          summary:
            "Implémenter la boucle agent (appel → outil → résultat → recommencer) et comprendre comment le tableau de messages constitue la mémoire.",
          position: 10,
        },
        {
          slug: "prompt-caching",
          title: "Prompt caching",
          summary:
            "Réduire les coûts de 90% sur les portions répétées grâce à cache_control, et calculer le ROI pour son cas d'usage.",
          position: 11,
        },
        {
          slug: "tool-use-function-calling",
          title: "Tool use / function calling",
          summary:
            "Définir des outils avec leur JSON Schema, gérer le parallel tool use, et comprendre la différence entre tool use direct et MCP.",
          position: 12,
        },
        {
          slug: "subagents-delegation",
          title: "Subagents et délégation",
          summary:
            "Déléguer des sous-tâches indépendantes à des subagents, les paralléliser avec Promise.all, et optimiser le coût en tokens.",
          position: 13,
        },
        {
          slug: "few-shot-hallucinations",
          title: "Few-shot et réduire les hallucinations",
          summary:
            "Calibrer le format de sortie avec des exemples few-shot et ancrer le modèle dans des faits fournis pour minimiser les hallucinations.",
          position: 14,
        },
      ],
    },
  ],
  en: [
    {
      slug: "tests-nextjs",
      title: "Testing a Next.js application",
      description:
        "Strategies and tools for testing Server Actions, React components, and user journeys.",
      position: 17,
      lessons: [
        {
          slug: "introduction-tests-nextjs",
          title: "Why and how to test in Next.js",
          summary:
            "Overview of testing levels — unit, integration, E2E — and the right tool for each situation.",
          position: 1,
        },
        {
          slug: "tester-schemas-zod",
          title: "Testing Zod schemas",
          summary:
            "Validate Server Action input contracts with fast, mock-free unit tests.",
          position: 2,
        },
        {
          slug: "tester-server-actions",
          title: "Testing Server Actions",
          summary:
            "Isolate a Server Action's logic with Prisma and auth mocks to cover every use case.",
          position: 3,
        },
        {
          slug: "tester-composants-react",
          title: "Testing React components",
          summary:
            "Render and interact with Client Components in a jsdom environment using React Testing Library.",
          position: 4,
        },
        {
          slug: "tests-e2e-playwright",
          title: "E2E tests with Playwright",
          summary:
            "Simulate full user journeys in a real browser and catch UI regressions.",
          position: 5,
        },
      ],
    },
    {
      slug: "app-router",
      title: "App Router",
      description: "Understand the modern structure of a Next.js application.",
      position: 1,
      lessons: [
        {
          slug: "app-router-introduction",
          title: "Why the App Router exists",
          summary: "The problem the App Router solves and what it changes.",
          position: 1,
        },
        {
          slug: "layouts-et-pages",
          title: "Layouts and pages",
          summary: "Understand how routes become visible in the application.",
          position: 2,
        },
        {
          slug: "route-handlers",
          title: "Route Handlers",
          summary:
            "Create HTTP endpoints with route.ts: GET, POST, DELETE, dynamic params, webhooks, and when to choose a Route Handler over a Server Action.",
          position: 3,
        },
      ],
    },
    {
      slug: "server-client-components",
      title: "Server Components and Client Components",
      description: "Understand where code runs in a Next.js application.",
      position: 2,
      lessons: [
        {
          slug: "server-components-par-defaut",
          title: "Server Components by default",
          summary: "Why Next.js starts from the server.",
          position: 1,
        },
        {
          slug: "frontiere-client",
          title: "Isolating the interactive part",
          summary:
            'How to place "use client" as close as possible to the need without affecting the rest of the page.',
          position: 2,
        },
      ],
    },
    {
      slug: "server-actions",
      title: "use client, use server, and Server Actions",
      description: "Connect Next.js directives with server-side mutations.",
      position: 3,
      lessons: [
        {
          slug: "directives-nextjs",
          title: "Next.js directives",
          summary: 'What "use client" and "use server" really mean.',
          position: 1,
        },
        {
          slug: "premiere-server-action",
          title: "First Server Action",
          summary: "Create a simple, validated, and secure mutation.",
          position: 2,
        },
      ],
    },
    {
      slug: "hooks-react",
      title: "React Hooks",
      description:
        "Master React's fundamental hooks: state, effects, memoization, refs, and custom hooks.",
      position: 4,
      lessons: [
        {
          slug: "usestate-fondamentaux",
          title: "useState — the fundamentals",
          summary:
            "Understand how React memorizes local state, triggers re-renders, and avoid common pitfalls.",
          position: 1,
        },
        {
          slug: "useeffect-dependances",
          title: "useEffect — effects and dependencies",
          summary:
            "Synchronize a component with the outside world: dependency array, cleanup, and pitfalls to avoid.",
          position: 2,
        },
        {
          slug: "usememo-usecallback",
          title: "useMemo and useCallback — memoization",
          summary:
            "Memoize expensive computations and stabilize function references to avoid cascade re-renders.",
          position: 3,
        },
        {
          slug: "useref-dom",
          title: "useRef — DOM and persistent values",
          summary:
            "Access a DOM element and store values between renders without triggering a re-render.",
          position: 4,
        },
        {
          slug: "hooks-personnalises",
          title: "Custom hooks",
          summary:
            "Extract and reuse state logic in custom hooks, with concrete examples.",
          position: 5,
        },
      ],
    },
    {
      slug: "server-actions-avancees",
      title: "Server Actions — Deep Dive",
      description:
        "Going further with Server Actions: advanced validation, error handling, revalidation, and security.",
      position: 5,
      lessons: [
        {
          slug: "revalidation-cache",
          title: "Revalidation and caching",
          summary:
            "Invalidate the Next.js cache after a mutation with `revalidatePath` and `revalidateTag`.",
          position: 1,
        },
        {
          slug: "gestion-erreurs-server-actions",
          title: "Error handling and structured returns",
          summary:
            "Return structured error objects from a Server Action and display them in the form with useActionState.",
          position: 2,
        },
        {
          slug: "securite-server-actions",
          title: "Server Action security",
          summary:
            "Verify session, ownership, and protect against abuse with rate limiting — canonical defense order.",
          position: 3,
        },
      ],
    },
    {
      slug: "prisma",
      title: "Prisma",
      description:
        "Model your database, write type-safe queries, and manage migrations in a Next.js application.",
      position: 6,
      lessons: [
        {
          slug: "schema-et-modeles",
          title: "Schema and models",
          summary:
            "Understand the structure of a schema.prisma file: models, scalar types, relations, and attributes.",
          position: 1,
        },
        {
          slug: "requetes-prisma",
          title: "Prisma queries",
          summary:
            "Write type-safe CRUD queries with `findMany`, `create`, `update`, `upsert`, `include`, and `select`.",
          position: 2,
        },
        {
          slug: "migrations-prisma",
          title: "Prisma migrations",
          summary:
            "Create, apply, and manage schema migrations: lifecycle, destructive migrations, and production deployment.",
          position: 3,
        },
      ],
    },
    {
      slug: "zod",
      title: "Zod",
      description:
        "Validate data with TypeScript-first schemas: base types, parsing, transformations, and error messages.",
      position: 7,
      lessons: [
        {
          slug: "introduction-zod",
          title: "Introduction to Zod",
          summary:
            "Understand what a Zod schema is, how to parse and validate data, and automatically infer TypeScript types.",
          position: 1,
        },
        {
          slug: "zod-transformations",
          title: "Transformations, coercions and refinements",
          summary:
            "Convert values after validation with `.transform()`, coerce form fields, and add custom rules with `.refine()` and `.superRefine()`.",
          position: 2,
        },
        {
          slug: "zod-avance",
          title: "Advanced Zod — composition and inference",
          summary:
            "`z.infer` vs `z.input`, deriving schemas with `.partial()`, `.omit()`, `.extend()`, discriminated unions, and recursive schemas.",
          position: 3,
        },
      ],
    },
    {
      slug: "react-hook-form",
      title: "React Hook Form",
      description:
        "Build performant forms with React Hook Form: field registration, Zod validation, error handling, and submission to a Server Action.",
      position: 8,
      lessons: [
        {
          slug: "introduction-rhf",
          title: "React Hook Form — the fundamentals",
          summary:
            "Understand why RHF avoids re-renders while typing, and master useForm, register, handleSubmit, and formState.",
          position: 1,
        },
        {
          slug: "validation-zod-rhf",
          title: "Validation with Zod and zodResolver",
          summary:
            "Connect a Zod schema to RHF with zodResolver, display per-field errors, and share the schema between client and server.",
          position: 2,
        },
        {
          slug: "rhf-server-action",
          title: "Submitting to a Server Action",
          summary:
            "Connect React Hook Form to a Server Action via useActionState, handle server errors in the form, and reset on success.",
          position: 3,
        },
      ],
    },
    {
      slug: "state-management",
      title: "State management",
      description:
        "Choose the right tool based on the nature of the state: useState, Zustand, TanStack Query, or URL — and understand why confusing these tools causes most state bugs.",
      position: 9,
      lessons: [
        {
          slug: "quel-outil-de-state",
          title: "Which state tool to choose",
          summary:
            "A decision framework for choosing between useState, Zustand, TanStack Query, and URL state based on the nature and scope of the state.",
          position: 1,
        },
        {
          slug: "zustand-pratique",
          title: "Zustand in practice",
          summary:
            "Create a store, use precise selectors, handle async actions, and persist state with the persist middleware.",
          position: 2,
        },
        {
          slug: "tanstack-query-pratique",
          title: "TanStack Query in practice",
          summary:
            "useQuery for reads, useMutation for mutations, cache invalidation, and optimistic updates.",
          position: 3,
        },
      ],
    },
    {
      slug: "auth",
      title: "Authentication",
      description:
        "Set up authentication in Next.js with Auth.js v5: configuration, OAuth providers, session access, and protecting routes and Server Actions.",
      position: 10,
      lessons: [
        {
          slug: "authentification-nextauth",
          title: "Auth.js v5 in Next.js",
          summary:
            "Configure Auth.js v5, access the session from any server context, and protect pages and Server Actions.",
          position: 1,
        },
        {
          slug: "middleware-nextjs",
          title: "Middleware and route protection",
          summary:
            "Configure Next.js middleware to protect routes, detect locale, and handle redirects with callbackUrl.",
          position: 2,
        },
        {
          slug: "autorisation-roles",
          title: "Authorization — roles and ownership",
          summary:
            "Add roles to the User model, propagate them in the JWT, protect admin routes in middleware, and verify role and ownership in Server Actions.",
          position: 3,
        },
      ],
    },
    {
      slug: "architecture",
      title: "Architecture and best practices",
      description:
        "Structure a Next.js application into clear layers, apply the Server Component-first pattern, and organize Server Actions, components, and utilities.",
      position: 11,
      lessons: [
        {
          slug: "architecture-bonnes-pratiques",
          title: "Next.js app architecture",
          summary:
            "Responsibilities of each layer (app, components, actions, lib, store), Server Component-first rule, and the Server Action pattern.",
          position: 1,
        },
      ],
    },
    {
      slug: "internationalisation",
      title: "Internationalisation",
      description:
        "Add multilingual support to a Next.js app: localized routes with [lang], server dictionaries, educational content separation, and a language switcher.",
      position: 12,
      lessons: [
        {
          slug: "internationalisation-nextjs",
          title: "i18n in Next.js",
          summary:
            "Localized route structure, server-side dictionary loading, translation/content separation, and language switcher.",
          position: 1,
        },
      ],
    },
    {
      slug: "debug",
      title: "Debug and common errors",
      description:
        "Identify and fix the most common errors in a Next.js application: hydration mismatch, stale cache, rejected Server Action, client-side import.",
      position: 13,
      lessons: [
        {
          slug: "erreurs-frequentes-nextjs",
          title: "Common Next.js errors",
          summary:
            "Understand and fix hydration mismatch, stale cache, Prisma called from the client, and the pitfalls of \"use client\" / \"use server\" directives.",
          position: 1,
        },
        {
          slug: "outils-debug-nextjs",
          title: "Debugging tools",
          summary:
            "React DevTools, Network tab, Prisma query logs, and inspect mode — the right tool for each layer.",
          position: 2,
        },
      ],
    },
    {
      slug: "nextjs-ia",
      title: "Next.js with AI",
      description:
        "Integrate AI into a Next.js application: call the Claude API, stream responses with the Vercel AI SDK, and design chat interfaces.",
      position: 14,
      lessons: [
        {
          slug: "integrer-ia-nextjs",
          title: "Integrating AI into Next.js",
          summary:
            "Call the Claude API from a Route Handler, stream responses with useChat, and display tokens in real time.",
          position: 1,
        },
      ],
    },
    {
      slug: "accessibilite",
      title: "Accessibility & RGAA",
      description:
        "Make a Next.js application accessible: html lang, route announcer, shadcn aria patterns, and accessibility testing with jest-axe and Playwright.",
      position: 15,
      lessons: [
        {
          slug: "accessibilite-nextjs",
          title: "Accessibility in Next.js",
          summary:
            "Dynamic html lang, route announcer, shadcn aria patterns, contrast, and automated testing with jest-axe and Playwright.",
          position: 1,
        },
      ],
    },
    {
      slug: "seo-metadata",
      title: "SEO & Metadata API",
      description:
        "Optimize a Next.js app's SEO with the Metadata API: static and dynamic metadata, Open Graph, robots.txt, sitemap, and JSON-LD.",
      position: 16,
      lessons: [
        {
          slug: "seo-metadata-nextjs",
          title: "SEO and Metadata API",
          summary:
            "Define static and dynamic metadata with `generateMetadata`, configure Open Graph, generate robots.txt, sitemap.xml, and JSON-LD structured data.",
          position: 1,
        },
      ],
    },
    {
      slug: "claude-code-ia",
      title: "Claude Code & AI",
      description:
        "Master Claude Code tools, design robust AI systems and develop AI-augmented development workflows.",
      position: 18,
      lessons: [
        {
          slug: "architecture-ia",
          title: "AI system architecture",
          summary:
            "Understand the four fundamental components of an AI system: LLM, tools, context and long-term memory.",
          position: 1,
        },
        {
          slug: "organiser-skills-claude-code",
          title: "Organizing Claude Code Skills",
          summary:
            "Create and structure reusable Skill files, choose the right scope (project vs user) and name your slash commands.",
          position: 2,
        },
        {
          slug: "ecrire-claude-md",
          title: "Writing a good CLAUDE.md",
          summary:
            "Structure the project's procedural memory: @import directive, non-negotiable rules and what should not be in it.",
          position: 3,
        },
        {
          slug: "patterns-mcp",
          title: "MCP patterns",
          summary:
            "Choose between MCP server, Server Action and direct tool use based on the trigger and expected reusability.",
          position: 4,
        },
        {
          slug: "claude-comme-reviewer",
          title: "Claude as a reviewer",
          summary:
            "Build effective review prompts, structure the code → review → fix cycle and choose the angle by objective.",
          position: 5,
        },
        {
          slug: "settings-json-claude",
          title: ".claude/settings.json",
          summary:
            "Pre-approve safe commands, configure PostToolUse hooks and manage project vs user scope.",
          position: 6,
        },
        {
          slug: "gerer-contexte-conversations",
          title: "Managing context and conversations",
          summary:
            "Apply the 'one task = one conversation' rule, maintain CLAUDE.md and todo.md for persistence between sessions.",
          position: 7,
        },
        {
          slug: "choisir-son-modele",
          title: "Choosing your model",
          summary:
            "Understand the Claude family (Haiku/Sonnet/Opus), their cost and capability differences, and how to route requests by use case.",
          position: 8,
        },
        {
          slug: "structurer-system-prompt",
          title: "Structuring a system prompt",
          summary:
            "Use XML tags to separate context, instructions and examples, and avoid counterproductive phrasings on Claude 4.x.",
          position: 9,
        },
        {
          slug: "concevoir-agent-simple",
          title: "Designing a simple agent",
          summary:
            "Implement the agent loop (call → tool → result → repeat) and understand how the messages array constitutes memory.",
          position: 10,
        },
        {
          slug: "prompt-caching",
          title: "Prompt caching",
          summary:
            "Reduce costs by 90% on repeated portions with cache_control, and calculate the ROI for your use case.",
          position: 11,
        },
        {
          slug: "tool-use-function-calling",
          title: "Tool use / function calling",
          summary:
            "Define tools with their JSON Schema, handle parallel tool use, and understand the difference between direct tool use and MCP.",
          position: 12,
        },
        {
          slug: "subagents-delegation",
          title: "Subagents and delegation",
          summary:
            "Delegate independent sub-tasks to subagents, parallelize them with Promise.all, and optimize token cost.",
          position: 13,
        },
        {
          slug: "few-shot-hallucinations",
          title: "Few-shot and reducing hallucinations",
          summary:
            "Calibrate output format with few-shot examples and anchor the model in provided facts to minimize hallucinations.",
          position: 14,
        },
      ],
    },
  ],
};

export function getCourseModules(locale: Locale) {
  return coursesByLocale[locale];
}
