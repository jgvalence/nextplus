import type { LessonContent } from "../types";

export const patternsMcp: LessonContent = {
  slug: "patterns-mcp",
  mentalModel:
    "MCP (Model Context Protocol) is the standard protocol for connecting tools and data sources to Claude. Choosing between MCP, Server Action and direct tool use depends on who executes the call and the desired reusability.",
  sections: [
    {
      title: "What is MCP",
      body: [
        "MCP is an open protocol from Anthropic that standardizes how LLMs connect to external systems. An MCP server exposes tools, resources and prompts that any MCP client can consume.",
        "Claude Code is an MCP client. The MCP servers you configure in Claude Code are available as tools during your sessions. Claude decides when to call them based on context.",
        "The advantage of MCP over ad hoc tool use: standardization. An MCP server you write once can be used by Claude Code, Claude Desktop, or any MCP-compatible application.",
      ],
      codeExample: {
        language: "typescript",
        code: `// Minimal MCP server in TypeScript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({ name: "my-server", version: "1.0.0" });

server.tool(
  "get_lesson_count",
  "Returns the number of lessons in a module",
  { moduleSlug: z.string() },
  async ({ moduleSlug }) => {
    const count = await db.lesson.count({ where: { module: { slug: moduleSlug } } });
    return { content: [{ type: "text", text: \`\${count} lessons\` }] };
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);`,
      },
    },
    {
      title: "When to create an MCP server",
      body: [
        "Create an MCP server when you want to expose reusable capabilities across multiple clients or projects. An MCP server that gives access to your database, CMS, or internal API is a good candidate.",
        "MCP is also the right choice when you want Claude Code to access local data during development: build logs, metrics, service state. The server runs locally and Claude Code queries it on demand.",
        "Examples of good MCP servers: database access, log file reading, external API calls, remote filesystem inspection.",
      ],
    },
    {
      title: "When to prefer a Next.js Server Action",
      body: [
        "A Server Action is the right solution when the mutation or read is triggered from your application's UI. It's server code called from a React component — not from Claude.",
        "If the user clicks a button and something writes to the database, that's a Server Action. If Claude Code needs to access your database during development, that's potentially an MCP server.",
        "Server Actions and MCP are not competing — they're tools for different contexts. A Server Action is an API for your UI. An MCP server is an API for LLMs.",
      ],
    },
    {
      title: "When to use direct tool use (API)",
      body: [
        "Direct tool use via the Claude API is suited when you're building an agent or AI pipeline in your own code. You define the tools, manage the call loop, control everything.",
        "Unlike MCP, direct tool use is not standardized — tools are defined inline and are only available for this application. It's simpler to set up for a one-off use case.",
        "Use direct tool use for an AI agent in your Next.js application that calls Claude and gives it tools specific to that app.",
      ],
    },
    {
      title: "Decision table",
      body: [
        "MCP: reusable tools across projects, access to local systems from Claude Code, standardization required.",
        "Server Action: mutations and reads from the application UI, human user as trigger.",
        "Direct tool use: AI agent in your application, full control of the loop, one-off use case.",
      ],
      codeExample: {
        language: "text",
        code: `Question: who triggers the call?
├── A human via the UI → Server Action
├── Claude Code during dev → MCP Server
└── Claude in my application → Direct API tool use

Question: does it need to be reusable across projects?
├── Yes → MCP Server
└── No → Direct tool use or Server Action depending on trigger`,
      },
    },
  ],
  whenToUse: [
    "MCP server: give Claude Code access to local data or an API during development.",
    "Server Action: any mutation or read triggered by the user via the interface.",
    "Direct tool use: build an AI agent that calls Claude with custom tools in your application.",
  ],
  bestPractices: [
    "Document each MCP tool precisely — the description is what Claude reads to decide to call it.",
    "Validate MCP tool inputs with Zod — LLMs sometimes produce unexpected arguments.",
    "Keep MCP tools simple and atomic — one tool does one thing.",
    "Test MCP tools independently of the LLM to verify their behavior.",
  ],
  checklist: [
    { id: "mcp-1", text: "I understand what the MCP protocol is and its standardization role." },
    { id: "mcp-2", text: "I can distinguish MCP, Server Action and direct tool use by context." },
    { id: "mcp-3", text: "I know how to create a minimal MCP server with @modelcontextprotocol/sdk." },
    { id: "mcp-4", text: "I understand that MCP and Server Actions are not competing." },
  ],
};
