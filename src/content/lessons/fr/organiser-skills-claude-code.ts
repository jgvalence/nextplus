import type { LessonContent } from "../types";

export const organiserSkillsClaudeCode: LessonContent = {
  slug: "organiser-skills-claude-code",
  mentalModel:
    "Un Skill est un fichier Markdown qui s'active avec /nom-du-skill. C'est une instruction structurée que Claude lit avant d'agir. La portée (projet vs utilisateur) détermine qui peut l'utiliser et depuis quel contexte.",
  sections: [
    {
      title: "Qu'est-ce qu'un Skill Claude Code",
      body: [
        "Un Skill est un fichier `.md` qui définit une procédure réutilisable. Quand tu tapes `/add-lesson`, Claude Code lit le fichier correspondant et suit ses instructions — exactement comme si tu avais écrit ces instructions à la main.",
        "Les Skills éliminent la répétition : au lieu de ré-expliquer la procédure à chaque fois, tu la captures une fois et elle est disponible instantanément. Ils standardisent aussi les pratiques d'équipe.",
        "Claude Code charge le Skill et l'exécute dans le contexte actuel. Le Skill a accès aux outils normaux (Read, Edit, Bash, etc.) et peut enchaîner plusieurs actions complexes.",
      ],
    },
    {
      title: "Structure d'un fichier Skill",
      body: [
        "Un Skill est un fichier Markdown dans `.claude/commands/`. Son nom de fichier (sans `.md`) devient la commande slash. Un fichier `add-lesson.md` s'active avec `/add-lesson`.",
        "La structure recommandée : un titre qui décrit l'action, les arguments attendus (avec `$ARGUMENTS` pour capturer ce qui suit la commande), les étapes numérotées, et les rappels importants.",
        "Les arguments passés après la commande sont disponibles via `$ARGUMENTS`. Si tu tapes `/add-lesson app-router`, le skill reçoit `app-router` comme argument.",
      ],
      codeExample: {
        language: "markdown",
        code: `# Ajouter une leçon

Ajoute une nouvelle leçon au module \`$ARGUMENTS\`.

## Étapes

1. **Vérifier le module** dans \`src/content/courses.ts\`
2. **Créer le fichier FR** dans \`src/content/lessons/fr/<slug>.ts\`
3. **Créer le fichier EN** dans \`src/content/lessons/en/<slug>.ts\`
4. **Enregistrer dans les index** (fr/index.ts et en/index.ts)
5. **Déclarer dans courses.ts** pour les deux locales

## Rappels

- Le slug doit être identique partout
- La checklist est obligatoire (minimum 3 items)`,
      },
    },
    {
      title: "Portée projet vs portée utilisateur",
      body: [
        "Les Skills projet vivent dans `.claude/commands/` à la racine du projet. Ils sont commitables dans git et s'appliquent à tous les membres de l'équipe qui travaillent sur ce projet.",
        "Les Skills utilisateur vivent dans `~/.claude/commands/` (dossier home). Ils s'appliquent à tous tes projets, peu importe le repo. Idéaux pour les procédures personnelles réutilisables.",
        "Règle de décision : si le Skill est lié à la structure du projet (migrations Prisma, conventions de code), mets-le dans le projet. Si c'est un workflow personnel (créer un PR, résumer les changements), mets-le dans ton home.",
      ],
    },
    {
      title: "Nommage et organisation",
      body: [
        "Noms en kebab-case, verbe + objet : `add-lesson`, `create-component`, `run-migration`. Évite les noms génériques comme `helper` ou `utils`.",
        "Pour les projets complexes, tu peux sous-catégoriser avec des dossiers : `.claude/commands/db/migrate.md`, `.claude/commands/content/add-lesson.md`. La commande devient alors `/db:migrate` ou `/content:add-lesson`.",
        "Documente les arguments attendus dans le skill lui-même — les futurs utilisateurs (toi dans 6 mois) doivent comprendre comment l'appeler.",
      ],
      codeExample: {
        language: "text",
        code: `.claude/
  commands/
    add-lesson.md          # /add-lesson <moduleSlug>
    add-module.md          # /add-module <slug>
    create-migration.md    # /create-migration <name>
    db/
      reset.md             # /db:reset
      seed.md              # /db:seed`,
      },
    },
  ],
  bestPractices: [
    "Écrire les étapes du Skill comme si tu expliquais à un développeur junior — précis et ordonné.",
    "Inclure les rappels importants (slugs identiques, validations obligatoires) à la fin du fichier.",
    "Committer les Skills projet dans git avec le reste du code — ils font partie de l'architecture.",
    "Tester le Skill après création pour vérifier qu'il produit le bon résultat.",
    "Éviter les Skills trop génériques — un Skill doit faire une chose précise.",
  ],
  commonMistakes: [
    "Mettre le Skill dans le mauvais dossier (projet vs home) — les Skills projet ne fonctionnent pas hors du projet.",
    "Oublier que $ARGUMENTS capture tout ce qui suit la commande, pas seulement le premier mot.",
    "Écrire des étapes vagues — Claude suivra les instructions à la lettre, donc la précision est critique.",
    "Ne pas committer les Skills projet — ils disparaissent quand le dossier est recloné.",
  ],
  exercise: {
    prompt:
      "Crée un Skill `/create-component <name>` qui crée un composant React dans `src/components/<name>.tsx` avec un export par défaut, en ajoutant le bon import de `cn()` et en respectant le design system.",
    correction: [
      "Fichier : `.claude/commands/create-component.md`",
      "Titre : `# Créer un composant`",
      "Étapes : (1) Vérifier que le nom est en PascalCase (2) Créer le fichier dans src/components/ (3) Écrire le template avec import cn, props type, et export default (4) Vérifier que le fichier compile.",
      "Rappels : utiliser les tokens Tailwind sémantiques, importer cn depuis @/lib/utils.",
    ],
  },
  checklist: [
    { id: "skills-1", text: "Je sais créer un fichier Skill dans .claude/commands/." },
    { id: "skills-2", text: "Je comprends la différence entre Skills projet et Skills utilisateur." },
    { id: "skills-3", text: "Je sais utiliser $ARGUMENTS pour capturer les paramètres de la commande." },
    { id: "skills-4", text: "Je connais la convention de nommage kebab-case pour les Skills." },
    { id: "skills-5", text: "Je sais quand mettre un Skill dans le projet vs dans mon home." },
  ],
};
