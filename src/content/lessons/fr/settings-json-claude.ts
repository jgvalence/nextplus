import type { LessonContent } from "../types";

export const settingsJsonClaude: LessonContent = {
  slug: "settings-json-claude",
  mentalModel:
    "settings.json contrôle ce que Claude Code peut faire sans demander la permission. Pré-approuver les commandes sûres réduit la friction et accélère le workflow. La portée (projet vs utilisateur) détermine où la permission s'applique.",
  sections: [
    {
      title: "Pourquoi settings.json existe",
      body: [
        "Par défaut, Claude Code demande confirmation avant d'exécuter des commandes Bash, de modifier certains fichiers ou d'appeler certains outils. C'est une sécurité importante — mais elle peut devenir du bruit si tu te retrouves à approuver les mêmes actions 50 fois par jour.",
        "settings.json permet de pré-approuver (ou d'interdire) des actions spécifiques. Claude les exécute alors sans interruption, dans les limites que tu as définies.",
        "La configuration est différente de CLAUDE.md : CLAUDE.md donne des instructions à Claude (comment se comporter), settings.json donne des permissions au runtime (ce qu'il peut faire automatiquement).",
      ],
    },
    {
      title: "Structure du fichier",
      body: [
        "settings.json est un fichier JSON dans `.claude/settings.json` (portée projet) ou `~/.claude/settings.json` (portée utilisateur global).",
        "Les clés principales : `permissions` (pour les outils), `hooks` (actions automatiques sur des événements), et quelques paramètres généraux (modèle, comportement).",
      ],
      codeExample: {
        language: "json",
        code: `{
  "permissions": {
    "allow": [
      "Bash(npm run lint)",
      "Bash(npm run build)",
      "Bash(npx tsc --noEmit)",
      "Bash(npm run test:*)",
      "Bash(npx prisma generate)",
      "Bash(git status)",
      "Bash(git diff*)",
      "Bash(git log*)"
    ],
    "deny": [
      "Bash(rm -rf *)",
      "Bash(git push --force*)"
    ]
  }
}`,
      },
    },
    {
      title: "Portée projet vs portée utilisateur",
      body: [
        "`.claude/settings.json` s'applique uniquement à ce projet. Committe-le dans git pour que toute l'équipe bénéficie des mêmes permissions. Idéal pour les commandes de build, lint, test — spécifiques au projet.",
        "`~/.claude/settings.json` s'applique à tous tes projets. Pour les permissions que tu veux partout : `git status`, `git log`, `git diff`, lecture de fichiers courants.",
        "Les permissions du projet et de l'utilisateur se cumulent. Une permission refusée (`deny`) dans l'un ou l'autre bloque l'action.",
      ],
    },
    {
      title: "Les hooks — automatiser les actions",
      body: [
        "Les hooks permettent d'exécuter des commandes shell automatiquement en réponse à des événements Claude Code : début de session, arrêt, après chaque modification de fichier.",
        "Cas d'usage typiques : afficher une notification quand Claude s'arrête, lancer le lint après une modification, logger les actions pour audit.",
        "Les hooks sont définis dans settings.json sous la clé `hooks`. Chaque hook spécifie l'événement (`PreToolUse`, `PostToolUse`, `Stop`) et la commande à exécuter.",
      ],
      codeExample: {
        language: "json",
        code: `{
  "hooks": {
    "Stop": [
      {
        "matcher": "",
        "hooks": [
          {
            "type": "command",
            "command": "echo 'Claude Code session terminée' | terminal-notifier -title 'Claude Code'"
          }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "npx tsc --noEmit 2>&1 | head -5"
          }
        ]
      }
    ]
  }
}`,
      },
    },
    {
      title: "Patterns d'utilisation courants",
      body: [
        "Pré-approuver les commandes de développement standard : `npm run dev`, `npm run build`, `npm run lint`, `npx tsc --noEmit`. Ce sont des opérations lentes et sûres — autant les laisser passer.",
        "Pré-approuver les commandes git en lecture : `git status`, `git diff`, `git log`. Claude les utilise constamment pour comprendre l'état du repo.",
        "Ne jamais pré-approuver les commandes destructives : `rm -rf`, `git reset --hard`, `git push --force`. Le prompt de confirmation est une sécurité utile.",
        "Pré-approuver les commandes Prisma sûres : `prisma generate`, `prisma studio`. Bloquer `prisma migrate reset` qui est destructif.",
      ],
    },
  ],
  bestPractices: [
    "Commencer avec peu de permissions, en ajouter progressivement selon le besoin réel.",
    "Committer .claude/settings.json dans le projet pour partager les permissions avec l'équipe.",
    "Ne jamais pré-approuver les commandes destructives — le prompt de confirmation les protège.",
    "Utiliser des wildcards avec précaution : `Bash(npm run test:*)` autorise `npm run test:unit` mais aussi `npm run test:evil`.",
    "Utiliser le skill /fewer-permission-prompts pour identifier automatiquement les bonnes permissions à ajouter.",
  ],
  commonMistakes: [
    "Pré-approuver trop de commandes — réduire les prompts est bien, supprimer toute supervision est risqué.",
    "Utiliser `Bash(*)` qui autorise n'importe quelle commande — ne jamais faire ça.",
    "Oublier de committer le fichier — les permissions disparaissent si le repo est recloné.",
    "Confondre settings.json avec CLAUDE.md — l'un donne des permissions, l'autre des instructions.",
  ],
  checklist: [
    { id: "settings-1", text: "Je sais créer settings.json dans .claude/ pour la portée projet." },
    { id: "settings-2", text: "Je comprends la différence entre allow et deny dans les permissions." },
    { id: "settings-3", text: "Je sais distinguer la portée projet (.claude/) et utilisateur (~/.claude/)." },
    { id: "settings-4", text: "Je sais configurer un hook PostToolUse pour exécuter du code après une modification." },
    { id: "settings-5", text: "Je comprends pourquoi ne pas pré-approuver les commandes destructives." },
  ],
};
