import type { LessonContent } from "../types";

export const gererContexteConversations: LessonContent = {
  slug: "gerer-contexte-conversations",
  mentalModel:
    "A Claude conversation = one memory instance. The longer it is, the slower and less precise it becomes. The golden rule: one task = one conversation. CLAUDE.md is the memory that persists between sessions.",
  sections: [
    {
      title: "The cost of a long conversation",
      body: [
        "Each message in a conversation adds tokens to the context. The larger the context grows, the longer Claude takes to respond and the higher the error risk — LLMs perform worse when the context window is very full.",
        "A long conversation also accumulates 'noise': failed attempts, corrections, abandoned explorations. This noise pollutes the context and can make Claude deviate from current instructions.",
        "Concretely: a 3-hour session on a large refactor produces a conversation so long that Claude starts forgetting decisions from the beginning or ignoring constraints defined in CLAUDE.md.",
      ],
    },
    {
      title: "When to start a new conversation",
      body: [
        "As soon as the task changes in nature. If you go from 'implement a feature' to 'do a code review' or 'fix a bug', that's a new conversation.",
        "When Claude seems confused or starts producing inconsistent responses — that's often a signal the context is saturated.",
        "After a large completed block of work. A finished feature, a completed refactor, a series of fixed bugs: that's a good time to start fresh.",
        "When working on a completely different subject. Moving from UI to API, from frontend to backend — separate contexts, separate conversations.",
      ],
    },
    {
      title: "The 'one task = one conversation' rule",
      body: [
        "Each conversation should have one clear and unique objective: implement this feature, fix this bug, write these tests, do this review. A focused conversation produces better results than a marathon session.",
        "This rule has one exception: tasks that naturally chain and where shared context is an advantage. Implementing a migration then the corresponding service can fit in one conversation.",
        "At the start of each conversation, Claude re-reads CLAUDE.md and referenced files. These are your permanent instructions — they don't depend on session continuity.",
      ],
    },
    {
      title: "Compressing context intelligently",
      body: [
        "For long tasks, summarize regularly. Ask Claude: 'Summarize the architectural decisions made so far'. This summary can be pasted at the start of a new conversation.",
        "CLAUDE.md is your persistent memory. Conventions, patterns and architecture decisions that survive a session should be in CLAUDE.md — not in the chat.",
        "For complex projects, keep todo.md up to date. Claude can read it at session startup to resume work context without needing the previous conversation.",
        "The Anthropic API's prompt caching caches static parts of the context (system prompt, reference documents). In Claude Code, CLAUDE.md benefits from this cache — re-reading it doesn't cost as much as it seems.",
      ],
    },
    {
      title: "Managing important files",
      body: [
        "Claude Code can read and analyze any project file, but it has no automatic memory of what it read in a previous conversation.",
        "For critical files (Prisma schema, TypeScript types, config files), reference them explicitly in CLAUDE.md via @import or mention them at the start of the session.",
        "Don't assume Claude 'remembers' a file it read 10 messages ago. In a long conversation, re-provide context when necessary.",
      ],
    },
  ],
  bestPractices: [
    "Start each conversation with the precise objective: 'In this session, we'll implement X.'",
    "Put important decisions in CLAUDE.md or todo.md rather than in the chat.",
    "Start a new conversation when the task changes or when Claude seems lost.",
    "Use /compact (in Claude Code) to compress history when the conversation gets long.",
    "Keep review conversations separate from implementation conversations.",
  ],
  commonMistakes: [
    "Accumulating a whole day's work in one conversation — context degrades.",
    "Counting on the previous conversation for Claude to 'remember' — each session starts from scratch.",
    "Not updating CLAUDE.md and todo.md — important decisions get lost.",
    "Mixing multiple features in one conversation — contexts get entangled.",
  ],
  quiz: [
    {
      id: "contexte-q1",
      question: "Why do Claude's performance degrade in a very long conversation?",
      options: [
        "Claude gets tired like a human",
        "The saturated context increases noise and makes reasoning less precise",
        "The API limits tokens per session",
        "Claude resets its instructions after 100 messages",
      ],
      correctOptionIndex: 1,
      explanation:
        "LLMs reason less well when the context window is very full. The accumulation of failed attempts, corrections and abandoned explorations constitutes noise that pollutes the context.",
    },
    {
      id: "contexte-q2",
      question: "What is the best way to share context from one session to the next?",
      options: [
        "Copy-paste important messages into the new conversation",
        "Keep one very long conversation",
        "Keep CLAUDE.md and todo.md up to date with important decisions",
        "Export the conversation as a PDF",
      ],
      correctOptionIndex: 2,
      explanation:
        "CLAUDE.md is procedural memory (rules, conventions, architecture). todo.md is progress memory. These files are automatically re-read at each session.",
    },
  ],
  checklist: [
    { id: "contexte-1", text: "I understand why a long context degrades Claude's performance." },
    { id: "contexte-2", text: "I know how to identify when to start a new conversation." },
    { id: "contexte-3", text: "I apply the 'one task = one conversation' rule." },
    { id: "contexte-4", text: "I keep CLAUDE.md and todo.md up to date for persistence between sessions." },
    { id: "contexte-5", text: "I know how to use /compact to compress history when needed." },
  ],
};
