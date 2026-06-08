import type { LessonContent } from "../types";

export const structurerSystemPrompt: LessonContent = {
  slug: "structurer-system-prompt",
  mentalModel:
    "A system prompt is a contract between you and the model. It defines the persona, context, rules and examples. Structured with XML tags, it is easier to maintain and the model follows it better than a plain block of text.",
  sections: [
    {
      title: "Why the system prompt exists",
      body: [
        "The system prompt is the first message sent to the model before any user interaction. It establishes the 'persona': who the model is, what it can do, what it must not do. It's the place to provide stable context that won't change from one request to the next.",
        "Without a structured system prompt, the model improvises. With a good one, responses are consistent, predictable, and tailored to your specific use case.",
        "Important change in Claude 4.x: aggressive phrasings like 'CRITICAL: YOU MUST ALWAYS' are counterproductive. Claude 4.x responds better to clear, direct instructions phrased normally. No need to shout.",
      ],
    },
    {
      title: "XML tags for structure",
      body: [
        "Anthropic recommends XML tags to separate sections of a complex system prompt. They clearly delimit blocks and reduce ambiguity. The model intuitively understands `<context>`, `<instructions>`, `<examples>`, `<rules>`.",
        "Recommended structure: `<context>` for the role and business context, `<instructions>` for expected behavior, `<rules>` for non-negotiable constraints, `<examples>` for format or style illustrations.",
        "For simple tasks, clear prose suffices. XML tags bring real value when the system prompt exceeds 200 tokens or contains several distinct sections.",
      ],
      codeExample: {
        language: "typescript",
        code: `import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const systemPrompt = \`
<context>
You are the AI assistant for NextPlus, a Next.js learning platform.
You answer questions from developers learning Next.js App Router.
The average user level is intermediate: they know React but are new to Next.js.
</context>

<instructions>
- Respond in English unless the user writes in another language.
- Give concrete code examples in every technical response.
- If the question concerns Server Components, always explain the "server by default" distinction.
- Limit your responses to 300 words maximum to remain actionable.
</instructions>

<rules>
- Never generate code using old Next.js APIs (pages/ router, getServerSideProps).
- Do not recommend libraries not listed in the project's design system.
</rules>

<examples>
Question: "How do I protect a route?"
Answer: "Use middleware.ts at the project root with a matcher on protected routes..."
</examples>
\`;

const response = await client.messages.create({
  model: "claude-sonnet-4-6",
  max_tokens: 1024,
  system: systemPrompt,
  messages: [
    { role: "user", content: "How do I display database data in a Server Component?" },
  ],
});`,
      },
    },
    {
      title: "Separating context, instructions and examples",
      body: [
        "Context gives the model an understanding of the situation without telling it what to do. Instructions tell it how to behave. Examples show the expected result. This separation matters: mixing the three creates confusion.",
        "Examples in the system prompt are static few-shots — they calibrate the style and format of all responses. For very precise tasks (JSON extraction, specific formatting), a few examples in the system prompt are worth more than 200 tokens of instructions.",
        "Practical rule: if you spend more than 10 minutes adjusting text instructions without result, add an example. The model learns much faster from examples than from rules.",
      ],
      codeExample: {
        language: "typescript",
        code: `// JSON extraction with few-shots in the system prompt
const extractionSystem = \`
<task>
Extract contact information from raw text and return valid JSON.
</task>

<format>
{
  "name": "string",
  "email": "string | null",
  "phone": "string | null"
}
</format>

<examples>
Input: "Contact Marie Dupont at 06 12 34 56 78 or by email at marie@example.com"
Output: {"name": "Marie Dupont", "email": "marie@example.com", "phone": "06 12 34 56 78"}

Input: "Call our customer service"
Output: {"name": null, "email": null, "phone": null}
</examples>
\`;

const result = await client.messages.create({
  model: "claude-sonnet-4-6",
  max_tokens: 256,
  system: extractionSystem,
  messages: [
    { role: "user", content: "Booking confirmed for John Martin, reachable at +1 555 987 6543" },
  ],
});`,
      },
    },
  ],
  bestPractices: [
    "Use XML tags for any system prompt over ~200 tokens or with multiple distinct sections.",
    "Clearly separate context (who you are) from instructions (how to behave) from rules (hard limits).",
    "Prefer concrete examples over abstract instructions to define output format.",
    "Write instructions normally — aggressive CRITICAL/MUST phrasings are counterproductive on Claude 4.x.",
    "Test the system prompt with edge cases to verify rules are well understood.",
  ],
  commonMistakes: [
    "Using aggressive phrasings ('CRITICAL: YOU MUST ALWAYS') — ineffective and sometimes counterproductive on Claude 4.x.",
    "Mixing context, instructions and examples in one continuous text block.",
    "Putting dynamic information in the system prompt — use user messages instead.",
    "Writing negative instructions without alternatives ('Don't do X') without saying what to do instead.",
  ],
  exercise: {
    prompt:
      "Write a structured system prompt with XML tags for an assistant that helps review Next.js code. It should: (1) give an opinion on the component structure, (2) verify that Server/Client best practices are followed, (3) suggest concrete improvements. Include at least one review example.",
    correction: [
      "The system prompt must have at minimum 3 tags: <context> with the reviewer role, <instructions> with the 3 listed tasks, <examples> with a sample code + review.",
      "<context>: 'You are a Next.js App Router expert tasked with reviewing code...'",
      "<instructions>: list the 3 expected behaviors directly, without aggressive phrasings.",
      "<examples>: a simple component with its structured review (structure ✓, Server/Client ✓, suggestions).",
    ],
  },
  quiz: [
    {
      id: "sysprompt-q1",
      question: "What phrasing is recommended on Claude 4.x for important rules?",
      options: [
        "CRITICAL: YOU MUST ALWAYS...",
        "IMPORTANT!!: Never...",
        "Clear, direct rule without artificial emphasis",
        "⚠️ WARNING: under no circumstances...",
      ],
      correctOptionIndex: 2,
      explanation:
        "On Claude 4.x, aggressive phrasings with caps and exclamation marks are counterproductive. The model responds better to clear, direct instructions phrased normally.",
    },
    {
      id: "sysprompt-q2",
      question: "When do XML tags bring the most value in a system prompt?",
      options: [
        "Always, even for short instructions",
        "Never — clear prose is always sufficient",
        "When the prompt exceeds ~200 tokens or contains multiple distinct sections",
        "Only for JSON extraction tasks",
      ],
      correctOptionIndex: 2,
      explanation:
        "For simple tasks, clear prose suffices. XML tags bring real value when the system prompt is long or contains distinct sections (context, instructions, rules, examples) that need clear separation.",
    },
  ],
  checklist: [
    { id: "sysprompt-c1", text: "I understand the difference between context, instructions, rules and examples in a system prompt." },
    { id: "sysprompt-c2", text: "I know how to structure a system prompt with XML tags." },
    { id: "sysprompt-c3", text: "I don't use aggressive phrasings (CRITICAL, MUST) in my prompts." },
    { id: "sysprompt-c4", text: "I know when to use few-shots in the system prompt vs in messages." },
    { id: "sysprompt-c5", text: "I separate static information (system prompt) from dynamic information (messages)." },
  ],
};
