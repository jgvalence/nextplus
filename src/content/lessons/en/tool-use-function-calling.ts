import type { LessonContent } from "../types";

export const toolUseFunctionCalling: LessonContent = {
  slug: "tool-use-function-calling",
  mentalModel:
    "Tool use lets the model request execution of a function you've defined. You execute the function and return the result. The model never touches your code — it simply says 'call this tool with these parameters'.",
  sections: [
    {
      title: "How tool use works",
      body: [
        "You declare tools in your API request — each with a name, a description, and a JSON Schema describing its parameters. When the model decides to use a tool, it returns `stop_reason: 'tool_use'` and a block of type `tool_use` containing the tool name and arguments.",
        "You execute the tool in your code and return the result via a `tool_result` message. The model receives that result and continues. It never has direct access to your system — everything goes through this controlled interface.",
        "Difference from MCP (Model Context Protocol): MCP is a protocol for exposing tools to Claude Code via an external server. Direct tool use in the API is for custom applications you build yourself. MCP suits reusable tools across multiple Claude clients; direct tool use suits your application's business logic.",
      ],
    },
    {
      title: "Defining and using a tool",
      body: [
        "The quality of the tool description determines whether the model uses it correctly. The description should explain what the tool does, when to use it, and what it returns. Parameters should have clear descriptions with examples if needed.",
        "Tool parameter JSON Schema follows the JSON Schema Draft 7 standard. `required` and `type` properties are mandatory. `description` on each property helps the model construct the right arguments.",
        "Best practice: start with simple tools with 1-3 parameters. Complex tools with many optional parameters are harder for the model to use correctly.",
      ],
      codeExample: {
        language: "typescript",
        code: `import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

// Tool definitions
const tools: Anthropic.Tool[] = [
  {
    name: "get_weather",
    description:
      "Retrieves current weather for a city. Returns temperature (°C), conditions and humidity.",
    input_schema: {
      type: "object",
      properties: {
        city: {
          type: "string",
          description: "City name, e.g.: 'London', 'Paris', 'New York'",
        },
        unit: {
          type: "string",
          enum: ["celsius", "fahrenheit"],
          description: "Temperature unit (default: celsius)",
        },
      },
      required: ["city"],
    },
  },
  {
    name: "send_email",
    description: "Sends an email. Use only when the user explicitly requests it.",
    input_schema: {
      type: "object",
      properties: {
        to: { type: "string", description: "Recipient email address" },
        subject: { type: "string", description: "Email subject line" },
        body: { type: "string", description: "Email body in plain text" },
      },
      required: ["to", "subject", "body"],
    },
  },
];

// Simulated backend functions
function getWeather(city: string, unit = "celsius") {
  return { city, temperature: 18, conditions: "Cloudy", humidity: 72, unit };
}

function sendEmail(to: string, subject: string, body: string) {
  console.log(\`Email sent to \${to}\`);
  return { success: true, messageId: "msg_123" };
}

async function runWithTools(userMessage: string) {
  const messages: Anthropic.MessageParam[] = [
    { role: "user", content: userMessage },
  ];

  while (true) {
    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      tools,
      messages,
    });

    messages.push({ role: "assistant", content: response.content });

    if (response.stop_reason === "end_turn") break;

    if (response.stop_reason === "tool_use") {
      const toolResults: Anthropic.ToolResultBlockParam[] = [];

      for (const block of response.content) {
        if (block.type !== "tool_use") continue;

        let result: unknown;
        const input = block.input as Record<string, string>;

        if (block.name === "get_weather") {
          result = getWeather(input.city, input.unit);
        } else if (block.name === "send_email") {
          result = sendEmail(input.to, input.subject, input.body);
        } else {
          result = { error: \`Unknown tool: \${block.name}\` };
        }

        toolResults.push({
          type: "tool_result",
          tool_use_id: block.id,
          content: JSON.stringify(result),
        });
      }

      messages.push({ role: "user", content: toolResults });
    }
  }

  const last = messages[messages.length - 1];
  if (last.role === "assistant" && Array.isArray(last.content)) {
    const text = last.content.find((b) => b.type === "text");
    return text?.type === "text" ? text.text : "";
  }
  return "";
}`,
      },
    },
    {
      title: "Parallel tool use",
      body: [
        "The model can call multiple tools simultaneously in a single response. For example, for 'What's the weather in London and Paris?', it can return two `tool_use` blocks in the same message: one for London, one for Paris.",
        "To handle parallel tool use, iterate over all blocks in the response and collect all `tool_result` items before sending a single `user` message containing all results. Don't send a separate message per tool.",
        "Parallel tool use speeds up agents doing independent operations: reading multiple files, calling multiple APIs, checking multiple conditions. Parallel tools are executed simultaneously server-side.",
      ],
      codeExample: {
        language: "typescript",
        code: `// The model can return multiple tool_use in one response
// response.content may contain:
// [
//   { type: 'text', text: "I'll check both cities..." },
//   { type: 'tool_use', name: 'get_weather', input: { city: 'London' }, id: 'tu_1' },
//   { type: 'tool_use', name: 'get_weather', input: { city: 'Paris' }, id: 'tu_2' }
// ]

// Process ALL tool_use in a single results array
const toolResults: Anthropic.ToolResultBlockParam[] = [];

for (const block of response.content) {
  if (block.type === "tool_use") {
    const input = block.input as { city: string };
    const result = getWeather(input.city);
    toolResults.push({
      type: "tool_result",
      tool_use_id: block.id,
      content: JSON.stringify(result),
    });
  }
}

// A single message with all results
messages.push({ role: "user", content: toolResults });`,
      },
    },
  ],
  bestPractices: [
    "Write precise tool descriptions that explain when to use the tool (not just what it does).",
    "Validate received arguments before executing the tool — the model can make mistakes.",
    "Return descriptive errors in tool_result so the model can correct its calls.",
    "Process all tool_use from a response together before replying, to support parallel tool use.",
    "Limit the number of exposed tools — beyond 10 tools, the model may make selection errors.",
  ],
  commonMistakes: [
    "Sending a separate tool_result message for each tool — all results must be in a single message.",
    "Not validating parameters before execution — the model may omit 'required' fields.",
    "Describing the tool with 'This function...' — prefer 'Retrieves...' or 'Calculates...' so the model understands the action verb.",
    "Confusing tool use (direct API) with MCP (protocol for Claude Code servers) — these are two different mechanisms.",
  ],
  exercise: {
    prompt:
      "Create a task management assistant with two tools: `add_task(title, priority)` and `list_tasks(filter?)`. Handle the case where the model calls both tools in parallel in the same response.",
    correction: [
      "Define both tools with complete input_schemas (title required, priority enum low/medium/high, optional filter).",
      "Maintain an in-memory tasks array that the functions read and modify.",
      "In the loop, iterate over ALL tool_use blocks and build a single toolResults array.",
      "Push a single message { role: 'user', content: toolResults } with all results.",
    ],
  },
  quiz: [
    {
      id: "tooluse-q1",
      question: "What is the difference between tool use and MCP?",
      options: [
        "No difference, they are synonyms",
        "MCP is for custom applications, tool use is for Claude Code",
        "Tool use is in the direct API, MCP is a protocol for exposing tools to Claude Code via a server",
        "Tool use is deprecated, MCP replaces it",
      ],
      correctOptionIndex: 2,
      explanation:
        "Tool use in the API is for applications you build: you define the tools in your request, you execute them in your code. MCP (Model Context Protocol) is a protocol for exposing tools to Claude Code via an external server, reusable across multiple clients.",
    },
    {
      id: "tooluse-q2",
      question: "How do you handle parallel tool use (multiple tools in one response)?",
      options: [
        "Send a separate tool_result message for each tool",
        "Ignore all tools except the first",
        "Collect all tool_results in an array and send them in a single user message",
        "Wait for the model to ask for results one by one",
      ],
      correctOptionIndex: 2,
      explanation:
        "For parallel tool use, iterate over all tool_use blocks in the response, execute each tool, and return ALL results in a single message { role: 'user', content: [tool_result_1, tool_result_2, ...] }.",
    },
  ],
  checklist: [
    { id: "tooluse-c1", text: "I know how to define a tool with its JSON Schema input_schema." },
    { id: "tooluse-c2", text: "I understand the flow: model → tool_use → execution → tool_result → model." },
    { id: "tooluse-c3", text: "I know how to handle parallel tool use by collecting all results before replying." },
    { id: "tooluse-c4", text: "I understand the difference between tool use (API) and MCP (Claude Code protocol)." },
    { id: "tooluse-c5", text: "I validate received arguments before executing tools." },
  ],
};
