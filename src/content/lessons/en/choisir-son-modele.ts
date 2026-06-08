import type { LessonContent } from "../types";

export const choisirSonModele: LessonContent = {
  slug: "choisir-son-modele",
  mentalModel:
    "Anthropic's models form a cost/intelligence scale: Haiku for simple and fast tasks, Sonnet for everyday balance, Opus for complex reasoning. The right model is the cheapest one that reliably accomplishes the task.",
  sections: [
    {
      title: "The Claude family: three tiers",
      body: [
        "Anthropic offers three model tiers, each with a distinct quality/price ratio. Haiku 4.5 is the fastest and cheapest ($1/M input tokens), ideal for repetitive tasks or high-volume calls. Sonnet 4.6 provides everyday balance ($3/M tokens), suited for code generation, analysis and writing. Opus 4.8 is the most powerful ($5/M tokens), reserved for deep reasoning and complex multi-step tasks.",
        "A key factor: Opus 4.7 and 4.8 no longer accept the `temperature` or `budget_tokens` parameters. They exclusively use `thinking: {type: 'adaptive'}` for reasoning. Sonnet 4.6 also supports adaptive thinking. Haiku 4.5 does not support thinking.",
        "Available context also varies: Opus and Sonnet 4.6 offer 1M token context. Haiku 4.5 is limited to 200K.",
      ],
    },
    {
      title: "Routing by use case",
      body: [
        "The basic rule: use the cheapest model that reliably succeeds at the task. Test with Sonnet first, drop to Haiku if results are sufficient, move up to Opus only when necessary.",
        "Haiku is best for: text classification, simple structured data extraction, short summaries, FAQ chatbots, high-volume pipelines (processing 10,000 documents). Sonnet is best for: code generation, existing code analysis, long-form writing, complex Q&A, daily use in Claude Code. Opus is best for: multi-step reasoning, ambiguous tasks requiring judgment, long agentic loops, complex research and synthesis.",
        "A common pattern: use Sonnet as the main model and Haiku for repetitive sub-tasks within an agent (checks, reformatting, extraction). Opus is triggered only when a critical step fails with Sonnet.",
      ],
      codeExample: {
        language: "typescript",
        code: `import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

// Haiku for fast classification at scale
async function classifyIntent(text: string) {
  const response = await client.messages.create({
    model: "claude-haiku-4-5",
    max_tokens: 50,
    messages: [
      {
        role: "user",
        content: \`Classify the intent: "\${text}"\nRespond only with: question, command, or complaint.\`,
      },
    ],
  });
  return response.content[0].type === "text" ? response.content[0].text : "";
}

// Sonnet for code generation
async function generateCode(spec: string) {
  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2048,
    thinking: { type: "adaptive" },
    messages: [{ role: "user", content: spec }],
  });
  return response.content;
}

// Opus for complex reasoning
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
      title: "The effort parameter: fine-tune without switching models",
      body: [
        "The `output_config: {effort: 'low' | 'medium' | 'high' | 'max'}` parameter adjusts reasoning depth without switching models. Available on Opus 4.6+, 4.7+, 4.8 and Sonnet 4.6. `max` is reserved for Opus models.",
        "With `effort: 'high'` (default), the model thinks as much as needed. With `effort: 'low'`, it responds faster with fewer thinking tokens — useful for simple sub-tasks in an agent. `effort: 'max'` maximizes quality at higher cost.",
        "On Opus 4.7 and 4.8, `effort: 'xhigh'` is available — between `high` and `max`, it's the recommended setting for most coding and agentic tasks in Claude Code.",
      ],
      codeExample: {
        language: "typescript",
        code: `// Light sub-task in an agent: low effort
const quickCheck = await client.messages.create({
  model: "claude-sonnet-4-6",
  max_tokens: 256,
  output_config: { effort: "low" },
  messages: [{ role: "user", content: "Does this code compile? Answer yes/no." }],
});

// Main task: high effort (default)
const mainTask = await client.messages.create({
  model: "claude-sonnet-4-6",
  max_tokens: 4096,
  thinking: { type: "adaptive" },
  // effort: "high" is the default, no need to specify
  messages: [{ role: "user", content: "Refactor this module following SOLID principles." }],
});`,
      },
    },
  ],
  bestPractices: [
    "Start with Sonnet, drop to Haiku if quality is sufficient, move up to Opus if needed.",
    "Use Haiku for high-volume calls or repetitive sub-tasks in a pipeline.",
    "Enable `thinking: {type: 'adaptive'}` by default on Sonnet 4.6 and Opus for reasoning tasks.",
    "Never send `temperature` to Opus 4.7 or 4.8 — it returns a 400 error.",
    "Measure actual token cost before optimizing — intuition about prices is often wrong.",
  ],
  commonMistakes: [
    "Using Opus for all tasks by default — Sonnet handles 80% of cases at 60% of the cost.",
    "Sending `temperature` to Opus 4.7/4.8 — this parameter was removed and produces a 400 error.",
    "Confusing `budget_tokens` (deprecated on 4.6, removed on 4.7/4.8) with `effort` (the modern replacement).",
    "Ignoring context limits: Haiku 4.5 is limited to 200K tokens, not 1M.",
  ],
  exercise: {
    prompt:
      "You're building a pipeline that processes 5,000 emails per day: (1) detect if the email is spam, (2) if not spam, draft a personalized reply. Which model should you use for each step and why? Write the corresponding TypeScript code.",
    correction: [
      "Step 1 — spam detection: Haiku 4.5. Simple classification task, high volume, no need for complex reasoning. Very cost-effective at scale.",
      "Step 2 — drafting a reply: Sonnet 4.6. Quality text generation, conversation context needed, but no need for Opus-level reasoning.",
      "The code should create two separate functions with Anthropic clients, one using `claude-haiku-4-5` with low max_tokens, the other `claude-sonnet-4-6` with more context.",
    ],
  },
  quiz: [
    {
      id: "modele-q1",
      question: "What parameter replaces `budget_tokens` on Opus 4.7 and 4.8?",
      options: [
        "thinking: {type: 'enabled', budget: N}",
        "thinking: {type: 'adaptive'}",
        "output_config: {max_thinking: N}",
        "temperature: 0",
      ],
      correctOptionIndex: 1,
      explanation:
        "On Opus 4.7 and 4.8, `budget_tokens` has been removed. Adaptive thinking (`thinking: {type: 'adaptive'}`) is the only way to enable reasoning. `temperature` has also been removed on these models.",
    },
    {
      id: "modele-q2",
      question: "For which situation is Haiku 4.5 the best choice?",
      options: [
        "Complex multi-step reasoning on an ambiguous problem",
        "High-volume classification (10,000 documents/day)",
        "Code generation with architectural refactoring",
        "Deep analysis of a 500-page report",
      ],
      correctOptionIndex: 1,
      explanation:
        "Haiku is designed for simple, repetitive, high-volume tasks. Classification is exactly its sweet spot: fast, inexpensive, sufficiently accurate. The other cases require Sonnet or Opus.",
    },
  ],
  checklist: [
    { id: "modele-c1", text: "I know the three Anthropic model tiers and their pricing ranges." },
    { id: "modele-c2", text: "I know that temperature is removed on Opus 4.7 and 4.8." },
    { id: "modele-c3", text: "I understand how to correctly use thinking: {type: 'adaptive'}." },
    { id: "modele-c4", text: "I know how to use output_config: {effort: '...'} to adjust reasoning depth." },
    { id: "modele-c5", text: "I can choose the right model based on task type and volume." },
  ],
};
