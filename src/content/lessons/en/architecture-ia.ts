import type { LessonContent } from "../types";

export const architectureIa: LessonContent = {
  slug: "architecture-ia",
  mentalModel:
    "An AI system is a pipeline: input → LLM → output. Tools, context and memory are extensions of this pipeline. Understanding these components allows you to design reliable, predictable systems.",
  sections: [
    {
      title: "The four fundamental components",
      body: [
        "Every AI system breaks down into four elements: the LLM (the reasoning), tools (the action capabilities), context (short-term memory) and long-term memory (persistence between sessions).",
        "The LLM only predicts tokens. The combination with the other three components is what makes it useful in a real product.",
      ],
    },
    {
      title: "The LLM — the reasoning engine",
      body: [
        "The LLM receives text (the prompt) and produces text (the completion). It has no memory between calls — each call is stateless. Everything it knows comes from the context passed to it.",
        "Models differ in their context window (how many tokens they can read), their speed and their reasoning capabilities. Claude Sonnet and Opus are optimized for complex tasks; Haiku for speed and cost.",
        "An LLM is not a search engine. It doesn't 'know', it predicts. For recent facts or private data, you need to inject that information via tools or context.",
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
      content: "Explain the difference between a Server Component and a Client Component.",
    },
  ],
});

console.log(message.content[0].text);`,
      },
    },
    {
      title: "Tools — extending capabilities",
      body: [
        "Tools allow the LLM to act on the world: read a file, call an API, write to a database. The LLM decides when to use a tool and with what arguments — the host (your code) actually executes the tool.",
        "Claude Code uses tools like Read, Edit, Bash, WebSearch. In an application, you define your own tools with a name, a description and a JSON schema for parameters.",
        "The quality of a tool's description is critical — it's what the LLM reads to decide whether to use it. A vague description produces unpredictable calls.",
      ],
      codeExample: {
        language: "typescript",
        code: `const tools: Anthropic.Tool[] = [
  {
    name: "get_lesson_progress",
    description:
      "Retrieves a user's progress on a given lesson. Call this tool when the user asks about their advancement.",
    input_schema: {
      type: "object",
      properties: {
        lessonSlug: {
          type: "string",
          description: "The unique slug of the lesson (e.g. 'app-router-introduction')",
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
  messages: [{ role: "user", content: "Where am I on the App Router lesson?" }],
});`,
      },
    },
    {
      title: "Context — short-term memory",
      body: [
        "The context window is everything the LLM can read during a call: the system prompt, conversation history, tool results, injected documents. It is limited in tokens.",
        "Every token in context has a cost: in latency, money, and reasoning quality (LLMs perform worse when context is saturated).",
        "Context management is one of the key skills in AI engineering. Inject what's relevant, not everything. Prompt caching (available in the Anthropic API) avoids repaying for static parts of the context on every call.",
      ],
    },
    {
      title: "Long-term memory — persistence",
      body: [
        "The LLM has no memory between calls. For a system to 'remember', you need to store information externally (database, files, vector store) and re-inject it at the right moment.",
        "There are several strategies: episodic memory (conversation history), semantic memory (facts, via RAG with embeddings), and procedural memory (instructions, via system prompt or CLAUDE.md files).",
        "Claude Code uses CLAUDE.md files as procedural memory — project rules and conventions persist between conversations.",
      ],
    },
  ],
  bestPractices: [
    "Keep the system prompt short and focused — it's read on every call.",
    "Use prompt caching for expensive static parts (documentation, long examples).",
    "Describe tools precisely — the LLM relies on the description to decide whether to use them.",
    "Don't confuse short-term memory (context) and long-term memory (external storage).",
    "Monitor token usage — it's both a cost and a quality signal.",
  ],
  commonMistakes: [
    "Injecting too much information into context — a saturated context degrades reasoning quality.",
    "Confusing the LLM with a search engine — it doesn't know recent data without injection.",
    "Neglecting tool descriptions — a vague description produces unpredictable calls.",
    "Forgetting that every call is stateless — 'memory' always comes from context or storage.",
  ],
  exercise: {
    prompt:
      "Sketch (in text) the architecture of an agent that answers user questions about their codebase. Identify: the LLM used, the necessary tools, what goes in context, and what must be persisted in storage.",
    correction: [
      "LLM: Claude Sonnet — good speed/reasoning balance for code understanding.",
      "Tools: ReadFile (read a source file), SearchCode (find a symbol), RunTests (run the tests), ListFiles (list structure).",
      "Context: the most relevant files for the question + current conversation history.",
      "Persistence: results of important searches, summaries of already analyzed files, user preferences.",
    ],
  },
  quiz: [
    {
      id: "arch-ia-q1",
      question: "An LLM is stateless. What does this mean in practice?",
      options: [
        "It cannot execute code",
        "It has no memory between two distinct calls",
        "It cannot use tools",
        "It forgets tokens beyond 1000",
      ],
      correctOptionIndex: 1,
      explanation:
        "Each API call is independent. The LLM knows nothing about what happened before, unless you explicitly pass that information in the context.",
    },
    {
      id: "arch-ia-q2",
      question: "Who actually executes a tool when the LLM decides to use it?",
      options: [
        "The LLM itself",
        "The Anthropic server",
        "The host code (your application)",
        "The user's browser",
      ],
      correctOptionIndex: 2,
      explanation:
        "The LLM decides when and how to call the tool, but it's always your code that executes the actual call and returns the result to the LLM.",
    },
  ],
  checklist: [
    { id: "arch-ia-1", text: "I understand the 4 fundamental components of an AI system." },
    { id: "arch-ia-2", text: "I know what 'stateless' means for an LLM." },
    { id: "arch-ia-3", text: "I understand the difference between context and long-term memory." },
    { id: "arch-ia-4", text: "I know how to define a tool with a name, description and schema." },
    { id: "arch-ia-5", text: "I understand why a saturated context degrades performance." },
  ],
};
