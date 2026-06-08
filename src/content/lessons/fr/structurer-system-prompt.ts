import type { LessonContent } from "../types";

export const structurerSystemPrompt: LessonContent = {
  slug: "structurer-system-prompt",
  mentalModel:
    "Un system prompt est un contrat entre toi et le modèle. Il définit la personnalité, le contexte, les règles et les exemples. Structuré avec des balises XML, il est plus facile à maintenir et le modèle le suit mieux qu'un bloc de texte brut.",
  sections: [
    {
      title: "Pourquoi le system prompt existe",
      body: [
        "Le system prompt est le premier message envoyé au modèle avant toute interaction avec l'utilisateur. Il établit le 'persona' : qui est le modèle, ce qu'il peut faire, ce qu'il ne doit pas faire. C'est l'endroit pour donner du contexte stable qui ne changera pas d'une requête à l'autre.",
        "Sans system prompt structuré, le modèle improvise. Avec un bon system prompt, les réponses sont cohérentes, prévisibles, et adaptées à ton cas d'usage spécifique.",
        "Attention au changement de style sur Claude 4.x : les formulations agressives du type 'CRITICAL: YOU MUST ALWAYS' sont contre-productives. Claude 4.x répond mieux à des instructions claires et directes formulées normalement. Inutile de crier.",
      ],
    },
    {
      title: "Les balises XML pour structurer",
      body: [
        "Anthropic recommande les balises XML pour séparer les sections d'un system prompt complexe. Elles délimitent clairement les blocs et réduisent les ambiguïtés. Le modèle comprend intuitivement `<context>`, `<instructions>`, `<examples>`, `<rules>`.",
        "Structure recommandée : `<context>` pour le rôle et le contexte métier, `<instructions>` pour le comportement attendu, `<rules>` pour les contraintes non-négociables, `<examples>` pour les illustrations de format ou de style.",
        "Pour les tâches simples, une prose claire suffit. Les balises XML apportent une valeur réelle quand le system prompt dépasse 200 tokens ou contient plusieurs sections distinctes.",
      ],
      codeExample: {
        language: "typescript",
        code: `import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const systemPrompt = \`
<context>
Tu es l'assistant IA de NextPlus, une plateforme d'apprentissage Next.js.
Tu réponds aux questions des développeurs qui apprennent Next.js App Router.
Le niveau moyen des utilisateurs est intermédiaire : ils connaissent React mais découvrent Next.js.
</context>

<instructions>
- Réponds en français sauf si l'utilisateur écrit en anglais.
- Donne des exemples de code concrets dans chaque réponse technique.
- Si la question porte sur les Server Components, explique toujours la distinction "par défaut serveur".
- Limite tes réponses à 300 mots maximum pour rester actionnable.
</instructions>

<rules>
- Ne génère jamais de code qui utilise les anciennes APIs Next.js (pages/ router, getServerSideProps).
- Ne recommande pas de bibliothèques non listées dans le design system du projet.
</rules>

<examples>
Question : "Comment protéger une route ?"
Réponse : "Utilise middleware.ts à la racine du projet avec un matcher sur les routes protégées..."
</examples>
\`;

const response = await client.messages.create({
  model: "claude-sonnet-4-6",
  max_tokens: 1024,
  system: systemPrompt,
  messages: [
    { role: "user", content: "Comment afficher des données de base de données dans un Server Component ?" },
  ],
});`,
      },
    },
    {
      title: "Séparer contexte, instructions et exemples",
      body: [
        "Le contexte donne au modèle une compréhension de la situation sans lui dire quoi faire. Les instructions lui disent comment se comporter. Les exemples montrent le résultat attendu. Cette séparation est importante : mélanger les trois crée de la confusion.",
        "Les exemples dans le system prompt sont des few-shots statiques — ils calibrent le style et le format de toutes les réponses. Pour des tâches très précises (extraction JSON, formatage spécifique), quelques exemples dans le system prompt valent mieux que 200 tokens d'instructions.",
        "Règle pratique : si tu passes plus de 10 minutes à ajuster des instructions textuelles sans résultat, ajoute un exemple. Le modèle apprend beaucoup plus vite par l'exemple que par la règle.",
      ],
      codeExample: {
        language: "typescript",
        code: `// Extraction JSON avec few-shots dans le system prompt
const extractionSystem = \`
<task>
Extrais les informations de contact depuis un texte brut et retourne du JSON valide.
</task>

<format>
{
  "name": "string",
  "email": "string | null",
  "phone": "string | null"
}
</format>

<examples>
Input: "Contactez Marie Dupont au 06 12 34 56 78 ou par mail à marie@example.com"
Output: {"name": "Marie Dupont", "email": "marie@example.com", "phone": "06 12 34 56 78"}

Input: "Appelez notre service client"
Output: {"name": null, "email": null, "phone": null}
</examples>
\`;

const result = await client.messages.create({
  model: "claude-sonnet-4-6",
  max_tokens: 256,
  system: extractionSystem,
  messages: [
    { role: "user", content: "Réservation confirmée pour Jean Martin, joignable au 07 98 76 54 32" },
  ],
});`,
      },
    },
  ],
  bestPractices: [
    "Utiliser des balises XML pour tout system prompt de plus de 200 tokens ou avec plusieurs sections.",
    "Séparer clairement le contexte (qui tu es) des instructions (comment te comporter) des règles (limites strictes).",
    "Préférer les exemples concrets aux instructions abstraites pour définir le format de sortie.",
    "Écrire les instructions normalement — les formulations agressives CRITICAL/MUST sont contre-productives sur Claude 4.x.",
    "Tester le system prompt avec des cas limites pour vérifier que les règles sont bien comprises.",
  ],
  commonMistakes: [
    "Utiliser des formulations agressives ('CRITICAL: YOU MUST ALWAYS') — inefficace et parfois contre-productif sur Claude 4.x.",
    "Mélanger le contexte, les instructions et les exemples dans un bloc de texte continu.",
    "Mettre des informations dynamiques dans le system prompt — utilise les messages utilisateur à la place.",
    "Écrire des instructions négatives sans alternatives ('Ne fais pas X') sans dire ce qu'il faut faire à la place.",
  ],
  exercise: {
    prompt:
      "Écris un system prompt structuré avec des balises XML pour un assistant qui aide à reviewer du code Next.js. Il doit : (1) donner son avis sur la structure du composant, (2) vérifier que les bonnes pratiques Server/Client sont respectées, (3) suggérer des améliorations concrètes. Inclure au moins un exemple de review.",
    correction: [
      "Le system prompt doit avoir au minimum 3 balises : <context> avec le rôle de reviewer, <instructions> avec les 3 tâches listées, <examples> avec un exemple de code + review.",
      "<context> : 'Tu es un expert Next.js App Router chargé de reviewer du code...'",
      "<instructions> : liste les 3 comportements attendus de façon directe, sans formulations agressives.",
      "<examples> : un composant simple avec sa review structurée (structure ✓, Server/Client ✓, suggestions).",
    ],
  },
  quiz: [
    {
      id: "sysprompt-q1",
      question: "Quelle formulation est recommandée sur Claude 4.x pour les règles importantes ?",
      options: [
        "CRITICAL: YOU MUST ALWAYS...",
        "IMPORTANT!!: Never...",
        "Règle directe et claire sans emphase artificielle",
        "⚠️ ATTENTION : sous aucun prétexte...",
      ],
      correctOptionIndex: 2,
      explanation:
        "Sur Claude 4.x, les formulations agressives avec majuscules et exclamations sont contre-productives. Le modèle répond mieux à des instructions claires et directes formulées normalement.",
    },
    {
      id: "sysprompt-q2",
      question: "Quand les balises XML apportent-elles le plus de valeur dans un system prompt ?",
      options: [
        "Toujours, même pour les instructions courtes",
        "Jamais — la prose claire est toujours suffisante",
        "Quand le prompt dépasse ~200 tokens ou contient plusieurs sections distinctes",
        "Uniquement pour les tâches d'extraction JSON",
      ],
      correctOptionIndex: 2,
      explanation:
        "Pour les tâches simples, la prose claire suffit. Les balises XML apportent une vraie valeur quand le system prompt est long ou contient des sections distinctes (contexte, instructions, règles, exemples) qui doivent être clairement séparées.",
    },
  ],
  checklist: [
    { id: "sysprompt-c1", text: "Je comprends la différence entre contexte, instructions, règles et exemples dans un system prompt." },
    { id: "sysprompt-c2", text: "Je sais structurer un system prompt avec des balises XML." },
    { id: "sysprompt-c3", text: "Je n'utilise pas de formulations agressives (CRITICAL, MUST) dans mes prompts." },
    { id: "sysprompt-c4", text: "Je sais quand utiliser des few-shots dans le system prompt vs dans les messages." },
    { id: "sysprompt-c5", text: "Je sépare les informations statiques (system prompt) des informations dynamiques (messages)." },
  ],
};
