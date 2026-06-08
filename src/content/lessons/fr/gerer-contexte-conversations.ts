import type { LessonContent } from "../types";

export const gererContexteConversations: LessonContent = {
  slug: "gerer-contexte-conversations",
  mentalModel:
    "Une conversation Claude = une instance de mémoire. Plus elle est longue, plus elle est lente et moins précise. La règle d'or : une tâche = une conversation. CLAUDE.md est la mémoire qui persiste entre les sessions.",
  sections: [
    {
      title: "Le coût d'une conversation longue",
      body: [
        "Chaque message dans une conversation ajoute des tokens au contexte. Plus le contexte grossit, plus Claude met du temps à répondre et plus le risque d'erreur augmente — les LLMs performent moins bien quand la fenêtre de contexte est très remplie.",
        "Une conversation longue accumule aussi du 'bruit' : les tentatives ratées, les corrections, les explorations abandonnées. Ce bruit pollue le contexte et peut faire dévier Claude des instructions actuelles.",
        "Concrètement : une session de 3 heures sur un gros refactor produit une conversation si longue que Claude commence à oublier les décisions du début ou à ignorer les contraintes définies dans CLAUDE.md.",
      ],
    },
    {
      title: "Quand démarrer une nouvelle conversation",
      body: [
        "Dès que la tâche change de nature. Si tu passes de 'implémenter une feature' à 'faire un code review' ou 'corriger un bug', c'est une nouvelle conversation.",
        "Quand Claude semble confus ou commence à produire des réponses incohérentes — c'est souvent le signal que le contexte est saturé.",
        "Après un gros bloc de travail terminé. Une feature complète, un refactor fini, une série de bugs corrigés : c'est un bon moment pour démarrer frais.",
        "Quand tu travailles sur un sujet complètement différent. Passer de l'UI à l'API, du frontend au backend — contextes séparés, conversations séparées.",
      ],
    },
    {
      title: "La règle 'une tâche = une conversation'",
      body: [
        "Chaque conversation devrait avoir un objectif clair et unique : implémenter cette feature, corriger ce bug, écrire ces tests, faire ce review. Une conversation ciblée produit de meilleurs résultats qu'une session marathon.",
        "Cette règle a une exception : les tâches qui s'enchaînent naturellement et où le contexte partagé est un avantage. Implémenter une migration puis le service correspondant peut tenir dans une conversation.",
        "Au démarrage de chaque conversation, Claude relit CLAUDE.md et les fichiers référencés. Ce sont tes instructions permanentes — elles ne dépendent pas de la continuité de session.",
      ],
    },
    {
      title: "Compresser le contexte intelligemment",
      body: [
        "Pour les tâches longues, summarize régulièrement. Demande à Claude : 'Résume les décisions architecturales prises jusqu'ici'. Ce résumé peut être collé au début d'une nouvelle conversation.",
        "CLAUDE.md est ta mémoire persistante. Les conventions, patterns et décisions d'architecture qui survivent à une session doivent être dans CLAUDE.md — pas dans le chat.",
        "Pour les projets complexes, maintiens un todo.md à jour. Claude peut le lire au démarrage d'une session pour reprendre le contexte de travail sans avoir besoin de la conversation précédente.",
        "Le prompt caching de l'API Anthropic met en cache les parties statiques du contexte (système prompt, documents de référence). Dans Claude Code, CLAUDE.md bénéficie de ce cache — le relire ne coûte pas autant que ça en a l'air.",
      ],
    },
    {
      title: "Gérer les fichiers importants",
      body: [
        "Claude Code peut lire et analyser n'importe quel fichier du projet, mais il n'a pas de mémoire automatique de ce qu'il a lu dans une conversation précédente.",
        "Pour les fichiers critiques (schema Prisma, types TypeScript, fichiers de config), référence-les explicitement dans CLAUDE.md via @import ou mentionne-les en début de session.",
        "Ne suppose pas que Claude 'se souvient' d'un fichier qu'il a lu il y a 10 messages. Dans une longue conversation, redonne le contexte si nécessaire.",
      ],
    },
  ],
  bestPractices: [
    "Commencer chaque conversation par l'objectif précis : 'Dans cette session, on va implémenter X.'",
    "Mettre les décisions importantes dans CLAUDE.md ou todo.md plutôt que dans le chat.",
    "Démarrer une nouvelle conversation quand la tâche change ou quand Claude semble perdu.",
    "Utiliser /compact (dans Claude Code) pour compresser l'historique quand la conversation devient longue.",
    "Garder les conversations de review séparées des conversations d'implémentation.",
  ],
  commonMistakes: [
    "Accumuler toute une journée de travail dans une seule conversation — le contexte se dégrade.",
    "Compter sur la conversation précédente pour que Claude 'se souvienne' — chaque session repart de zéro.",
    "Ne pas mettre à jour CLAUDE.md et todo.md — les décisions importantes se perdent.",
    "Mélanger plusieurs features dans une conversation — les contextes s'entremêlent.",
  ],
  quiz: [
    {
      id: "contexte-q1",
      question: "Pourquoi les performances de Claude se dégradent dans une très longue conversation ?",
      options: [
        "Claude se fatigue comme un humain",
        "Le contexte saturé augmente le bruit et rend le raisonnement moins précis",
        "L'API limite le nombre de tokens par session",
        "Claude réinitialise ses instructions après 100 messages",
      ],
      correctOptionIndex: 1,
      explanation:
        "Les LLMs raisonnent moins bien quand la fenêtre de contexte est très remplie. L'accumulation de tentatives ratées, corrections et explorations abandonnées constitue du bruit qui pollue le contexte.",
    },
    {
      id: "contexte-q2",
      question: "Quelle est la meilleure façon de partager le contexte d'une session à l'autre ?",
      options: [
        "Copier-coller les messages importants dans la nouvelle conversation",
        "Garder une seule conversation très longue",
        "Maintenir CLAUDE.md et todo.md à jour avec les décisions importantes",
        "Exporter la conversation en PDF",
      ],
      correctOptionIndex: 2,
      explanation:
        "CLAUDE.md est la mémoire procédurale (règles, conventions, architecture). todo.md est la mémoire de progression. Ces fichiers sont relus automatiquement à chaque session.",
    },
  ],
  checklist: [
    { id: "contexte-1", text: "Je comprends pourquoi un contexte long dégrade les performances de Claude." },
    { id: "contexte-2", text: "Je sais identifier quand démarrer une nouvelle conversation." },
    { id: "contexte-3", text: "J'applique la règle 'une tâche = une conversation'." },
    { id: "contexte-4", text: "Je maintiens CLAUDE.md et todo.md à jour pour la persistance entre sessions." },
    { id: "contexte-5", text: "Je sais utiliser /compact pour compresser l'historique quand nécessaire." },
  ],
};
