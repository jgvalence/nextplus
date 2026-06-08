import type { LessonContent } from "../types";

export const subagentsDelegation: LessonContent = {
  slug: "subagents-delegation",
  mentalModel:
    "Un subagent est un agent fils lancé par un agent parent pour traiter une sous-tâche indépendante. Le parent délègue, le fils exécute et retourne un résultat. Ce pattern permet de paralléliser et de mieux isoler les contextes — mais chaque subagent paie le coût d'une fenêtre de contexte neuve.",
  sections: [
    {
      title: "Pourquoi déléguer à des subagents",
      body: [
        "Un agent unique qui effectue toutes les étapes d'une tâche complexe accumule rapidement des milliers de tokens dans sa fenêtre de contexte. Après 50 000 tokens, chaque appel devient coûteux et le modèle peut commencer à 'oublier' des informations du début du contexte.",
        "Les subagents résolvent ce problème : l'agent principal (orchestrateur) découpe la tâche en sous-tâches indépendantes, lance un subagent pour chacune avec un contexte minimal, récupère les résultats, et synthétise. Chaque subagent démarre avec une fenêtre propre.",
        "Autre avantage : le parallélisme. Les subagents qui traitent des tâches indépendantes peuvent être lancés simultanément avec `Promise.all`, réduisant la latence totale de plusieurs minutes à quelques secondes.",
      ],
    },
    {
      title: "Quand déléguer : la règle de décision",
      body: [
        "Déléguer à un subagent a un coût : re-créer un contexte, payer le system prompt à nouveau, et gérer la communication entre parent et fils. Ce coût n'est justifié que si la sous-tâche est suffisamment lourde et indépendante.",
        "Déléguer quand : la sous-tâche peut être clairement spécifiée avec une instruction autonome, elle ne dépend pas du contexte courant de l'agent principal (ou ce contexte peut être résumé en peu de tokens), elle est parallélisable avec d'autres sous-tâches.",
        "Ne pas déléguer quand : la sous-tâche est simple (quelques lignes de code, une requête), elle nécessite un accès à l'ensemble du contexte de l'agent principal, ou quand les subagents seraient trop nombreux pour que l'overhead soit rentable.",
      ],
      codeExample: {
        language: "typescript",
        code: `import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

// Un subagent traite une tâche isolée
async function runSubagent(task: string, context: string): Promise<string> {
  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2048,
    thinking: { type: "adaptive" },
    output_config: { effort: "low" }, // effort réduit pour les sous-tâches simples
    system: "Tu es un agent spécialisé. Accomplis la tâche donnée et retourne uniquement le résultat, sans explication.",
    messages: [
      {
        role: "user",
        content: \`Contexte : \${context}\\n\\nTâche : \${task}\`,
      },
    ],
  });

  const text = response.content.find((b) => b.type === "text");
  return text?.type === "text" ? text.text : "";
}

// Orchestrateur qui délègue en parallèle
async function orchestrate(codebase: string) {
  const tasks = [
    {
      task: "Identifie les 3 problèmes de sécurité les plus critiques.",
      context: codebase,
    },
    {
      task: "Liste les 5 opportunités de refactorisation principales.",
      context: codebase,
    },
    {
      task: "Évalue la couverture de tests et liste les gaps.",
      context: codebase,
    },
  ];

  // Lancer les 3 subagents en parallèle
  const results = await Promise.all(
    tasks.map(({ task, context }) => runSubagent(task, context))
  );

  // Synthèse par l'orchestrateur
  const synthesis = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 4096,
    messages: [
      {
        role: "user",
        content: \`Synthétise ces 3 analyses en un rapport d'audit priorisé :

Sécurité : \${results[0]}

Refactorisation : \${results[1]}

Tests : \${results[2]}\`,
      },
    ],
  });

  const text = synthesis.content.find((b) => b.type === "text");
  return text?.type === "text" ? text.text : "";
}`,
      },
    },
    {
      title: "Coût en tokens et arbitrages",
      body: [
        "Chaque subagent paie le coût de son propre contexte. Si ton system prompt fait 1 000 tokens et que tu lances 10 subagents, tu paies 10 000 tokens de system prompt au total. Utiliser `effort: 'low'` sur les subagents simples réduit les tokens de thinking.",
        "Compter le coût complet d'un pattern de subagents : tokens d'entrée orchestrateur + tokens d'entrée × N subagents + tokens de sortie × N subagents + tokens synthèse. Comparer avec le coût d'un seul appel avec tout le contexte.",
        "Le prompt caching est particulièrement efficace avec les subagents : si tous partagent le même system prompt, cacher ce system prompt permet à chaque subagent de bénéficier du cache après le premier.",
      ],
    },
  ],
  bestPractices: [
    "Donner à chaque subagent un contexte minimal et suffisant — pas tout le contexte du parent.",
    "Utiliser effort: 'low' pour les subagents dont la tâche est simple et bien définie.",
    "Combiner subagents + prompt caching pour amortir le coût du system prompt sur plusieurs subagents.",
    "Limiter le nombre de niveaux d'imbrication — parent → fils est raisonnable, parent → fils → petit-fils rarement justifié.",
    "Logger les tokens utilisés par chaque subagent pour identifier les patterns coûteux.",
  ],
  commonMistakes: [
    "Déléguer des micro-tâches à des subagents — l'overhead est supérieur au gain.",
    "Passer tout le contexte du parent à chaque subagent — neutralise le bénéfice du contexte isolé.",
    "Ne pas paralléliser les subagents indépendants — les lancer séquentiellement multiplie la latence.",
    "Oublier que chaque subagent paie son propre system prompt — utiliser le prompt caching pour amortir ce coût.",
  ],
  exercise: {
    prompt:
      "Tu as un article de blog de 5 000 mots en anglais. Crée un système avec un agent orchestrateur qui lance 3 subagents en parallèle : (1) traduire en français, (2) extraire les 10 points clés, (3) générer un résumé de 200 mots. L'orchestrateur combine ensuite les résultats.",
    correction: [
      "Trois appels runSubagent en parallèle avec Promise.all — une seule promesse pour les trois.",
      "Chaque subagent reçoit uniquement le texte de l'article comme contexte, pas d'autre information.",
      "L'orchestrateur fait un quatrième appel avec les trois résultats pour créer le document final.",
      "Utiliser effort: 'low' pour l'extraction de points clés (tâche simple), 'high' pour la traduction (qualité importante).",
    ],
  },
  quiz: [
    {
      id: "subagent-q1",
      question: "Quel est le principal avantage des subagents par rapport à un agent unique ?",
      options: [
        "Ils coûtent moins cher en tokens",
        "Ils permettent d'isoler les contextes et de paralléliser des tâches indépendantes",
        "Ils n'ont pas besoin de system prompt",
        "Ils ont accès à plus de mémoire",
      ],
      correctOptionIndex: 1,
      explanation:
        "Les subagents permettent deux choses : (1) isoler le contexte de chaque sous-tâche pour éviter l'accumulation dans l'agent principal, et (2) paralléliser les sous-tâches indépendantes avec Promise.all, réduisant la latence totale.",
    },
    {
      id: "subagent-q2",
      question: "Comment optimiser le coût quand tous les subagents partagent le même system prompt ?",
      options: [
        "Utiliser Haiku au lieu de Sonnet pour chaque subagent",
        "Activer le prompt caching sur le system prompt partagé",
        "Supprimer le system prompt des subagents",
        "Lancer les subagents séquentiellement",
      ],
      correctOptionIndex: 1,
      explanation:
        "Si tous les subagents partagent le même system prompt, activer le prompt caching (`cache_control: {type: 'ephemeral'}`) sur ce system prompt permet à chaque subagent après le premier de lire depuis le cache (coût ×0.1 au lieu de ×1).",
    },
  ],
  checklist: [
    { id: "subagent-c1", text: "Je comprends la différence entre un agent et un subagent (parent/fils)." },
    { id: "subagent-c2", text: "Je sais quand déléguer à un subagent vs traiter dans le même contexte." },
    { id: "subagent-c3", text: "Je sais paralléliser des subagents indépendants avec Promise.all." },
    { id: "subagent-c4", text: "Je comprends le coût en tokens de chaque subagent et comment l'optimiser." },
    { id: "subagent-c5", text: "Je sais combiner subagents et prompt caching pour réduire les coûts." },
  ],
};
