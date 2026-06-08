import type { LessonContent } from "../types";

export const ecrireClaudeMd: LessonContent = {
  slug: "ecrire-claude-md",
  mentalModel:
    "CLAUDE.md is the procedural memory of your project. It tells Claude how to behave in this precise context: conventions, constraints, available tools. What you put in it applies to every conversation.",
  sections: [
    {
      title: "Why CLAUDE.md exists",
      body: [
        "Each new Claude Code conversation starts from scratch — Claude doesn't remember previous conversations. CLAUDE.md solves this: it's the file Claude reads systematically at the start of each session.",
        "Without CLAUDE.md, you repeat the same instructions every session: 'in this project we use Prisma 7', 'imports are always from @/generated/prisma/client', 'never create a README file without asking'. With CLAUDE.md, these rules are permanent.",
        "Claude Code can also load complementary files via the `@` directive. This lets you decompose instructions into multiple thematic files without overloading the main CLAUDE.md.",
      ],
    },
    {
      title: "The @import directive",
      body: [
        "The `@` directive in CLAUDE.md loads an external file and injects its content into the context. It allows you to modularize long instructions.",
        "Syntax: `@doc/best-practices.md` at the start of a line. The path is relative to the project root. Imported files are read recursively.",
        "Typical use cases: separate the design system, coding best practices, architecture conventions, roadmap. Each theme in its own file, CLAUDE.md as the entry point.",
      ],
      codeExample: {
        language: "markdown",
        code: `# CLAUDE.md

@doc/best-practices.md
@doc/design-system.md

---

## Full reference

- \`doc/main-file.md\` — project vision and module catalog
- \`doc/todo.md\` — MVP → V1 → V2 roadmap

> **Rule**: check off completed tasks immediately.

---

## Commands

\`\`\`bash
npm run dev        # Dev server on http://localhost:3000
npx prisma migrate dev --name <name>
\`\`\``,
      },
    },
    {
      title: "What to put in CLAUDE.md",
      body: [
        "Non-negotiable constraints: library versions with their quirks (Prisma 7, next-auth v5 beta), correct imports, mandatory patterns. These are rules Claude would break without them.",
        "Common commands: npm scripts, Prisma commands, project commands. Claude will have them at hand without having to guess.",
        "Data architecture: how data flows through the app, where types live, the singleton pattern. These are the invariants every change must respect.",
        "Available Skills: `/add-lesson`, `/add-module`, etc. Reminding Claude these commands exist avoids reinventing the wheel.",
      ],
    },
    {
      title: "What NOT to put in CLAUDE.md",
      body: [
        "Long code explanations — Claude can read the code directly. CLAUDE.md is for constraints, not documentation.",
        "History of past decisions ('we changed X because Y') — that's what git log and commit messages are for.",
        "Current tasks or progress — that's what todo.md or Claude Code todos are for. CLAUDE.md should be stable.",
        "Secrets and credentials — never put API keys or passwords in a committable file.",
        "Obvious rules — don't write 'use TypeScript' if the whole project is already in TypeScript. Claude sees it in the files.",
      ],
    },
  ],
  bestPractices: [
    "Keep CLAUDE.md short — it's read every session. A 200-line file is better than a 2000-line file.",
    "Use @imports for long sections (design system, best practices).",
    "Put critical rules at the top with visual emphasis (> **Rule**:).",
    "Revise CLAUDE.md when you realize you keep correcting the same things in Claude.",
    "Commit CLAUDE.md with the code — it's part of the project architecture.",
  ],
  commonMistakes: [
    "Putting too much information — a verbose CLAUDE.md dilutes the important rules.",
    "Not using @imports — putting everything in one file makes maintenance difficult.",
    "Forgetting to update CLAUDE.md when conventions change.",
    "Putting contradictory rules — Claude will apply all of them and produce inconsistent results.",
  ],
  exercise: {
    prompt:
      "Identify 3 non-negotiable rules in your project that Claude would break without CLAUDE.md. For each rule, write the precise formulation you would put in the file.",
    correction: [
      "Example 1: 'Always import from @/generated/prisma/client, never from @prisma/client.' — without this rule, Claude uses the standard import that doesn't work with Prisma 7.",
      "Example 2: 'Never create a README or documentation file without an explicit request.' — without this rule, Claude generates unrequested files.",
      "Example 3: 'next-auth v5 beta — Auth.js v5 API: export const { handlers, auth, signIn, signOut } = NextAuth({...}). Not the v4 style.' — without this rule, Claude uses the old API.",
    ],
  },
  quiz: [
    {
      id: "claude-md-q1",
      question: "What does the @doc/design-system.md directive do in CLAUDE.md?",
      options: [
        "Creates a hyperlink to the file",
        "Loads and injects the file content into the context of each session",
        "Executes the file as a script",
        "Creates a copy of the file in .claude/",
      ],
      correctOptionIndex: 1,
      explanation:
        "The @ directive loads the content of the referenced file and adds it to Claude's context. The file is read at each session startup, exactly as if its content were directly in CLAUDE.md.",
    },
  ],
  checklist: [
    { id: "claude-md-1", text: "I understand why CLAUDE.md is re-read at each session." },
    { id: "claude-md-2", text: "I know how to use the @ directive to import thematic files." },
    { id: "claude-md-3", text: "I can distinguish what belongs in CLAUDE.md vs in code or git." },
    { id: "claude-md-4", text: "I know how to identify the non-negotiable rules of my project." },
    { id: "claude-md-5", text: "I know how to keep CLAUDE.md short and maintainable." },
  ],
};
