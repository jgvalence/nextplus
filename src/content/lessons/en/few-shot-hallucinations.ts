import type { LessonContent } from "../types";

export const fewShotHallucinations: LessonContent = {
  slug: "few-shot-hallucinations",
  mentalModel:
    "Few-shot prompting means giving input/output examples before the real task. The model 'learns' the desired format and style from those examples. Hallucinations happen when the model invents information it doesn't have — reducing them means anchoring the model in facts you provide.",
  sections: [
    {
      title: "Few-shot prompting: learning by example",
      body: [
        "Few-shot prompting is the technique of giving 2-5 input/output pairs to the model before asking the real question. The model extrapolates the pattern and applies it to the new input.",
        "When to use it: when the output format is precise and hard to describe with rules (custom JSON, specific formatting, particular writing style), when text instructions don't produce the right results after 2-3 attempts.",
        "Examples can be in the system prompt (static few-shots, for all requests) or in messages (dynamic few-shots, for a specific request). Static examples in the system prompt benefit from prompt caching.",
      ],
      codeExample: {
        language: "typescript",
        code: `import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

// Few-shot in messages for precise classification
const response = await client.messages.create({
  model: "claude-sonnet-4-6",
  max_tokens: 128,
  messages: [
    // Example 1
    { role: "user", content: "The bug has persisted for 3 days, nothing is working" },
    { role: "assistant", content: '{"sentiment": "frustrated", "urgency": "high", "category": "bug"}' },

    // Example 2
    { role: "user", content: "Great feature, saved me a ton of time!" },
    { role: "assistant", content: '{"sentiment": "positive", "urgency": "low", "category": "feedback"}' },

    // Example 3
    { role: "user", content: "How do I integrate the payment API?" },
    { role: "assistant", content: '{"sentiment": "neutral", "urgency": "medium", "category": "question"}' },

    // Real request
    { role: "user", content: "My account is locked and I have a client meeting in 1 hour!" },
  ],
});`,
      },
    },
    {
      title: "Understanding and reducing hallucinations",
      body: [
        "A hallucination is when the model generates information that seems plausible but is false or invented. This happens because the model predicts the most probable next token — if its training contains similar patterns with bad data, it can 'complete' with an error.",
        "First defense: give the model the information it needs in context rather than asking it to recall from memory. 'According to the following text...' dramatically reduces hallucinations compared to 'According to your knowledge...'",
        "Second defense: ask the model to cite its sources or indicate its confidence level. Add to the prompt: 'If you're not sure, say so explicitly' or 'Quote the exact passage you're basing this on'.",
      ],
    },
    {
      title: "Advanced anti-hallucination techniques",
      body: [
        "Chain of thought: ask the model to reason step by step before answering. With `thinking: {type: 'adaptive'}`, this reasoning is automatic and invisible. For explicit prompting, add 'Think step by step before answering.'",
        "Grounding: always provide the factual context in the prompt. For a RAG (Retrieval Augmented Generation) system, retrieve relevant documents and pass them in the context. The model relies on provided facts rather than its training memory.",
        "Self-verification: for critical tasks, make two calls — one to generate the response, one to verify it ('In the previous response, identify any claims you feel uncertain about'). Expensive but effective for critical use cases.",
      ],
      codeExample: {
        language: "typescript",
        code: `import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

// RAG pattern: anchor the model in provided documents
async function answerWithGrounding(question: string, documents: string[]) {
  const context = documents
    .map((doc, i) => \`[Document \${i + 1}]\\n\${doc}\`)
    .join("\\n\\n");

  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    thinking: { type: "adaptive" },
    system:
      "Answer only based on the provided documents. " +
      "If the answer is not in the documents, say so explicitly. " +
      "Do not supplement with external information.",
    messages: [
      {
        role: "user",
        content: \`Reference documents:\\n\${context}\\n\\nQuestion: \${question}\`,
      },
    ],
  });

  return response.content.find((b) => b.type === "text")?.text ?? "";
}

// Self-verification for critical tasks
async function generateAndVerify(task: string) {
  // Step 1: Generate
  const generation = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2048,
    messages: [{ role: "user", content: task }],
  });

  const answer = generation.content.find((b) => b.type === "text")?.text ?? "";

  // Step 2: Verify
  const verification = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 512,
    messages: [
      {
        role: "user",
        content: \`Review this response and identify any uncertain or potentially incorrect claims:\\n\\n\${answer}\`,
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
    "Use few-shot examples for precise output formats rather than complex text instructions.",
    "Provide factual information in context (RAG/grounding) rather than relying on the model's memory.",
    "Explicitly ask the model to signal uncertainty: 'If you're not sure, say so.'",
    "Enable thinking: {type: 'adaptive'} for tasks that require precise reasoning.",
    "For static few-shots in the system prompt, use prompt caching to amortize the cost.",
  ],
  commonMistakes: [
    "Giving inconsistent few-shot examples — the model gets confused and extrapolates poorly.",
    "Asking for facts from memory on recent topics — the model has a knowledge cutoff date.",
    "Confusing 'the model sounds confident' with 'the model is correct' — tone is not an accuracy indicator.",
    "Using too many few-shot examples (>5-6) — beyond that, marginal value decreases and cost increases.",
  ],
  exercise: {
    prompt:
      "Create a system that extracts structured data from customer emails (sender, subject, sentiment, priority, required action). Use 3 few-shot examples to calibrate the JSON format. Also add an instruction to handle uncertainty if certain fields cannot be determined.",
    correction: [
      "The 3 examples must cover varied cases: positive email, urgent complaint, information request.",
      "The JSON format must be identical across the 3 examples, with the same keys.",
      "Include cases in the examples where a field is null (e.g., required_action: null for a purely informational email).",
      "The anti-hallucination instruction: 'For fields you cannot determine with certainty, use null.'",
    ],
  },
  quiz: [
    {
      id: "fewshot-q1",
      question: "When does few-shot prompting bring the most value?",
      options: [
        "For all tasks, always",
        "When the output format is precise and hard to describe textually",
        "Only for binary classifications",
        "When the model needs to access recent data",
      ],
      correctOptionIndex: 1,
      explanation:
        "Few-shot is most useful when the output format is precise but hard to describe with rules (custom JSON, particular writing style). For simple tasks or standard formats, text instructions are often sufficient.",
    },
    {
      id: "fewshot-q2",
      question: "What is the best defense against hallucinations?",
      options: [
        "Use Opus instead of Sonnet",
        "Ask the model to be 'certain'",
        "Provide factual information in context (RAG/grounding)",
        "Increase max_tokens",
      ],
      correctOptionIndex: 2,
      explanation:
        "The best defense is grounding: providing factual information in the prompt rather than letting the model extract it from its training memory. The RAG pattern (providing relevant documents in context) is the classic implementation of this approach.",
    },
  ],
  checklist: [
    { id: "fewshot-c1", text: "I know how to write consistent few-shot examples to calibrate an output format." },
    { id: "fewshot-c2", text: "I understand why grounding (providing factual context) reduces hallucinations." },
    { id: "fewshot-c3", text: "I know how to ask the model to explicitly signal its uncertainty." },
    { id: "fewshot-c4", text: "I understand the RAG pattern and when to use it." },
    { id: "fewshot-c5", text: "I know when to use static few-shots (system prompt) vs dynamic (messages)." },
  ],
};
