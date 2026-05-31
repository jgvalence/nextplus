import type { LessonContent } from "../types";

export const integratingAiNextjs: LessonContent = {
  slug: "integrer-ia-nextjs",
  mentalModel:
    "Integrating AI into Next.js follows the same pattern as any external API: a server-side Route Handler calls the Claude API, and the client receives the response — either all at once (JSON) or as a stream (Server-Sent Events). Streaming is recommended for LLMs because it displays tokens as they arrive without blocking the UI.",
  sections: [
    {
      title: "Architecture: server is mandatory",
      body: [
        "The Claude API must never be called from a Client Component: the API key would be exposed in the JavaScript bundle. Every call to the Claude API must go through a Route Handler (`src/app/api/.../route.ts`) or a Server Action.",
        "The Route Handler acts as a proxy: it receives the client request, calls the Claude API with the server-side API key, and returns the response.",
        "For Server Actions, streaming is not directly supported — prefer a Route Handler for streamed responses.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/app/api/chat/route.ts
import Anthropic from "@anthropic-ai/sdk"

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!, // Server-side only
})

export async function POST(request: Request) {
  const { messages } = await request.json()

  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    messages,
  })

  const text = message.content[0].type === "text" ? message.content[0].text : ""
  return Response.json({ text })
}`,
      },
    },
    {
      title: "Streaming with the Vercel AI SDK",
      body: [
        "The Vercel AI SDK (`ai` package) simplifies LLM response streaming with Next.js. It provides `streamText` server-side and `useChat` client-side to display tokens in real time.",
        "`streamText` returns a `ReadableStream` that Next.js transmits to the browser via Server-Sent Events. The client reads this stream with `useChat`, which updates React state token by token.",
        "The advantage of streaming: the user sees the response start immediately, even if the model takes several seconds to finish — the perceived experience is much better.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/app/api/chat/route.ts — with streaming
import { streamText } from "ai"
import { anthropic } from "@ai-sdk/anthropic"

export async function POST(request: Request) {
  const { messages } = await request.json()

  const result = streamText({
    model: anthropic("claude-sonnet-4-6"),
    system: "You are a pedagogical assistant for learning Next.js.",
    messages,
  })

  return result.toDataStreamResponse()
}`,
      },
    },
    {
      title: "Chat interface with useChat",
      body: [
        "`useChat` is a hook from the Vercel AI SDK that manages conversation state: message list, input field, loading state, and calls to the Route Handler.",
        "It handles sending the request, reading the stream, and updating React state — no need to manually manage `fetch` or `ReadableStream`.",
        "The hook exposes `messages` (history), `input` (field value), `handleInputChange`, `handleSubmit`, and `isLoading`.",
      ],
      codeExample: {
        language: "tsx",
        code: `"use client"

import { useChat } from "ai/react"

export function ChatInterface() {
  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
    api: "/api/chat",
  })

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        {messages.map((message) => (
          <div
            key={message.id}
            className={message.role === "user" ? "text-right" : "text-left"}
          >
            <span className="text-sm font-medium text-muted-foreground">
              {message.role === "user" ? "You" : "Assistant"}
            </span>
            <p className="mt-1">{message.content}</p>
          </div>
        ))}
        {isLoading && <p className="text-muted-foreground">...</p>}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          value={input}
          onChange={handleInputChange}
          placeholder="Ask a question about Next.js..."
          className="flex-1 border rounded px-3 py-2"
        />
        <button type="submit" disabled={isLoading}>
          Send
        </button>
      </form>
    </div>
  )
}`,
      },
    },
    {
      title: "Simple call without streaming",
      body: [
        "For simple cases (generating a short text, classification, extraction), a non-streamed call is sufficient. The Route Handler returns standard JSON.",
        "From a Client Component, call the Route Handler with `fetch` and await the JSON. From a Server Component or Server Action, call the Anthropic SDK directly.",
        "Use streaming only when the user is waiting for a long response or perceived latency matters — otherwise a simple call is enough.",
      ],
      codeExample: {
        language: "ts",
        code: `// Server Action — simple generation without streaming
"use server"

import Anthropic from "@anthropic-ai/sdk"

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! })

export async function generateSummary(text: string): Promise<string> {
  const message = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 256,
    messages: [
      {
        role: "user",
        content: \`Summarize this text in 2 sentences: \${text}\`,
      },
    ],
  })

  return message.content[0].type === "text" ? message.content[0].text : ""
}`,
      },
    },
    {
      title: "Environment variables and security",
      body: [
        "The Anthropic API key must be in `.env.local` as `ANTHROPIC_API_KEY`. It is only accessible server-side — never prefix it with `NEXT_PUBLIC_`.",
        "Validate and limit user inputs before sending them to the API: maximum length, content filtering, rate limiting. An LLM API can be expensive if abused.",
        "Authenticate calls to your AI Route Handlers — check the session before calling the Claude API to prevent unauthenticated users from consuming your quota.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/app/api/chat/route.ts — with auth and validation
import { auth } from "@/lib/auth"
import { streamText } from "ai"
import { anthropic } from "@ai-sdk/anthropic"

export async function POST(request: Request) {
  // Auth mandatory
  const session = await auth()
  if (!session?.user?.id) {
    return new Response("Unauthorized", { status: 401 })
  }

  const { messages } = await request.json()

  // Basic validation
  if (!Array.isArray(messages) || messages.length > 50) {
    return new Response("Invalid input", { status: 400 })
  }

  const result = streamText({
    model: anthropic("claude-sonnet-4-6"),
    messages,
    maxTokens: 2048,
  })

  return result.toDataStreamResponse()
}`,
      },
    },
  ],
  commonMistakes: [
    "Calling the Anthropic API directly from a Client Component — the API key is exposed in the JS bundle.",
    "Forgetting to authenticate the AI Route Handler — anyone can consume your API quota.",
    "Using `NEXT_PUBLIC_ANTHROPIC_API_KEY` — prefixing an API key with `NEXT_PUBLIC_` exposes it client-side.",
    "Not limiting the length of messages sent to the API — a very long prompt can generate high costs.",
  ],
  bestPractices: [
    "Always go through a Route Handler or Server Action to call the Claude API — never from the client.",
    "Authenticate every request to the AI Route Handler with `auth()`.",
    "Use `claude-haiku-4-5-20251001` for simple and fast tasks, `claude-sonnet-4-6` for complex tasks — the cost difference is significant.",
    "Implement per-user rate limiting to prevent abuse.",
  ],
  whenToUse: [
    "Route Handler + streaming: interactive chat, long text generation, responses the user is waiting for.",
    "Server Action + simple call: short generation, classification, summary — when streaming adds no UX value.",
    "Server Component + direct call: AI content pre-generated at page render time.",
  ],
  whenToAvoid: [
    "Never call the Claude API from a Client Component.",
    "Don't use streaming for very short responses (less than 100 tokens) — the streaming overhead is not worth it.",
  ],
  exercise: {
    prompt:
      "Create a Route Handler `POST /api/explain` that receives `{ code: string }` and returns an explanation of the code. Add: (1) session check, (2) validation that `code` is a string of less than 2000 characters, (3) call to `claude-haiku-4-5-20251001` with a pedagogical system prompt.",
    correction: [
      "Check `auth()` and return 401 if no session.",
      "Validate `typeof code === 'string' && code.length <= 2000`, return 400 otherwise.",
      "Call `client.messages.create({ model: 'claude-haiku-4-5-20251001', system: 'You are a Next.js trainer...', messages: [{ role: 'user', content: code }] })`.",
      "Return `Response.json({ explanation: text })`.",
    ],
  },
  quiz: [
    {
      id: "ia-api-key-exposure",
      question: "Why not call the Claude API directly from a Client Component?",
      options: [
        "The Claude API doesn't support CORS requests",
        "The API key would be included in the JavaScript bundle and visible to anyone",
        "Client Components can't make HTTP requests",
        "The Anthropic SDK isn't compatible with browsers",
      ],
      correctOptionIndex: 1,
      explanation:
        "Any variable or import in a Client Component is part of the JS bundle sent to the browser. The API key would be visible in DevTools or by inspecting the bundle — a critical security vulnerability.",
    },
    {
      id: "ia-streaming-benefit",
      question: "What is the main advantage of streaming for an AI chat interface?",
      options: [
        "Reduce token costs",
        "Display tokens as they arrive, improving perceived latency",
        "Avoid network errors",
        "Allow multiple simultaneous requests",
      ],
      correctOptionIndex: 1,
      explanation:
        "Without streaming, the user waits for the model to generate the entire response before seeing anything — several seconds of blank. Streaming displays each token as it's generated, making the experience much more responsive.",
    },
    {
      id: "ia-model-choice",
      question: "To generate a brief 2-sentence summary of a text, which model is most appropriate?",
      options: [
        "claude-opus-4-8 — the most powerful",
        "claude-sonnet-4-6 — the best balance",
        "claude-haiku-4-5-20251001 — fast and economical for simple tasks",
        "Doesn't matter, models are interchangeable",
      ],
      correctOptionIndex: 2,
      explanation:
        "Haiku is the fastest and least expensive model. For simple tasks like a short summary, it is more than sufficient. Reserve Sonnet and Opus for complex tasks requiring deep reasoning.",
    },
  ],
  checklist: [
    {
      id: "no-client-api-call",
      text: "I never call the Claude API from a Client Component — always via a Route Handler or Server Action.",
    },
    {
      id: "auth-route-handler",
      text: "My AI Route Handlers check the session with auth() before calling the API.",
    },
    {
      id: "env-var-secure",
      text: "My API key is in ANTHROPIC_API_KEY (without NEXT_PUBLIC_) to stay server-side.",
    },
    {
      id: "model-choice",
      text: "I choose the model based on task complexity: Haiku for simple tasks, Sonnet for complex ones.",
    },
  ],
  resources: [
    "Anthropic Documentation — Claude API",
    "Vercel AI SDK — useChat",
    "Next.js Documentation — Route Handlers",
  ],
};
