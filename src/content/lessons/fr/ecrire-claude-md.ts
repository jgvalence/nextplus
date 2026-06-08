import type { LessonContent } from "../types";

export const ecrireClaudeMd: LessonContent = {
  slug: "ecrire-claude-md",
  mentalModel:
    "CLAUDE.md est la mémoire procédurale de ton projet. Il dit à Claude comment se comporter dans ce contexte précis : conventions, contraintes, outils disponibles. Ce que tu mets dedans s'applique à chaque conversation.",
  sections: [
    {
      title: "Pourquoi CLAUDE.md existe",
      body: [
        "Chaque nouvelle conversation Claude Code repart de zéro — Claude ne se souvient pas des conversations précédentes. CLAUDE.md résout ce problème : c'est le fichier que Claude lit systématiquement au démarrage de chaque session.",
        "Sans CLAUDE.md, tu répètes les mêmes instructions à chaque session : 'dans ce projet on utilise Prisma 7', 'les imports sont toujours depuis @/generated/prisma/client', 'ne jamais créer de fichier README sans demander'. Avec CLAUDE.md, ces règles sont permanentes.",
        "Claude Code peut aussi charger des fichiers complémentaires via la directive `@`. Cela permet de décomposer les instructions en plusieurs fichiers thématiques sans surcharger le CLAUDE.md principal.",
      ],
    },
    {
      title: "La directive @import",
      body: [
        "La directive `@` dans CLAUDE.md charge un fichier externe et injecte son contenu dans le contexte. Elle permet de modulariser les instructions longues.",
        "Syntaxe : `@doc/bonnes-pratiques.md` en début de ligne. Le chemin est relatif à la racine du projet. Les fichiers importés sont lus récursivement (un fichier importé peut lui-même importer d'autres fichiers).",
        "Cas d'usage typiques : séparer le design system, les bonnes pratiques de code, les conventions d'architecture, la roadmap. Chaque thème dans son fichier, CLAUDE.md comme point d'entrée.",
      ],
      codeExample: {
        language: "markdown",
        code: `# CLAUDE.md

@doc/bonnes-pratiques.md
@doc/design-system.md

---

## Référence complète

- \`doc/fichierprincipal.md\` — vision projet et catalogue des modules
- \`doc/todo.md\` — roadmap MVP → V1 → V2

> **Règle** : cocher les tâches terminées immédiatement.

---

## Commands

\`\`\`bash
npm run dev        # Dev server sur http://localhost:3000
npx prisma migrate dev --name <name>
\`\`\``,
      },
    },
    {
      title: "Ce qu'il faut mettre dans CLAUDE.md",
      body: [
        "Les contraintes non-négociables : versions de librairies avec leurs particularités (Prisma 7, next-auth v5 beta), imports corrects, patterns obligatoires. Ce sont les règles que Claude enfreindrait sans elles.",
        "Les commandes courantes : les scripts npm, les commandes Prisma, les commandes du projet. Claude les aura sous la main sans avoir à deviner.",
        "L'architecture de données : comment les données circulent dans l'app, où vivent les types, le pattern de singleton. Ce sont les invariants que chaque modification doit respecter.",
        "Les Skills disponibles : `/add-lesson`, `/add-module`, etc. Rappeler à Claude que ces commandes existent évite de réinventer la roue.",
      ],
    },
    {
      title: "Ce qu'il ne faut PAS mettre dans CLAUDE.md",
      body: [
        "Les explications longues de code — Claude peut lire le code directement. CLAUDE.md est pour les contraintes, pas la documentation.",
        "L'historique des décisions passées ('on a changé X parce que Y') — c'est le rôle du git log et des messages de commit.",
        "Les tâches en cours ou la progression — c'est le rôle du todo.md ou des todos Claude Code. CLAUDE.md doit être stable.",
        "Les secrets et credentials — ne jamais mettre de clés API ou mots de passe dans un fichier commitable.",
        "Les règles évidentes — ne pas écrire 'utiliser TypeScript' si tout le projet est déjà en TypeScript. Claude le voit dans les fichiers.",
      ],
    },
  ],
  bestPractices: [
    "Garder CLAUDE.md court — il est lu à chaque session. Un fichier de 200 lignes est mieux qu'un fichier de 2000.",
    "Utiliser @imports pour les sections longues (design system, bonnes pratiques).",
    "Mettre les règles critiques en haut avec une mise en évidence visuelle (> **Règle** :).",
    "Réviser CLAUDE.md quand tu réalises que tu répètes les mêmes corrections à Claude.",
    "Committer CLAUDE.md avec le code — c'est une partie de l'architecture du projet.",
  ],
  commonMistakes: [
    "Mettre trop d'informations — un CLAUDE.md verbeux dilue les règles importantes.",
    "Ne pas utiliser les @imports — mettre tout dans un seul fichier rend la maintenance difficile.",
    "Oublier de mettre à jour CLAUDE.md quand les conventions changent.",
    "Mettre des règles contradictoires — Claude va les appliquer toutes et produire des résultats incohérents.",
  ],
  exercise: {
    prompt:
      "Identifie 3 règles non-négociables de ton projet que Claude enfreindrait sans CLAUDE.md. Pour chaque règle, écris la formulation précise que tu mettrais dans le fichier.",
    correction: [
      "Exemple 1 : 'Toujours importer depuis @/generated/prisma/client, jamais depuis @prisma/client.' — sans cette règle, Claude utilisera l'import standard qui ne fonctionne pas avec Prisma 7.",
      "Exemple 2 : 'Ne jamais créer de fichier README ou de documentation sans demande explicite.' — sans cette règle, Claude génère des fichiers non demandés.",
      "Exemple 3 : 'next-auth v5 beta — API Auth.js v5 : export const { handlers, auth, signIn, signOut } = NextAuth({...}). Pas le style v4.' — sans cette règle, Claude utilise l'ancienne API.",
    ],
  },
  quiz: [
    {
      id: "claude-md-q1",
      question: "Que fait la directive @doc/design-system.md dans CLAUDE.md ?",
      options: [
        "Crée un lien hypertexte vers le fichier",
        "Charge et injecte le contenu du fichier dans le contexte de chaque session",
        "Exécute le fichier comme un script",
        "Crée une copie du fichier dans .claude/",
      ],
      correctOptionIndex: 1,
      explanation:
        "La directive @ charge le contenu du fichier référencé et l'ajoute au contexte de Claude. Le fichier est lu à chaque démarrage de session, exactement comme si son contenu était dans CLAUDE.md directement.",
    },
  ],
  checklist: [
    { id: "claude-md-1", text: "Je comprends pourquoi CLAUDE.md est relu à chaque session." },
    { id: "claude-md-2", text: "Je sais utiliser la directive @ pour importer des fichiers thématiques." },
    { id: "claude-md-3", text: "Je sais distinguer ce qui appartient dans CLAUDE.md vs dans le code ou git." },
    { id: "claude-md-4", text: "Je sais identifier les règles non-négociables de mon projet." },
    { id: "claude-md-5", text: "Je sais garder CLAUDE.md court et maintenable." },
  ],
};
