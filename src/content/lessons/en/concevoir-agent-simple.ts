import type { LessonContent } from "../types";

export const concevoirAgentSimple: LessonContent = {
  slug: "concevoir-agent-simple",
  mentalModel:
    "An agent is a loop: call the model, execute the tools it requests, return the results, repeat until the model declares it is done. Memory is the messages array you pass at each iteration.",
  sections: [
    {
      title: "What an agent is",
      body: [
        "An agent is a program that uses an LLM to make decisions about what actions to take next. Unlike a single API call, an agent can chain multiple steps, use tools, correct its own errors, and adapt to intermediate results.",
        "When to build an agent rather than a simple call? When the task is too complex to solve in a single request, when the path to the solution cannot be fully specified in advance, and when errors can be recovered from programmatically.",
        "The trade-off: agents cost more in tokens (multiple calls), are slower, and can make cascading errors. Use the simplest approach that works.",
      ],
    },
    {
      title: "The agent loop: the core pattern",
      body: [
        "The agent loop always follows the same schema: (1) call the model with the current messages, (2) check if the model wants to use a tool (`stop_reason === 'tool_use'`), (3) if so, execute the tool and add the result to messages, (4) repeat. The loop stops when `stop_reason === 'end_turn'`.",
        "The messages array is the agent's memory. It contains the entire conversation: user messages, model responses, tool calls and their results. The longer the array, the more context the agent has — but the more each call costs.",
        "Long-term memory (between sessions) must be managed separately: database, files, or a compressed summary you inject at the start of the context.",
      ],
      codeExample: {
        language: "typescript",
        code: `import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

// Simple tool: read a file
function readFile(path: string): string {
  // In production: fs.readFileSync(path, 'utf-8')
  return \`Simulated content of file \${path}\`;
}

async function runAgent(userRequest: string) {
  const messages: Anthropic.MessageParam[] = [
    { role: "user", content: userRequest },
  ];

  const tools: Anthropic.Tool[] = [
    {
      name: "read_file",
      description: "Reads the content of a text file",
      input_schema: {
        type: "object",
        properties: {
          path: { type: "string", description: "Path to the file to read" },
        },
        required: ["path"],
      },
    },
  ];

  // Agent loop
  while (true) {
    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4096,
      thinking: { type: "adaptive" },
      tools,
      messages,
    });

    // Add the model's response to messages
    messages.push({ role: "assistant", content: response.content });

    // Task complete
    if (response.stop_reason === "end_turn") {
      const textBlock = response.content.find((b) => b.type === "text");
      return textBlock?.type === "text" ? textBlock.text : "";
    }

    // Handle tool calls
    if (response.stop_reason === "tool_use") {
      const toolResults: Anthropic.ToolResultBlockParam[] = [];

      for (const block of response.content) {
        if (block.type === "tool_use") {
          let result: string;
          if (block.name === "read_file") {
            const input = block.input as { path: string };
            result = readFile(input.path);
          } else {
            result = \`Unknown tool: \${block.name}\`;
          }
          toolResults.push({
            type: "tool_result",
            tool_use_id: block.id,
            content: result,
          });
        }
      }

      messages.push({ role: "user", content: toolResults });
    }
  }
}`,
      },
    },
    {
      title: "Memory: short-term vs long-term",
      body: [
        "An agent's short-term memory is the messages array of the current conversation. It's free to maintain (no extra code) but expensive in tokens and limited by the context window (1M for Sonnet/Opus, 200K for Haiku).",
        "Long-term memory requires an external mechanism. Common patterns: store important results in a database and retrieve them at the start of a new session, or generate a summary of the conversation and inject it as initial context.",
        "A pragmatic approach for coding agents: maintain a `context.md` file that the agent can read and update. This file contains decisions made, current project state, and constraints to respect. This is the pattern used by CLAUDE.md in Claude Code.",
      ],
    },
  ],
  bestPractices: [
    "Implement a maximum iteration count to avoid infinite loops.",
    "Log each step of the agent loop for easy debugging.",
    "Keep tools simple and well-described — the quality of the description determines whether the model uses them correctly.",
    "Use `thinking: {type: 'adaptive'}` so the model plans before acting.",
    "Start with a simple task with a single tool before adding complexity.",
  ],
  commonMistakes: [
    "Forgetting to add the model's response to messages before returning tool results.",
    "Not handling the case where `stop_reason` is neither `end_turn` nor `tool_use` (errors, token limits).",
    "Defining too many tools — the model can get lost in too large an action space.",
    "Putting too much logic in tools — the tool should be simple, the model coordinates.",
  ],
  exercise: {
    prompt:
      "Create a simple agent with two tools: `search_web(query)` and `summarize(text)`. The agent receives a question, searches the web, then returns a summary of the results. For the exercise, simulate search results with static strings.",
    correction: [
      "Define two tools with their input_schema: search_web with 'query' property, summarize with 'text' property.",
      "The while(true) loop calls the model, checks stop_reason, executes tools and adds results.",
      "Don't forget messages.push({ role: 'assistant', content: response.content }) before tool_results.",
      "Add an iteration counter to break if maxIterations is reached.",
    ],
  },
  quiz: [
    {
      id: "agent-q1",
      question: "How does the agent know a task is complete?",
      options: [
        "The model returns a 'DONE' message",
        "stop_reason === 'end_turn'",
        "The messages array exceeds 10 elements",
        "The tool returns null",
      ],
      correctOptionIndex: 1,
      explanation:
        "The Anthropic API returns `stop_reason === 'end_turn'` when the model has finished its response without requesting a tool. `stop_reason === 'tool_use'` means the model wants to use a tool and is waiting for results.",
    },
    {
      id: "agent-q2",
      question: "Where does an agent's short-term memory reside?",
      options: [
        "In a Prisma database",
        "In a local file created by the agent",
        "In the messages array sent with each API call",
        "In the system prompt",
      ],
      correctOptionIndex: 2,
      explanation:
        "An agent's short-term memory is simply the messages array you build and pass with each call. It contains the entire conversation: user messages, model responses, tool calls and their results.",
    },
  ],
  checklist: [
    { id: "agent-c1", text: "I understand the agent loop pattern: call → tool → result → repeat." },
    { id: "agent-c2", text: "I know how to interpret stop_reason to decide whether to continue or stop the loop." },
    { id: "agent-c3", text: "I understand that the messages array is the agent's short-term memory." },
    { id: "agent-c4", text: "I know how to correctly structure a tool with its JSON input_schema." },
    { id: "agent-c5", text: "I know when to build an agent vs a simple single API call." },
  ],
};
