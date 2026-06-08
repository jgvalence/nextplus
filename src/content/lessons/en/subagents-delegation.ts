import type { LessonContent } from "../types";

export const subagentsDelegation: LessonContent = {
  slug: "subagents-delegation",
  mentalModel:
    "A subagent is a child agent launched by a parent agent to handle an independent sub-task. The parent delegates, the child executes and returns a result. This pattern enables parallelism and better context isolation — but each subagent pays the cost of a fresh context window.",
  sections: [
    {
      title: "Why delegate to subagents",
      body: [
        "A single agent performing all steps of a complex task quickly accumulates thousands of tokens in its context window. After 50,000 tokens, each call becomes expensive and the model may start 'forgetting' information from early in the context.",
        "Subagents solve this problem: the main agent (orchestrator) breaks the task into independent sub-tasks, launches a subagent for each with minimal context, collects the results, and synthesizes. Each subagent starts with a clean window.",
        "Another advantage: parallelism. Subagents handling independent tasks can be launched simultaneously with `Promise.all`, reducing total latency from several minutes to a few seconds.",
      ],
    },
    {
      title: "When to delegate: the decision rule",
      body: [
        "Delegating to a subagent has a cost: recreating a context, paying the system prompt again, and managing communication between parent and child. This cost is only justified if the sub-task is substantial and independent enough.",
        "Delegate when: the sub-task can be clearly specified with a standalone instruction, it doesn't depend on the parent agent's current context (or that context can be summarized in few tokens), it is parallelizable with other sub-tasks.",
        "Don't delegate when: the sub-task is simple (a few lines of code, a single query), it requires access to the parent agent's entire context, or when there would be so many subagents that the overhead outweighs the benefit.",
      ],
      codeExample: {
        language: "typescript",
        code: `import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

// A subagent handles an isolated task
async function runSubagent(task: string, context: string): Promise<string> {
  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2048,
    thinking: { type: "adaptive" },
    output_config: { effort: "low" }, // reduced effort for simple sub-tasks
    system: "You are a specialized agent. Complete the given task and return only the result, without explanation.",
    messages: [
      {
        role: "user",
        content: \`Context: \${context}\\n\\nTask: \${task}\`,
      },
    ],
  });

  const text = response.content.find((b) => b.type === "text");
  return text?.type === "text" ? text.text : "";
}

// Orchestrator that delegates in parallel
async function orchestrate(codebase: string) {
  const tasks = [
    {
      task: "Identify the 3 most critical security issues.",
      context: codebase,
    },
    {
      task: "List the top 5 refactoring opportunities.",
      context: codebase,
    },
    {
      task: "Assess test coverage and list the gaps.",
      context: codebase,
    },
  ];

  // Launch all 3 subagents in parallel
  const results = await Promise.all(
    tasks.map(({ task, context }) => runSubagent(task, context))
  );

  // Synthesis by the orchestrator
  const synthesis = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 4096,
    messages: [
      {
        role: "user",
        content: \`Synthesize these 3 analyses into a prioritized audit report:

Security: \${results[0]}

Refactoring: \${results[1]}

Tests: \${results[2]}\`,
      },
    ],
  });

  const text = synthesis.content.find((b) => b.type === "text");
  return text?.type === "text" ? text.text : "";
}`,
      },
    },
    {
      title: "Token cost and trade-offs",
      body: [
        "Each subagent pays its own context cost. If your system prompt is 1,000 tokens and you launch 10 subagents, you pay 10,000 system prompt tokens in total. Using `effort: 'low'` on simple subagents reduces thinking tokens.",
        "Count the full cost of a subagent pattern: orchestrator input tokens + input tokens × N subagents + output tokens × N subagents + synthesis tokens. Compare with the cost of a single call with all the context.",
        "Prompt caching is especially effective with subagents: if all share the same system prompt, caching it allows each subagent to benefit from the cache after the first one.",
      ],
    },
  ],
  bestPractices: [
    "Give each subagent minimal yet sufficient context — not the parent's entire context.",
    "Use effort: 'low' for subagents whose task is simple and well-defined.",
    "Combine subagents + prompt caching to amortize the system prompt cost across multiple subagents.",
    "Limit nesting depth — parent → child is reasonable, parent → child → grandchild rarely justified.",
    "Log the tokens used by each subagent to identify expensive patterns.",
  ],
  commonMistakes: [
    "Delegating micro-tasks to subagents — the overhead exceeds the benefit.",
    "Passing the parent's entire context to every subagent — negates the isolated context benefit.",
    "Not parallelizing independent subagents — launching them sequentially multiplies latency.",
    "Forgetting that each subagent pays its own system prompt — use prompt caching to amortize this cost.",
  ],
  exercise: {
    prompt:
      "You have a 5,000-word blog post in English. Create a system with an orchestrator agent that launches 3 subagents in parallel: (1) translate to French, (2) extract the 10 key points, (3) generate a 200-word summary. The orchestrator then combines the results.",
    correction: [
      "Three runSubagent calls in parallel with Promise.all — a single promise for all three.",
      "Each subagent receives only the article text as context, no other information.",
      "The orchestrator makes a fourth call with the three results to create the final document.",
      "Use effort: 'low' for key point extraction (simple task), 'high' for translation (quality matters).",
    ],
  },
  quiz: [
    {
      id: "subagent-q1",
      question: "What is the main advantage of subagents over a single agent?",
      options: [
        "They cost fewer tokens",
        "They allow isolating contexts and parallelizing independent tasks",
        "They don't need a system prompt",
        "They have access to more memory",
      ],
      correctOptionIndex: 1,
      explanation:
        "Subagents enable two things: (1) isolating each sub-task's context to avoid accumulation in the parent agent, and (2) parallelizing independent sub-tasks with Promise.all, reducing total latency.",
    },
    {
      id: "subagent-q2",
      question: "How do you optimize cost when all subagents share the same system prompt?",
      options: [
        "Use Haiku instead of Sonnet for each subagent",
        "Enable prompt caching on the shared system prompt",
        "Remove the system prompt from subagents",
        "Launch subagents sequentially",
      ],
      correctOptionIndex: 1,
      explanation:
        "If all subagents share the same system prompt, enabling prompt caching (`cache_control: {type: 'ephemeral'}`) on it allows each subagent after the first to read from cache (cost ×0.1 instead of ×1).",
    },
  ],
  checklist: [
    { id: "subagent-c1", text: "I understand the difference between an agent and a subagent (parent/child)." },
    { id: "subagent-c2", text: "I know when to delegate to a subagent vs handle within the same context." },
    { id: "subagent-c3", text: "I know how to parallelize independent subagents with Promise.all." },
    { id: "subagent-c4", text: "I understand the token cost of each subagent and how to optimize it." },
    { id: "subagent-c5", text: "I know how to combine subagents and prompt caching to reduce costs." },
  ],
};
