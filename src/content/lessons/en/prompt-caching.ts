import type { LessonContent } from "../types";

export const promptCaching: LessonContent = {
  slug: "prompt-caching",
  mentalModel:
    "Prompt caching lets Anthropic store a portion of your messages on their servers for 5 minutes. Subsequent calls that reuse that exact prefix read from cache instead of reprocessing the tokens — 90% cost reduction on the cached portion.",
  sections: [
    {
      title: "How prompt caching works",
      body: [
        "When you send a message with `cache_control: {type: 'ephemeral'}`, Anthropic processes that block normally for the first request (cache write, cost ×1.25) then stores it for 5 minutes. Any subsequent request that starts with the exact same prefix finds those tokens in cache (cache read, cost ×0.1).",
        "The cache applies to the prefix: everything before the marker must be identical between requests. If you modify the system prompt or earlier messages, the cache is invalidated.",
        "Ideal use cases: long system prompts, large knowledge bases loaded into context, conversation history growing over turns, reference documents repeated across multiple requests.",
      ],
    },
    {
      title: "Setting up cache_control",
      body: [
        "The `cache_control: {type: 'ephemeral'}` marker is added to the last block you want to include in the cached prefix. It can be placed on the system prompt, on a content block within a message, or on a tool.",
        "The most common strategy: put the marker at the end of the system prompt to cache all the system configuration, then send user messages that change with each request without a marker.",
        "Verify cache usage: the API response includes `usage.cache_read_input_tokens` and `usage.cache_creation_input_tokens`. If `cache_read_input_tokens > 0`, the cache worked.",
      ],
      codeExample: {
        language: "typescript",
        code: `import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

// Long system prompt (e.g.: reference documentation, detailed business rules)
const longSystemPrompt = \`
You are an assistant specialized in Next.js App Router.

[... 2000 tokens of documentation, code examples, project conventions ...]

Important rules:
- Always use Server Components by default
- Imports from @/components/ui/ for shadcn primitives
- Server-side Zod validation is mandatory
\`;

async function askWithCache(userQuestion: string) {
  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: [
      {
        type: "text",
        text: longSystemPrompt,
        // Everything before this marker will be cached
        cache_control: { type: "ephemeral" },
      },
    ],
    messages: [{ role: "user", content: userQuestion }],
  });

  // Verify cache usage
  console.log("Cache read tokens:", response.usage.cache_read_input_tokens);
  console.log("Cache write tokens:", response.usage.cache_creation_input_tokens);

  return response.content[0].type === "text" ? response.content[0].text : "";
}

// First call: cache write (cost ×1.25 on cached portion)
await askWithCache("How do I create a shared layout?");

// Second call within 5 minutes: cache read (cost ×0.1)
await askWithCache("How do I protect a route with auth?");`,
      },
    },
    {
      title: "Real savings and multi-turn strategy",
      body: [
        "The math is simple: if your system prompt is 10,000 tokens and you make 100 calls per hour, caching reduces the cost of processing those 10,000 tokens by 90% after the first request. On Sonnet 4.6: 10,000 tokens × $3/1M = $0.03 → with cache read $0.003 per call instead of $0.03.",
        "For multi-turn conversations (chatbot, agent), caching growing history is very effective. Put the cache marker on the last message of the stable history, just before the new user message.",
        "TTL limit: the cache expires after 5 minutes of inactivity. For applications with spaced usage peaks, the cache may expire between requests. In that case, the gain is less predictable.",
      ],
      codeExample: {
        language: "typescript",
        code: `// Cache on growing conversation history
async function continueConversation(
  history: Anthropic.MessageParam[],
  newMessage: string
) {
  // Cache all history except the last message
  const cachedHistory: Anthropic.MessageParam[] = history.map((msg, index) => {
    if (index === history.length - 1) {
      // Mark the last history message as cache point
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
    "Place the cache marker on the system prompt for all applications with a stable system prompt.",
    "Check `usage.cache_read_input_tokens` in responses to confirm cache is being used.",
    "Cluster requests within a 5-minute window to maximize cache hits.",
    "Cache reference documents and knowledge bases loaded into context, not dynamic data.",
    "Calculate the ROI: caching is only profitable if you make at least 2 requests within the TTL window.",
  ],
  commonMistakes: [
    "Modifying the cached prefix between requests — even one different character invalidates the cache.",
    "Forgetting that the first call costs ×1.25 (write) — the cache pays off from the second call onward.",
    "Placing the cache marker after dynamic data that changes with each request.",
    "Assuming the cache persists more than 5 minutes — plan for cache re-creation in low-traffic applications.",
  ],
  exercise: {
    prompt:
      "You have a Q&A application over a 5,000-token documentation that receives 50 questions per hour. Calculate the monthly savings with prompt caching on Sonnet 4.6 ($3/1M input tokens, cache read $0.30/1M). Then write the TypeScript code that implements caching on this system prompt.",
    correction: [
      "Without cache: 50 req/h × 5000 tokens × $3/1M = $0.75/h → $540/month",
      "With cache: 1 write/h × 5000 × $3.75/1M + 49 reads × 5000 × $0.30/1M ≈ $0.0188 + $0.0735 = $0.092/h → $66/month. Savings: ~88%.",
      "The TypeScript code must pass system as an array with an object having `type: 'text'`, the prompt text, and `cache_control: {type: 'ephemeral'}`.",
    ],
  },
  quiz: [
    {
      id: "cache-q1",
      question: "How long does an Anthropic ephemeral cache last?",
      options: ["30 seconds", "5 minutes", "1 hour", "24 hours"],
      correctOptionIndex: 1,
      explanation:
        "The ephemeral cache lasts 5 minutes (TTL = 5 min). After this delay with no request reusing this cache, it is invalidated and the next call must recreate the cache (write cost ×1.25).",
    },
    {
      id: "cache-q2",
      question: "What is the cache read cost compared to a normal token on Anthropic models?",
      options: ["Same cost", "50% cheaper", "90% cheaper (×0.1)", "Free"],
      correctOptionIndex: 2,
      explanation:
        "Reading from cache costs ×0.1 (90% cheaper) than a normally processed token. Writing to cache costs ×1.25. The break-even point is the second call that reuses the same prefix.",
    },
  ],
  checklist: [
    { id: "cache-c1", text: "I understand the prompt caching principle: write (×1.25) then read (×0.1)." },
    { id: "cache-c2", text: "I know how to add cache_control: {type: 'ephemeral'} to a system prompt or message." },
    { id: "cache-c3", text: "I know how to verify cache usage via usage.cache_read_input_tokens." },
    { id: "cache-c4", text: "I understand why the prefix must be identical to benefit from cache." },
    { id: "cache-c5", text: "I can calculate the ROI of prompt caching for my use case." },
  ],
};
