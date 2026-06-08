import type { LessonContent } from "../types";

export const toolUseFunctionCalling: LessonContent = {
  slug: "tool-use-function-calling",
  mentalModel:
    "Le tool use permet au modèle de demander l'exécution d'une fonction que tu as définie. C'est toi qui exécutes la fonction et retournes le résultat. Le modèle ne touche jamais à ton code — il se contente de dire 'appelle cet outil avec ces paramètres'.",
  sections: [
    {
      title: "Comment fonctionne le tool use",
      body: [
        "Tu déclares des outils (tools) dans ta requête API — chacun avec un nom, une description, et un JSON Schema décrivant ses paramètres. Quand le modèle décide d'utiliser un outil, il retourne `stop_reason: 'tool_use'` et un bloc de type `tool_use` contenant le nom de l'outil et les arguments.",
        "C'est toi qui exécutes l'outil dans ton code et retournes le résultat via un message `tool_result`. Le modèle reçoit ce résultat et continue. Il n'a jamais accès direct à ton système — tout passe par cette interface contrôlée.",
        "Différence avec MCP (Model Context Protocol) : MCP est un protocole pour exposer des outils à Claude Code via un serveur externe. Le tool use direct dans l'API est pour les applications custom que tu construis toi-même. MCP convient pour les outils réutilisables à travers plusieurs clients Claude; le tool use direct convient pour la logique métier de ton application.",
      ],
    },
    {
      title: "Définir et utiliser un outil",
      body: [
        "La qualité de la description de l'outil détermine si le modèle l'utilise correctement. La description doit expliquer ce que l'outil fait, quand l'utiliser, et ce qu'il retourne. Les paramètres doivent avoir des descriptions claires avec des exemples si nécessaire.",
        "Le JSON Schema des paramètres suit le standard JSON Schema Draft 7. Les propriétés `required` et `type` sont obligatoires. `description` sur chaque propriété aide le modèle à construire les bons arguments.",
        "Bonne pratique : commencer par des outils simples avec 1-3 paramètres. Les outils complexes avec de nombreux paramètres optionnels sont plus difficiles pour le modèle à utiliser correctement.",
      ],
      codeExample: {
        language: "typescript",
        code: `import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

// Définition des outils
const tools: Anthropic.Tool[] = [
  {
    name: "get_weather",
    description:
      "Récupère la météo actuelle pour une ville. Retourne température (°C), conditions et humidité.",
    input_schema: {
      type: "object",
      properties: {
        city: {
          type: "string",
          description: "Nom de la ville, ex: 'Paris', 'Lyon', 'Marseille'",
        },
        unit: {
          type: "string",
          enum: ["celsius", "fahrenheit"],
          description: "Unité de température (défaut: celsius)",
        },
      },
      required: ["city"],
    },
  },
  {
    name: "send_email",
    description: "Envoie un email. À utiliser uniquement si l'utilisateur le demande explicitement.",
    input_schema: {
      type: "object",
      properties: {
        to: { type: "string", description: "Adresse email du destinataire" },
        subject: { type: "string", description: "Objet de l'email" },
        body: { type: "string", description: "Corps de l'email en texte brut" },
      },
      required: ["to", "subject", "body"],
    },
  },
];

// Simulation des fonctions backend
function getWeather(city: string, unit = "celsius") {
  return { city, temperature: 18, conditions: "Nuageux", humidity: 72, unit };
}

function sendEmail(to: string, subject: string, body: string) {
  console.log(\`Email envoyé à \${to}\`);
  return { success: true, messageId: "msg_123" };
}

async function runWithTools(userMessage: string) {
  const messages: Anthropic.MessageParam[] = [
    { role: "user", content: userMessage },
  ];

  while (true) {
    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      tools,
      messages,
    });

    messages.push({ role: "assistant", content: response.content });

    if (response.stop_reason === "end_turn") break;

    if (response.stop_reason === "tool_use") {
      const toolResults: Anthropic.ToolResultBlockParam[] = [];

      for (const block of response.content) {
        if (block.type !== "tool_use") continue;

        let result: unknown;
        const input = block.input as Record<string, string>;

        if (block.name === "get_weather") {
          result = getWeather(input.city, input.unit);
        } else if (block.name === "send_email") {
          result = sendEmail(input.to, input.subject, input.body);
        } else {
          result = { error: \`Outil inconnu : \${block.name}\` };
        }

        toolResults.push({
          type: "tool_result",
          tool_use_id: block.id,
          content: JSON.stringify(result),
        });
      }

      messages.push({ role: "user", content: toolResults });
    }
  }

  const last = messages[messages.length - 1];
  if (last.role === "assistant" && Array.isArray(last.content)) {
    const text = last.content.find((b) => b.type === "text");
    return text?.type === "text" ? text.text : "";
  }
  return "";
}`,
      },
    },
    {
      title: "Parallel tool use",
      body: [
        "Le modèle peut appeler plusieurs outils simultanément dans une seule réponse. Par exemple, pour 'Quelle météo à Paris et à Lyon ?', il peut retourner deux blocs `tool_use` dans le même message : un pour Paris, un pour Lyon.",
        "Pour gérer le parallel tool use, itère sur tous les blocs de la réponse et collecte tous les `tool_result` avant de renvoyer un seul message `user` contenant tous les résultats. Ne pas envoyer un message séparé par outil.",
        "Le parallel tool use accélère les agents qui font des opérations indépendantes : lire plusieurs fichiers, appeler plusieurs APIs, vérifier plusieurs conditions. Les outils parallèles sont exécutés en même temps côté serveur.",
      ],
      codeExample: {
        language: "typescript",
        code: `// Le modèle peut retourner plusieurs tool_use dans une réponse
// response.content peut contenir :
// [
//   { type: 'text', text: "Je vais vérifier les deux villes..." },
//   { type: 'tool_use', name: 'get_weather', input: { city: 'Paris' }, id: 'tu_1' },
//   { type: 'tool_use', name: 'get_weather', input: { city: 'Lyon' }, id: 'tu_2' }
// ]

// Traiter TOUS les tool_use dans un seul tableau de résultats
const toolResults: Anthropic.ToolResultBlockParam[] = [];

for (const block of response.content) {
  if (block.type === "tool_use") {
    const input = block.input as { city: string };
    const result = getWeather(input.city);
    toolResults.push({
      type: "tool_result",
      tool_use_id: block.id,
      content: JSON.stringify(result),
    });
  }
}

// Un seul message avec tous les résultats
messages.push({ role: "user", content: toolResults });`,
      },
    },
  ],
  bestPractices: [
    "Écrire des descriptions d'outils précises qui expliquent quand utiliser l'outil (pas seulement ce qu'il fait).",
    "Valider les arguments reçus avant d'exécuter l'outil — le modèle peut faire des erreurs.",
    "Retourner des erreurs descriptives dans tool_result pour que le modèle puisse corriger ses appels.",
    "Traiter tous les tool_use d'une réponse ensemble avant de renvoyer, pour supporter le parallel tool use.",
    "Limiter le nombre d'outils exposés — au-delà de 10 outils, le modèle peut faire des erreurs de sélection.",
  ],
  commonMistakes: [
    "Envoyer un message tool_result séparé pour chaque outil — tous les résultats doivent être dans un seul message.",
    "Ne pas valider les paramètres avant exécution — le modèle peut omettre des champs 'required'.",
    "Décrire le tool avec 'Cette fonction...' — préférer 'Récupère...' ou 'Calcule...' pour que le modèle comprenne le verbe d'action.",
    "Confondre tool use (API directe) avec MCP (protocole pour serveurs Claude Code) — ce sont deux mécanismes différents.",
  ],
  exercise: {
    prompt:
      "Crée un assistant de gestion de tâches avec deux outils : `add_task(title, priority)` et `list_tasks(filter?)`. Gère le cas où le modèle appelle les deux outils en parallèle dans la même réponse.",
    correction: [
      "Définir les deux tools avec leurs input_schema complets (title requis, priority enum low/medium/high, filter optionnel).",
      "Maintenir un tableau de tâches en mémoire que les fonctions lisent et modifient.",
      "Dans la boucle, itérer sur TOUS les blocs tool_use et construire un seul tableau toolResults.",
      "Pousser un seul message { role: 'user', content: toolResults } avec tous les résultats.",
    ],
  },
  quiz: [
    {
      id: "tooluse-q1",
      question: "Quelle est la différence entre tool use et MCP ?",
      options: [
        "Aucune différence, ce sont des synonymes",
        "MCP est pour les applications custom, tool use pour Claude Code",
        "Tool use est dans l'API directe, MCP est un protocole pour exposer des outils à Claude Code via un serveur",
        "Tool use est déprécié, MCP le remplace",
      ],
      correctOptionIndex: 2,
      explanation:
        "Le tool use dans l'API est pour les applications que tu construis : tu définis les outils dans ta requête, tu les exécutes dans ton code. MCP (Model Context Protocol) est un protocole pour exposer des outils à Claude Code via un serveur externe, réutilisable par plusieurs clients.",
    },
    {
      id: "tooluse-q2",
      question: "Comment gérer le parallel tool use (plusieurs outils dans une réponse) ?",
      options: [
        "Envoyer un message tool_result séparé pour chaque outil",
        "Ignorer tous les outils sauf le premier",
        "Collecter tous les tool_result dans un tableau et les envoyer dans un seul message user",
        "Attendre que le modèle demande les résultats un par un",
      ],
      correctOptionIndex: 2,
      explanation:
        "Pour le parallel tool use, il faut itérer sur tous les blocs tool_use de la réponse, exécuter chaque outil, et renvoyer TOUS les résultats dans un seul message { role: 'user', content: [tool_result_1, tool_result_2, ...] }.",
    },
  ],
  checklist: [
    { id: "tooluse-c1", text: "Je sais définir un outil avec son input_schema JSON Schema." },
    { id: "tooluse-c2", text: "Je comprends le flux : modèle → tool_use → exécution → tool_result → modèle." },
    { id: "tooluse-c3", text: "Je sais gérer le parallel tool use en collectant tous les résultats avant de répondre." },
    { id: "tooluse-c4", text: "Je comprends la différence entre tool use (API) et MCP (protocole Claude Code)." },
    { id: "tooluse-c5", text: "Je valide les arguments reçus avant d'exécuter les outils." },
  ],
};
