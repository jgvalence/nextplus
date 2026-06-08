import type { LessonContent } from "../types";

export const promptCaching: LessonContent = {
  slug: "prompt-caching",
  mentalModel:
    "Le prompt caching permet à Anthropic de stocker une portion de tes messages sur ses serveurs pendant 5 minutes. Les appels suivants qui réutilisent ce préfixe identique lisent depuis le cache au lieu de retraiter les tokens — réduction de coût de 90% sur la partie cachée.",
  sections: [
    {
      title: "Comment fonctionne le prompt caching",
      body: [
        "Quand tu envoies un message avec `cache_control: {type: 'ephemeral'}`, Anthropic traite ce bloc normalement pour la première requête (écriture en cache, coût ×1.25) puis le stocke 5 minutes. Toute requête suivante qui commence par le même préfixe exact trouve les tokens en cache (lecture depuis le cache, coût ×0.1).",
        "Le cache s'applique sur le préfixe : tout ce qui précède le marqueur doit être identique entre les requêtes. Si tu modifies le système prompt ou les premiers messages, le cache est invalidé.",
        "Cas d'usage idéaux : system prompts longs, grandes bases de connaissances chargées en contexte, historique de conversation qui grandit au fil des tours, documents de référence répétés dans plusieurs requêtes.",
      ],
    },
    {
      title: "Mettre en place le cache_control",
      body: [
        "Le marqueur `cache_control: {type: 'ephemeral'}` s'ajoute sur le dernier bloc que tu veux inclure dans le préfixe à cacher. Il peut être placé sur le system prompt, sur un bloc de contenu dans un message, ou sur un outil.",
        "La stratégie la plus commune : mettre le marqueur à la fin du system prompt pour cacher toute la configuration système, puis envoyer les messages utilisateur qui changent à chaque requête sans marqueur.",
        "Vérifier l'utilisation du cache : la réponse API inclut `usage.cache_read_input_tokens` et `usage.cache_creation_input_tokens`. Si `cache_read_input_tokens > 0`, le cache a fonctionné.",
      ],
      codeExample: {
        language: "typescript",
        code: `import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

// System prompt long (ex: documentation de référence, règles métier détaillées)
const longSystemPrompt = \`
Tu es un assistant spécialisé dans Next.js App Router.

[... 2000 tokens de documentation, exemples de code, conventions du projet ...]

Règles importantes :
- Toujours utiliser les Server Components par défaut
- Imports depuis @/components/ui/ pour les primitives shadcn
- Validation Zod côté serveur obligatoire
\`;

async function askWithCache(userQuestion: string) {
  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: [
      {
        type: "text",
        text: longSystemPrompt,
        // Tout ce qui précède ce marqueur sera caché
        cache_control: { type: "ephemeral" },
      },
    ],
    messages: [{ role: "user", content: userQuestion }],
  });

  // Vérifier l'utilisation du cache
  console.log("Cache read tokens:", response.usage.cache_read_input_tokens);
  console.log("Cache write tokens:", response.usage.cache_creation_input_tokens);

  return response.content[0].type === "text" ? response.content[0].text : "";
}

// Premier appel : écriture en cache (coût ×1.25 sur la partie cachée)
await askWithCache("Comment créer un layout partagé ?");

// Deuxième appel dans les 5 minutes : lecture depuis cache (coût ×0.1)
await askWithCache("Comment protéger une route avec auth ?");`,
      },
    },
    {
      title: "Économies réelles et stratégie multi-tours",
      body: [
        "Le calcul est simple : si ton system prompt fait 10 000 tokens et que tu fais 100 appels par heure, le caching réduit le coût de traitement de ces 10 000 tokens de 90% après la première requête. Sur Sonnet 4.6 : 10 000 tokens × $3/1M = $0.03 → avec cache read $0.003 par appel au lieu de $0.03.",
        "Pour les conversations multi-tours (chatbot, agent), cacher l'historique croissant est très efficace. Mets le marqueur de cache sur le dernier message de l'historique stable, juste avant le nouveau message de l'utilisateur.",
        "Limite du TTL : le cache expire après 5 minutes d'inactivité. Pour les applications avec des pics d'usage espacés, le cache peut expirer entre les requêtes. Dans ce cas, le gain est moins prévisible.",
      ],
      codeExample: {
        language: "typescript",
        code: `// Cache sur un historique de conversation croissant
async function continueConversation(
  history: Anthropic.MessageParam[],
  newMessage: string
) {
  // Cacher tout l'historique sauf le dernier message
  const cachedHistory: Anthropic.MessageParam[] = history.map((msg, index) => {
    if (index === history.length - 1) {
      // Marquer le dernier message de l'historique comme point de cache
      return {
        ...msg,
        content: [
          {
            type: "text" as const,
            text: typeof msg.content === "string" ? msg.content : JSON.stringify(msg.content),
            cache_control: { type: "ephemeral" as const },
          },
        ],
      };
    }
    return msg;
  });

  return client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2048,
    messages: [
      ...cachedHistory,
      { role: "user", content: newMessage },
    ],
  });
}`,
      },
    },
  ],
  bestPractices: [
    "Placer le marqueur de cache sur le system prompt pour toutes les applications avec un prompt système stable.",
    "Vérifier `usage.cache_read_input_tokens` dans les réponses pour confirmer que le cache est utilisé.",
    "Regrouper les requêtes dans une fenêtre de 5 minutes pour maximiser les hits de cache.",
    "Cacher les documents de référence et bases de connaissances chargés en contexte, pas les données dynamiques.",
    "Calculer le ROI : le caching n'est rentable que si tu fais au moins 2 requêtes dans la fenêtre TTL.",
  ],
  commonMistakes: [
    "Modifier le préfixe caché entre les requêtes — même un caractère différent invalide le cache.",
    "Oublier que le premier appel coûte ×1.25 (écriture) — le cache est rentable à partir du deuxième appel.",
    "Mettre le marqueur de cache après des données dynamiques qui changent à chaque requête.",
    "Supposer que le cache persiste plus de 5 minutes — prévoir la re-création du cache dans les applications à faible trafic.",
  ],
  exercise: {
    prompt:
      "Tu as une application de Q&A sur une documentation de 5 000 tokens qui reçoit 50 questions par heure. Calcule l'économie mensuelle avec prompt caching sur Sonnet 4.6 ($3/1M tokens entrée, cache read $0.30/1M). Puis écris le code TypeScript qui implémente le caching sur ce système prompt.",
    correction: [
      "Sans cache : 50 req/h × 5000 tokens × $3/1M = $0.75/h → $540/mois",
      "Avec cache : 1 écriture/h × 5000 × $3.75/1M + 49 lectures × 5000 × $0.30/1M ≈ $0.0188 + $0.0735 = $0.092/h → $66/mois. Économie : ~88%.",
      "Le code TypeScript doit passer system comme un tableau avec un objet ayant `type: 'text'`, le texte du prompt, et `cache_control: {type: 'ephemeral'}`.",
    ],
  },
  quiz: [
    {
      id: "cache-q1",
      question: "Combien de temps dure un cache ephemeral Anthropic ?",
      options: ["30 secondes", "5 minutes", "1 heure", "24 heures"],
      correctOptionIndex: 1,
      explanation:
        "Le cache ephemeral dure 5 minutes (TTL = 5 min). Après ce délai sans requête réutilisant ce cache, il est invalidé et le prochain appel devra recréer le cache (coût d'écriture ×1.25).",
    },
    {
      id: "cache-q2",
      question: "Quel est le coût de lecture depuis le cache comparé à un token normal sur les modèles Anthropic ?",
      options: ["Même coût", "Réduit de 50%", "Réduit de 90% (×0.1)", "Gratuit"],
      correctOptionIndex: 2,
      explanation:
        "La lecture depuis le cache coûte ×0.1 (soit 90% moins cher) qu'un token traité normalement. L'écriture en cache coûte ×1.25. La rentabilité commence dès le deuxième appel qui réutilise le même préfixe.",
    },
  ],
  checklist: [
    { id: "cache-c1", text: "Je comprends le principe du prompt caching : écriture (×1.25) puis lecture (×0.1)." },
    { id: "cache-c2", text: "Je sais ajouter cache_control: {type: 'ephemeral'} sur un system prompt ou un message." },
    { id: "cache-c3", text: "Je sais vérifier l'utilisation du cache via usage.cache_read_input_tokens." },
    { id: "cache-c4", text: "Je comprends pourquoi le préfixe doit être identique pour bénéficier du cache." },
    { id: "cache-c5", text: "Je peux calculer le ROI du prompt caching pour mon cas d'usage." },
  ],
};
