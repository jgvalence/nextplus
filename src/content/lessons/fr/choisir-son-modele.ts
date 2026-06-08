import type { LessonContent } from "../types";

export const choisirSonModele: LessonContent = {
  slug: "choisir-son-modele",
  mentalModel:
    "Les modèles Anthropic forment une échelle coût/intelligence : Haiku pour les tâches simples et rapides, Sonnet pour l'équilibre quotidien, Opus pour les raisonnements complexes. Le bon modèle, c'est le moins cher qui accomplit la tâche de façon fiable.",
  sections: [
    {
      title: "La famille Claude : trois niveaux",
      body: [
        "Anthropic propose trois niveaux de modèles, chacun avec un rapport qualité/prix distinct. Haiku 4.5 est le plus rapide et le moins cher ($1/M tokens en entrée), idéal pour les tâches répétitives ou les appels en volume. Sonnet 4.6 offre l'équilibre quotidien ($3/M tokens), adapté à la génération de code, l'analyse et la rédaction. Opus 4.8 est le plus puissant ($5/M tokens), réservé aux raisonnements profonds et aux tâches multi-étapes complexes.",
        "Un facteur clé : Opus 4.7 et 4.8 n'acceptent plus le paramètre `temperature` ni `budget_tokens`. Ils utilisent exclusivement `thinking: {type: 'adaptive'}` pour le raisonnement. Sonnet 4.6 supporte aussi le thinking adaptatif. Haiku 4.5 ne supporte pas le thinking.",
        "Le contexte disponible varie aussi : Opus et Sonnet 4.6 offrent 1M de tokens de contexte. Haiku 4.5 est limité à 200K.",
      ],
    },
    {
      title: "Routing par cas d'usage",
      body: [
        "La règle de base : utiliser le modèle le moins cher qui réussit la tâche de façon fiable. Tester d'abord avec Sonnet, descendre vers Haiku si les résultats sont suffisants, monter vers Opus seulement si nécessaire.",
        "Haiku convient pour : classification de texte, extraction de données structurées simples, résumés courts, chatbots FAQ, pipelines en volume (traiter 10 000 documents). Sonnet convient pour : génération de code, analyse de code existant, rédaction longue, questions-réponses complexes, usage quotidien dans Claude Code. Opus convient pour : raisonnement en plusieurs étapes, tâches ambiguës nécessitant jugement, agentic loops longues, recherche et synthèse complexe.",
        "Un pattern courant : utiliser Sonnet comme modèle principal et Haiku pour les sous-tâches répétitives dans un agent (vérifications, reformatage, extraction). Opus est déclenché seulement quand une étape critique échoue avec Sonnet.",
      ],
      codeExample: {
        language: "typescript",
        code: `import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

// Haiku pour une classification rapide en volume
async function classifyIntent(text: string) {
  const response = await client.messages.create({
    model: "claude-haiku-4-5",
    max_tokens: 50,
    messages: [
      {
        role: "user",
        content: \`Classifie l'intention : "\${text}"\nRéponds uniquement par : question, commande ou plainte.\`,
      },
    ],
  });
  return response.content[0].type === "text" ? response.content[0].text : "";
}

// Sonnet pour la génération de code
async function generateCode(spec: string) {
  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2048,
    thinking: { type: "adaptive" },
    messages: [{ role: "user", content: spec }],
  });
  return response.content;
}

// Opus pour un raisonnement complexe
async function complexReasoning(problem: string) {
  const response = await client.messages.create({
    model: "claude-opus-4-8",
    max_tokens: 8192,
    thinking: { type: "adaptive" },
    output_config: { effort: "high" },
    messages: [{ role: "user", content: problem }],
  });
  return response.content;
}`,
      },
    },
    {
      title: "Paramètre effort : affiner sans changer de modèle",
      body: [
        "Le paramètre `output_config: {effort: 'low' | 'medium' | 'high' | 'max'}` ajuste la profondeur de réflexion sans changer de modèle. Il est disponible sur Opus 4.6+, Opus 4.7+, Opus 4.8 et Sonnet 4.6. `max` est réservé aux modèles Opus.",
        "Avec `effort: 'high'` (défaut), le modèle pense autant que nécessaire. Avec `effort: 'low'`, il répond plus vite avec moins de token de réflexion — utile pour des sous-tâches simples dans un agent. `effort: 'max'` maximise la qualité au prix d'un coût plus élevé.",
        "Sur Opus 4.7 et 4.8, `effort: 'xhigh'` est disponible — entre `high` et `max`, c'est le réglage recommandé pour la plupart des tâches de codage et d'agents dans Claude Code.",
      ],
      codeExample: {
        language: "typescript",
        code: `// Sous-tâche légère dans un agent : effort low
const quickCheck = await client.messages.create({
  model: "claude-sonnet-4-6",
  max_tokens: 256,
  output_config: { effort: "low" },
  messages: [{ role: "user", content: "Ce code compile-t-il ? Réponds oui/non." }],
});

// Tâche principale : effort high (défaut)
const mainTask = await client.messages.create({
  model: "claude-sonnet-4-6",
  max_tokens: 4096,
  thinking: { type: "adaptive" },
  // effort: "high" est le défaut, pas besoin de le spécifier
  messages: [{ role: "user", content: "Refactorise ce module en suivant les principes SOLID." }],
});`,
      },
    },
  ],
  bestPractices: [
    "Commencer avec Sonnet, descendre vers Haiku si la qualité est suffisante, monter vers Opus si nécessaire.",
    "Utiliser Haiku pour les appels en volume ou les sous-tâches répétitives dans un pipeline.",
    "Activer `thinking: {type: 'adaptive'}` par défaut sur Sonnet 4.6 et Opus pour les tâches de raisonnement.",
    "Ne jamais envoyer `temperature` à Opus 4.7 ou 4.8 — cela renvoie une erreur 400.",
    "Mesurer le coût réel en tokens avant d'optimiser — l'instinct sur les prix est souvent erroné.",
  ],
  commonMistakes: [
    "Utiliser Opus pour toutes les tâches par défaut — Sonnet résout 80% des cas à 60% du coût.",
    "Envoyer `temperature` à Opus 4.7/4.8 — ce paramètre a été supprimé et produit une erreur 400.",
    "Confondre `budget_tokens` (déprécié sur 4.6, supprimé sur 4.7/4.8) avec `effort` (le remplaçant moderne).",
    "Ignorer les limites de contexte : Haiku 4.5 est limité à 200K tokens, pas 1M.",
  ],
  exercise: {
    prompt:
      "Tu construis un pipeline qui traite 5 000 emails par jour : (1) détecter si l'email est un spam, (2) si ce n'est pas un spam, rédiger une réponse personnalisée. Quel modèle utiliser pour chaque étape et pourquoi ? Écris le code TypeScript correspondant.",
    correction: [
      "Étape 1 — détection spam : Haiku 4.5. Tâche simple de classification, volume élevé, pas besoin de raisonnement complexe. Très économique à l'échelle.",
      "Étape 2 — rédaction de réponse : Sonnet 4.6. Génération de texte de qualité, contexte de conversation nécessaire, mais pas besoin du raisonnement Opus.",
      "Le code devrait créer deux fonctions séparées avec des clients Anthropic, l'une utilisant `claude-haiku-4-5` avec peu de max_tokens, l'autre `claude-sonnet-4-6` avec plus de contexte.",
    ],
  },
  quiz: [
    {
      id: "modele-q1",
      question: "Quel paramètre remplace `budget_tokens` sur Opus 4.7 et 4.8 ?",
      options: [
        "thinking: {type: 'enabled', budget: N}",
        "thinking: {type: 'adaptive'}",
        "output_config: {max_thinking: N}",
        "temperature: 0",
      ],
      correctOptionIndex: 1,
      explanation:
        "Sur Opus 4.7 et 4.8, `budget_tokens` a été supprimé. Le thinking adaptatif (`thinking: {type: 'adaptive'}`) est la seule façon d'activer le raisonnement. `temperature` a également été supprimé sur ces modèles.",
    },
    {
      id: "modele-q2",
      question: "Pour quelle situation Haiku 4.5 est-il le meilleur choix ?",
      options: [
        "Raisonnement multi-étapes complexe sur un problème ambigu",
        "Classification en volume (10 000 documents/jour)",
        "Génération de code avec refactorisation architecturale",
        "Analyse approfondie d'un rapport de 500 pages",
      ],
      correctOptionIndex: 1,
      explanation:
        "Haiku est conçu pour les tâches simples et répétitives à fort volume. La classification est exactement son point fort : rapide, peu coûteux, suffisamment précis. Les autres cas nécessitent Sonnet ou Opus.",
    },
  ],
  checklist: [
    { id: "modele-c1", text: "Je connais les trois niveaux de modèles Anthropic et leur fourchette de prix." },
    { id: "modele-c2", text: "Je sais que temperature est supprimé sur Opus 4.7 et 4.8." },
    { id: "modele-c3", text: "Je comprends comment utiliser thinking: {type: 'adaptive'} correctement." },
    { id: "modele-c4", text: "Je sais utiliser output_config: {effort: '...'} pour ajuster la profondeur de réflexion." },
    { id: "modele-c5", text: "Je peux choisir le bon modèle en fonction du type de tâche et du volume." },
  ],
};
