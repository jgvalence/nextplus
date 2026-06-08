import type { LessonContent } from "../types";

export const fewShotHallucinations: LessonContent = {
  slug: "few-shot-hallucinations",
  mentalModel:
    "Le few-shot prompting consiste à donner des exemples entrée/sortie avant la vraie tâche. Le modèle 'apprend' le format et le style souhaités depuis ces exemples. Les hallucinations, elles, surviennent quand le modèle invente des informations qu'il n'a pas — les réduire, c'est ancrer le modèle dans des faits qu'on lui fournit.",
  sections: [
    {
      title: "Few-shot prompting : apprendre par l'exemple",
      body: [
        "Le few-shot prompting est la technique qui consiste à donner 2-5 paires entrée/sortie au modèle avant de lui poser la vraie question. Le modèle extrapole le pattern et l'applique à la nouvelle entrée.",
        "Quand l'utiliser : quand le format de sortie est précis et difficile à décrire par des règles (JSON custom, mise en forme spécifique, style rédactionnel particulier), quand les instructions textuelles ne donnent pas les bons résultats après 2-3 essais.",
        "Les exemples peuvent être dans le system prompt (few-shots statiques, pour toutes les requêtes) ou dans les messages (few-shots dynamiques, pour une requête spécifique). Les exemples statiques dans le system prompt profitent du prompt caching.",
      ],
      codeExample: {
        language: "typescript",
        code: `import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

// Few-shot dans les messages pour une classification précise
const response = await client.messages.create({
  model: "claude-sonnet-4-6",
  max_tokens: 128,
  messages: [
    // Exemple 1
    { role: "user", content: "Le bug persiste depuis 3 jours, rien ne fonctionne" },
    { role: "assistant", content: '{"sentiment": "frustré", "urgence": "haute", "catégorie": "bug"}' },

    // Exemple 2
    { role: "user", content: "Super feature, ça m'a fait gagner beaucoup de temps !" },
    { role: "assistant", content: '{"sentiment": "positif", "urgence": "faible", "catégorie": "feedback"}' },

    // Exemple 3
    { role: "user", content: "Comment intégrer l'API de paiement ?" },
    { role: "assistant", content: '{"sentiment": "neutre", "urgence": "moyenne", "catégorie": "question"}' },

    // Vraie requête
    { role: "user", content: "Mon compte est bloqué et j'ai un rendez-vous client dans 1 heure !" },
  ],
});`,
      },
    },
    {
      title: "Comprendre et réduire les hallucinations",
      body: [
        "Une hallucination, c'est quand le modèle génère une information qui semble plausible mais est fausse ou inventée. Cela arrive parce que le modèle prédit le token suivant le plus probable — si son entraînement contient des patterns similaires mais avec de mauvaises données, il peut 'compléter' avec une erreur.",
        "La première défense : donner au modèle les informations dont il a besoin dans le contexte plutôt que de lui demander de les rappeler de mémoire. 'D'après le texte suivant, ...' réduit drastiquement les hallucinations par rapport à 'Selon tes connaissances, ...'",
        "La deuxième défense : demander au modèle de citer ses sources ou d'indiquer son niveau de confiance. Ajouter dans le prompt : 'Si tu n'es pas sûr, dis-le explicitement' ou 'Cite le passage exact sur lequel tu te bases'.",
      ],
    },
    {
      title: "Techniques avancées anti-hallucination",
      body: [
        "Chain of thought : demander au modèle de raisonner étape par étape avant de répondre. Avec `thinking: {type: 'adaptive'}`, ce raisonnement est automatique et invisible. En prompting explicite, ajouter 'Réfléchis étape par étape avant de répondre.'",
        "Grounding : toujours fournir le contexte factuel dans le prompt. Pour un système RAG (Retrieval Augmented Generation), récupère les documents pertinents et passe-les dans le contexte. Le modèle s'appuie sur des faits fournis plutôt que sur sa mémoire d'entraînement.",
        "Auto-vérification : pour les tâches critiques, faire deux appels — un pour générer la réponse, un pour la vérifier ('Dans la réponse précédente, identifie toute affirmation qui te semble incertaine'). Coûteux mais efficace pour les usages critiques.",
      ],
      codeExample: {
        language: "typescript",
        code: `import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

// Pattern RAG : ancrer le modèle dans des documents fournis
async function answerWithGrounding(question: string, documents: string[]) {
  const context = documents
    .map((doc, i) => \`[Document \${i + 1}]\\n\${doc}\`)
    .join("\\n\\n");

  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    thinking: { type: "adaptive" },
    system:
      "Tu réponds uniquement à partir des documents fournis. " +
      "Si la réponse ne se trouve pas dans les documents, dis-le explicitement. " +
      "Ne complète pas avec des informations extérieures.",
    messages: [
      {
        role: "user",
        content: \`Documents de référence :\\n\${context}\\n\\nQuestion : \${question}\`,
      },
    ],
  });

  return response.content.find((b) => b.type === "text")?.text ?? "";
}

// Auto-vérification pour les tâches critiques
async function generateAndVerify(task: string) {
  // Étape 1 : Générer
  const generation = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2048,
    messages: [{ role: "user", content: task }],
  });

  const answer = generation.content.find((b) => b.type === "text")?.text ?? "";

  // Étape 2 : Vérifier
  const verification = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 512,
    messages: [
      {
        role: "user",
        content: \`Vérifie cette réponse et identifie toute affirmation incertaine ou potentiellement incorrecte :\\n\\n\${answer}\`,
      },
    ],
  });

  return {
    answer,
    verification: verification.content.find((b) => b.type === "text")?.text ?? "",
  };
}`,
      },
    },
  ],
  bestPractices: [
    "Utiliser des exemples few-shot pour les formats de sortie précis plutôt que des instructions textuelles complexes.",
    "Fournir les informations factuelles dans le contexte (RAG) plutôt que de s'appuyer sur la mémoire du modèle.",
    "Demander explicitement au modèle d'indiquer son incertitude : 'Si tu n'es pas sûr, dis-le.'",
    "Activer thinking: {type: 'adaptive'} pour les tâches qui nécessitent un raisonnement précis.",
    "Pour les few-shots statiques dans le system prompt, utiliser le prompt caching pour amortir le coût.",
  ],
  commonMistakes: [
    "Donner des exemples few-shot incohérents entre eux — le modèle est perdu et extrapole mal.",
    "Demander des faits de mémoire sur des sujets récents — le modèle a une date de coupure de connaissance.",
    "Confondre 'le modèle est confiant' avec 'le modèle est correct' — la certitude du ton n'est pas un indicateur de vérité.",
    "Utiliser trop d'exemples few-shot (>5-6) — au-delà, la valeur marginale diminue et le coût augmente.",
  ],
  exercise: {
    prompt:
      "Crée un système qui extrait des données structurées d'emails clients (expéditeur, sujet, sentiment, priorité, action requise). Utilise 3 exemples few-shot pour calibrer le format JSON. Ajoute également une instruction pour gérer l'incertitude si certains champs ne peuvent pas être déterminés.",
    correction: [
      "Les 3 exemples doivent couvrir des cas variés : email positif, plainte urgente, demande d'information.",
      "Le format JSON doit être identique dans les 3 exemples, avec les mêmes clés.",
      "Ajouter dans les exemples des cas où un champ vaut null (ex: action_requise: null pour un email purement informatif).",
      "L'instruction anti-hallucination : 'Pour les champs que tu ne peux pas déterminer avec certitude, utilise null.'",
    ],
  },
  quiz: [
    {
      id: "fewshot-q1",
      question: "Quand le few-shot prompting apporte-t-il le plus de valeur ?",
      options: [
        "Pour toutes les tâches, toujours",
        "Quand le format de sortie est précis et difficile à décrire textuellement",
        "Uniquement pour les classifications binaires",
        "Quand le modèle doit accéder à des données récentes",
      ],
      correctOptionIndex: 1,
      explanation:
        "Le few-shot est surtout utile quand le format de sortie est précis mais difficile à décrire par des règles (JSON custom, style rédactionnel particulier). Pour les tâches simples ou les formats standards, les instructions textuelles suffisent souvent.",
    },
    {
      id: "fewshot-q2",
      question: "Quelle est la meilleure défense contre les hallucinations ?",
      options: [
        "Utiliser Opus au lieu de Sonnet",
        "Demander au modèle d'être 'certain'",
        "Fournir les informations factuelles dans le contexte (RAG/grounding)",
        "Augmenter max_tokens",
      ],
      correctOptionIndex: 2,
      explanation:
        "La meilleure défense est le grounding : fournir les informations factuelles dans le prompt plutôt que de laisser le modèle les extraire de sa mémoire d'entraînement. Le pattern RAG (fournir des documents pertinents dans le contexte) est l'implémentation classique de cette approche.",
    },
  ],
  checklist: [
    { id: "fewshot-c1", text: "Je sais écrire des exemples few-shot cohérents pour calibrer un format de sortie." },
    { id: "fewshot-c2", text: "Je comprends pourquoi le grounding (fournir le contexte factuel) réduit les hallucinations." },
    { id: "fewshot-c3", text: "Je sais demander au modèle d'indiquer son incertitude explicitement." },
    { id: "fewshot-c4", text: "Je comprends le pattern RAG et quand l'utiliser." },
    { id: "fewshot-c5", text: "Je sais quand utiliser des few-shots statiques (system prompt) vs dynamiques (messages)." },
  ],
};
