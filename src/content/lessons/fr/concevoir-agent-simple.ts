import type { LessonContent } from "../types";

export const concevoirAgentSimple: LessonContent = {
  slug: "concevoir-agent-simple",
  mentalModel:
    "Un agent est une boucle : appelle le modèle, exécute les outils qu'il demande, renvoie les résultats, recommence jusqu'à ce que le modèle déclare avoir terminé. La mémoire, c'est le tableau de messages que tu passes à chaque itération.",
  sections: [
    {
      title: "Qu'est-ce qu'un agent",
      body: [
        "Un agent est un programme qui utilise un LLM pour prendre des décisions sur les prochaines actions à réaliser. Contrairement à un appel API unique, un agent peut enchaîner plusieurs étapes, utiliser des outils, corriger ses erreurs et s'adapter aux résultats intermédiaires.",
        "Quand construire un agent plutôt qu'un simple appel ? Quand la tâche est trop complexe pour être résolue en une seule requête, quand le chemin vers la solution n'est pas entièrement spécifiable à l'avance, et quand les erreurs peuvent être récupérées programmatiquement.",
        "La contrepartie : les agents coûtent plus cher en tokens (plusieurs appels), sont plus lents, et peuvent faire des erreurs en cascade. Utiliser l'approche la plus simple qui fonctionne.",
      ],
    },
    {
      title: "La boucle agent : le cœur du pattern",
      body: [
        "La boucle agent suit toujours le même schéma : (1) appeler le modèle avec les messages actuels, (2) vérifier si le modèle veut utiliser un outil (`stop_reason === 'tool_use'`), (3) si oui, exécuter l'outil et ajouter le résultat aux messages, (4) recommencer. La boucle s'arrête quand `stop_reason === 'end_turn'`.",
        "Le tableau de messages est la mémoire de l'agent. Il contient toute la conversation : les messages de l'utilisateur, les réponses du modèle, les appels d'outils et leurs résultats. Plus le tableau est long, plus l'agent a de contexte — mais plus chaque appel coûte cher.",
        "La mémoire à long terme (entre sessions) doit être gérée séparément : base de données, fichiers, ou un résumé compressé que tu injectes en début de contexte.",
      ],
      codeExample: {
        language: "typescript",
        code: `import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

// Outil simple : lire un fichier
function readFile(path: string): string {
  // Dans la réalité : fs.readFileSync(path, 'utf-8')
  return \`Contenu simulé du fichier \${path}\`;
}

async function runAgent(userRequest: string) {
  const messages: Anthropic.MessageParam[] = [
    { role: "user", content: userRequest },
  ];

  const tools: Anthropic.Tool[] = [
    {
      name: "read_file",
      description: "Lit le contenu d'un fichier texte",
      input_schema: {
        type: "object",
        properties: {
          path: { type: "string", description: "Chemin du fichier à lire" },
        },
        required: ["path"],
      },
    },
  ];

  // Boucle agent
  while (true) {
    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4096,
      thinking: { type: "adaptive" },
      tools,
      messages,
    });

    // Ajouter la réponse du modèle aux messages
    messages.push({ role: "assistant", content: response.content });

    // Fin de la tâche
    if (response.stop_reason === "end_turn") {
      const textBlock = response.content.find((b) => b.type === "text");
      return textBlock?.type === "text" ? textBlock.text : "";
    }

    // Traitement des appels d'outils
    if (response.stop_reason === "tool_use") {
      const toolResults: Anthropic.ToolResultBlockParam[] = [];

      for (const block of response.content) {
        if (block.type === "tool_use") {
          let result: string;
          if (block.name === "read_file") {
            const input = block.input as { path: string };
            result = readFile(input.path);
          } else {
            result = \`Outil inconnu : \${block.name}\`;
          }
          toolResults.push({
            type: "tool_result",
            tool_use_id: block.id,
            content: result,
          });
        }
      }

      messages.push({ role: "user", content: toolResults });
    }
  }
}`,
      },
    },
    {
      title: "Mémoire : court terme vs long terme",
      body: [
        "La mémoire court terme d'un agent, c'est le tableau de messages de la conversation en cours. Elle est gratuite à maintenir (pas de code supplémentaire) mais coûteuse en tokens et limitée par la fenêtre de contexte (1M pour Sonnet/Opus, 200K pour Haiku).",
        "La mémoire long terme nécessite un mécanisme externe. Patterns courants : stocker les résultats importants en base de données et les récupérer au début d'une nouvelle session, ou générer un résumé de la conversation et l'injecter comme contexte initial.",
        "Une approche pragmatique pour les agents de codage : maintenir un fichier `context.md` que l'agent peut lire et mettre à jour. Ce fichier contient les décisions prises, l'état actuel du projet, et les contraintes à respecter. C'est le pattern utilisé par CLAUDE.md dans Claude Code.",
      ],
    },
  ],
  bestPractices: [
    "Implémenter un nombre maximum d'itérations pour éviter les boucles infinies.",
    "Logger chaque étape de la boucle agent pour déboguer facilement.",
    "Garder les outils simples et bien décrits — la qualité de la description détermine si le modèle les utilise correctement.",
    "Utiliser `thinking: {type: 'adaptive'}` pour que le modèle planifie avant d'agir.",
    "Commencer par une tâche simple avec un seul outil avant d'ajouter de la complexité.",
  ],
  commonMistakes: [
    "Oublier d'ajouter la réponse du modèle aux messages avant de renvoyer les résultats d'outils.",
    "Ne pas gérer le cas où `stop_reason` n'est ni `end_turn` ni `tool_use` (erreurs, limites de tokens).",
    "Définir trop d'outils — le modèle peut se perdre dans un espace d'action trop grand.",
    "Mettre trop de logique dans les outils — l'outil doit être simple, c'est le modèle qui coordonne.",
  ],
  exercise: {
    prompt:
      "Crée un agent simple avec deux outils : `search_web(query)` et `summarize(text)`. L'agent reçoit une question, cherche sur le web, puis retourne un résumé des résultats. Pour l'exercice, simule les résultats de recherche avec des chaînes statiques.",
    correction: [
      "Définir deux tools avec leur input_schema : search_web avec propriété 'query', summarize avec propriété 'text'.",
      "La boucle while(true) appelle le modèle, vérifie stop_reason, exécute les outils et ajoute les résultats.",
      "Ne pas oublier messages.push({ role: 'assistant', content: response.content }) avant les tool_results.",
      "Ajouter un compteur d'itérations pour break si maxIterations est atteint.",
    ],
  },
  quiz: [
    {
      id: "agent-q1",
      question: "Comment l'agent sait-il qu'une tâche est terminée ?",
      options: [
        "Le modèle renvoie un message 'DONE'",
        "stop_reason === 'end_turn'",
        "Le tableau de messages dépasse 10 éléments",
        "L'outil retourne null",
      ],
      correctOptionIndex: 1,
      explanation:
        "L'API Anthropic retourne `stop_reason === 'end_turn'` quand le modèle a terminé sa réponse sans demander d'outil. `stop_reason === 'tool_use'` signifie que le modèle veut utiliser un outil et attend les résultats.",
    },
    {
      id: "agent-q2",
      question: "Où réside la mémoire court terme d'un agent ?",
      options: [
        "Dans une base de données Prisma",
        "Dans un fichier local créé par l'agent",
        "Dans le tableau de messages envoyé à chaque appel API",
        "Dans le system prompt",
      ],
      correctOptionIndex: 2,
      explanation:
        "La mémoire court terme de l'agent, c'est simplement le tableau de messages que tu construis et passes à chaque appel. Il contient toute la conversation : messages utilisateur, réponses du modèle, appels d'outils et leurs résultats.",
    },
  ],
  checklist: [
    { id: "agent-c1", text: "Je comprends le pattern de boucle agent : appel → outil → résultat → recommencer." },
    { id: "agent-c2", text: "Je sais interpréter stop_reason pour décider de continuer ou d'arrêter la boucle." },
    { id: "agent-c3", text: "Je comprends que le tableau de messages est la mémoire court terme de l'agent." },
    { id: "agent-c4", text: "Je sais structurer un outil avec son input_schema JSON correctement." },
    { id: "agent-c5", text: "Je sais quand construire un agent vs un simple appel API unique." },
  ],
};
