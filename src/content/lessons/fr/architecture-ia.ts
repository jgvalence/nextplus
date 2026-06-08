import type { LessonContent } from "../types";

export const architectureIa: LessonContent = {
  slug: "architecture-ia",
  mentalModel:
    "Un système IA est une pipeline : entrée → LLM → sortie. Les outils, le contexte et la mémoire sont des extensions de cette pipeline. Comprendre ces composants permet de concevoir des systèmes fiables et prévisibles.",
  sections: [
    {
      title: "Les quatre composants fondamentaux",
      body: [
        "Tout système IA se décompose en quatre éléments : le LLM (le raisonnement), les outils (les capacités d'action), le contexte (la mémoire à court terme) et la mémoire à long terme (la persistence entre les sessions).",
        "Le LLM ne fait que prédire des tokens. C'est la combinaison avec les trois autres composants qui le rend utile dans un produit réel.",
      ],
    },
    {
      title: "Le LLM — le moteur de raisonnement",
      body: [
        "Le LLM reçoit du texte (le prompt) et produit du texte (la complétion). Il n'a pas de mémoire entre les appels — chaque appel est stateless. Tout ce qu'il sait vient du contexte qu'on lui passe.",
        "Les modèles diffèrent par leur fenêtre de contexte (combien de tokens ils peuvent lire), leur vitesse et leurs capacités de raisonnement. Claude Sonnet et Opus sont optimisés pour des tâches complexes ; Haiku pour la vitesse et le coût.",
        "Un LLM n'est pas un moteur de recherche. Il ne \"sait\" pas, il prédit. Pour des faits récents ou des données privées, il faut lui injecter ces informations via les outils ou le contexte.",
      ],
      codeExample: {
        language: "typescript",
        code: `import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const message = await client.messages.create({
  model: "claude-sonnet-4-6",
  max_tokens: 1024,
  messages: [
    {
      role: "user",
      content: "Explique la différence entre un Server Component et un Client Component.",
    },
  ],
});

console.log(message.content[0].text);`,
      },
    },
    {
      title: "Les outils — étendre les capacités",
      body: [
        "Les outils (tools) permettent au LLM d'agir sur le monde : lire un fichier, appeler une API, écrire en base de données. Le LLM décide quand utiliser un outil et avec quels arguments — c'est l'hôte (ton code) qui exécute réellement l'outil.",
        "Claude Code utilise des outils comme Read, Edit, Bash, WebSearch. Dans une application, tu définis tes propres outils avec un nom, une description et un schéma JSON pour les paramètres.",
        "La qualité de la description d'un outil est critique — c'est ce que le LLM lit pour décider s'il doit l'utiliser. Une description vague donne des appels imprévisibles.",
      ],
      codeExample: {
        language: "typescript",
        code: `const tools: Anthropic.Tool[] = [
  {
    name: "get_lesson_progress",
    description:
      "Récupère la progression d'un utilisateur sur une leçon donnée. Appeler cet outil quand l'utilisateur demande son avancement.",
    input_schema: {
      type: "object",
      properties: {
        lessonSlug: {
          type: "string",
          description: "Le slug unique de la leçon (ex: 'app-router-introduction')",
        },
      },
      required: ["lessonSlug"],
    },
  },
];

const response = await client.messages.create({
  model: "claude-sonnet-4-6",
  max_tokens: 1024,
  tools,
  messages: [{ role: "user", content: "Où en suis-je sur la leçon App Router ?" }],
});`,
      },
    },
    {
      title: "Le contexte — la mémoire à court terme",
      body: [
        "La fenêtre de contexte est tout ce que le LLM peut lire lors d'un appel : le system prompt, l'historique de la conversation, les résultats des outils, les documents injectés. Elle est limitée en tokens.",
        "Chaque token dans le contexte a un coût : en latence, en argent, et en qualité de raisonnement (les LLMs performent moins bien quand le contexte est saturé).",
        "La gestion du contexte est une des compétences clés en ingénierie IA. Il faut injecter ce qui est pertinent, pas tout. Le prompt caching (disponible dans l'API Anthropic) permet de ne pas repayer les parties statiques du contexte à chaque appel.",
      ],
    },
    {
      title: "La mémoire à long terme — la persistence",
      body: [
        "Le LLM n'a aucune mémoire entre les appels. Pour qu'un système \"se souvienne\", il faut stocker l'information à l'extérieur (base de données, fichiers, vector store) et la réinjecter au moment opportun.",
        "Il existe plusieurs stratégies : mémoire épisodique (l'historique des conversations), mémoire sémantique (des faits, via RAG avec embeddings), et mémoire procédurale (des instructions, via le system prompt ou les fichiers CLAUDE.md).",
        "Claude Code utilise les fichiers CLAUDE.md comme mémoire procédurale — les règles et conventions du projet persistent entre les conversations.",
      ],
    },
  ],
  bestPractices: [
    "Garder le system prompt court et focalisé — il est lu à chaque appel.",
    "Utiliser le prompt caching pour les parties statiques coûteuses (documentation, exemples longs).",
    "Décrire les outils précisément — le LLM se base sur la description pour décider de les utiliser.",
    "Ne pas confondre mémoire à court terme (contexte) et mémoire à long terme (storage externe).",
    "Monitorer le nombre de tokens utilisés — c'est à la fois un coût et un signal de qualité.",
  ],
  commonMistakes: [
    "Injecter trop d'information dans le contexte — un contexte saturé dégrade la qualité du raisonnement.",
    "Confondre le LLM avec un moteur de recherche — il ne connaît pas les données récentes sans injection.",
    "Négliger la description des outils — une description vague produit des appels imprévisibles.",
    "Oublier que chaque appel est stateless — la \"mémoire\" vient toujours du contexte ou du storage.",
  ],
  exercise: {
    prompt:
      "Dessine (en texte) l'architecture d'un agent qui répond aux questions d'un utilisateur sur sa base de code. Identifie : le LLM utilisé, les outils nécessaires, ce qui va dans le contexte, et ce qui doit être persisté en base.",
    correction: [
      "LLM : Claude Sonnet — bon équilibre vitesse/raisonnement pour la compréhension de code.",
      "Outils : ReadFile (lire un fichier source), SearchCode (chercher un symbole), RunTests (exécuter les tests), ListFiles (lister la structure).",
      "Contexte : les fichiers les plus pertinents pour la question + l'historique de la conversation courante.",
      "Persistance : les résultats des recherches importantes, le résumé des fichiers déjà analysés, les préférences de l'utilisateur.",
    ],
  },
  quiz: [
    {
      id: "arch-ia-q1",
      question: "Un LLM est stateless. Qu'est-ce que cela signifie concrètement ?",
      options: [
        "Il ne peut pas exécuter de code",
        "Il n'a aucune mémoire entre deux appels distincts",
        "Il ne peut pas utiliser d'outils",
        "Il oublie les tokens au-delà de 1000",
      ],
      correctOptionIndex: 1,
      explanation:
        "Chaque appel à l'API est indépendant. Le LLM ne \"sait\" rien de ce qui s'est passé avant, sauf si on lui passe cette information explicitement dans le contexte.",
    },
    {
      id: "arch-ia-q2",
      question: "Qui exécute réellement un outil quand le LLM décide de l'utiliser ?",
      options: [
        "Le LLM lui-même",
        "Le serveur Anthropic",
        "Le code hôte (ton application)",
        "Le navigateur de l'utilisateur",
      ],
      correctOptionIndex: 2,
      explanation:
        "Le LLM décide quand et comment appeler l'outil, mais c'est toujours ton code qui exécute l'appel réel et renvoie le résultat au LLM.",
    },
  ],
  checklist: [
    { id: "arch-ia-1", text: "Je comprends les 4 composants fondamentaux d'un système IA." },
    { id: "arch-ia-2", text: "Je sais ce que signifie 'stateless' pour un LLM." },
    { id: "arch-ia-3", text: "Je comprends la différence entre contexte et mémoire à long terme." },
    { id: "arch-ia-4", text: "Je sais définir un outil avec un nom, une description et un schéma." },
    { id: "arch-ia-5", text: "Je comprends pourquoi un contexte saturé dégrade les performances." },
  ],
};
