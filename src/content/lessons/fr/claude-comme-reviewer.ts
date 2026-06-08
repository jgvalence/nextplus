import type { LessonContent } from "../types";

export const claudeCommeReviewer: LessonContent = {
  slug: "claude-comme-reviewer",
  mentalModel:
    "Claude est un excellent reviewer quand tu lui donnes le bon contexte. Un prompt de review efficace spécifie le rôle, le code, les critères de qualité attendus et le format de sortie. Le cycle est : écrire → faire reviewer → corriger.",
  sections: [
    {
      title: "Pourquoi Claude est utile comme reviewer",
      body: [
        "Claude n'a pas d'ego. Il identifie des problèmes que tu ne vois plus à force de regarder le même code, sans diplomatie inutile ni crainte de froisser.",
        "Il peut appliquer simultanément plusieurs critères de review : sécurité, performance, lisibilité, cohérence avec le codebase existant. Un revieweur humain tend à se concentrer sur un aspect à la fois.",
        "Il est disponible à minuit, il ne fatigue pas, et il peut relire le même diff autant de fois que nécessaire avec un angle différent à chaque fois.",
      ],
    },
    {
      title: "Le prompt de review idéal",
      body: [
        "Un bon prompt de review contient : le rôle que tu demandes à Claude d'adopter, le code ou le diff à analyser, le contexte du projet (stack, conventions), les critères de qualité prioritaires, et le format de sortie attendu.",
        "Sois précis sur ce que tu veux. 'Review ce code' donne un feedback générique. 'Cherche les failles de sécurité OWASP Top 10 dans ce Server Action Next.js, particulièrement l'injection et les problèmes d'auth' donne un feedback actionnable.",
        "Donne le contexte du fichier : à quoi sert ce code, qui l'appelle, quelles sont les contraintes. Un reviewer sans contexte se concentrera sur des détails superficiels.",
      ],
      codeExample: {
        language: "markdown",
        code: `Tu es un senior développeur Next.js spécialisé en sécurité.

Voici une Server Action que je viens d'écrire :

\`\`\`typescript
// src/actions/update-lesson.ts
export async function updateLesson(lessonSlug: string, content: string) {
  await prisma.lesson.update({
    where: { slug: lessonSlug },
    data: { content },
  });
}
\`\`\`

Contexte : application Next.js avec authentification GitHub OAuth.
Les leçons appartiennent à un module, les utilisateurs sont authentifiés.

Analyse ce code selon ces critères, par ordre de priorité :
1. Sécurité (auth, autorisation, validation des inputs)
2. Robustesse (gestion des erreurs, types)
3. Cohérence avec les bonnes pratiques Next.js

Format : liste de problèmes trouvés, avec pour chaque problème :
- Gravité (critique / important / mineur)
- Description du problème
- Correction proposée avec code`,
      },
    },
    {
      title: "Workflow complet : code → review → correction",
      body: [
        "Étape 1 — Écrire le code. Ne t'auto-censure pas pendant l'écriture — fais fonctionner la feature. Le review viendra après.",
        "Étape 2 — Review ciblé. Ouvre une nouvelle conversation, pose le prompt de review avec le code. La nouvelle conversation évite que Claude soit influencé par les décisions que vous avez prises ensemble.",
        "Étape 3 — Prioriser les corrections. Tout n'est pas à corriger immédiatement. Les problèmes de sécurité sont critiques. Les suggestions de style sont optionnelles.",
        "Étape 4 — Corriger et valider. Après correction, tu peux demander un deuxième review sur le diff final pour vérifier que les corrections n'ont pas introduit de nouveaux problèmes.",
      ],
    },
    {
      title: "Patterns de prompts selon l'objectif",
      body: [
        "Review sécurité : 'Tu es un expert sécurité OWASP. Identifie toutes les vulnérabilités dans ce code. Classe par gravité. Propose une correction pour chaque point critique.'",
        "Review performance : 'Identifie les requêtes N+1, les calculs inutiles en render, et les opportunités de mémoïsation dans ce composant. Estime l'impact de chaque optimisation.'",
        "Review maintenabilité : 'Ce code sera maintenu par une équipe junior. Identifie ce qui est difficile à comprendre, ce qui manque de nommage clair, et les abstractions manquantes ou excessives.'",
        "Review de cohérence : 'Voici notre CLAUDE.md et notre design system [coller]. Ce composant respecte-t-il nos conventions ? Liste les déviations.'",
      ],
    },
  ],
  bestPractices: [
    "Utiliser une nouvelle conversation pour le review — Claude sera plus objectif sans le contexte de la session d'implémentation.",
    "Spécifier le rôle et les critères dans chaque prompt de review.",
    "Prioriser les corrections selon la gravité — ne pas tout corriger en même temps.",
    "Faire relire le diff final après corrections pour vérifier les régressions.",
    "Utiliser /code-review pour les reviews sur un diff git (skill Claude Code dédié).",
  ],
  commonMistakes: [
    "Demander un review trop générique — 'qu'est-ce que tu penses de ce code' produit du feedback vague.",
    "Faire reviewer dans la même conversation où le code a été écrit — Claude défend ses propres choix.",
    "Appliquer toutes les suggestions sans prioriser — les suggestions de style ne valent pas un refactor complet.",
    "Ne pas donner le contexte du projet — Claude review du code abstrait, pas de ton code.",
  ],
  exercise: {
    prompt:
      "Prends une Server Action que tu as écrite récemment. Écris le prompt de review complet : rôle, code, contexte, critères et format. Puis envoie-le dans une nouvelle conversation Claude Code et analyse le feedback.",
    correction: [
      "Rôle : 'Tu es un senior développeur Next.js spécialisé en sécurité et en bonnes pratiques Auth.js.'",
      "Contexte : mentionner la stack (Next.js, Prisma, Auth.js v5), l'objectif de l'action, qui la déclenche.",
      "Critères ordonnés : (1) vérification d'auth et autorisation (2) validation des inputs (3) gestion des erreurs (4) typage.",
      "Format : problème par problème avec gravité, description et correction proposée.",
    ],
  },
  checklist: [
    { id: "reviewer-1", text: "Je sais construire un prompt de review précis avec rôle, contexte et critères." },
    { id: "reviewer-2", text: "Je comprends pourquoi faire le review dans une nouvelle conversation." },
    { id: "reviewer-3", text: "Je sais prioriser les corrections selon la gravité." },
    { id: "reviewer-4", text: "Je connais les patterns de prompts selon l'objectif (sécurité, perf, maintenabilité)." },
  ],
};
