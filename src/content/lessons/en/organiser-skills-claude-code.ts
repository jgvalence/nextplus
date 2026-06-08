import type { LessonContent } from "../types";

export const organiserSkillsClaudeCode: LessonContent = {
  slug: "organiser-skills-claude-code",
  mentalModel:
    "A Skill is a Markdown file that activates with /skill-name. It's a structured instruction that Claude reads before acting. Scope (project vs user) determines who can use it and from which context.",
  sections: [
    {
      title: "What is a Claude Code Skill",
      body: [
        "A Skill is a `.md` file that defines a reusable procedure. When you type `/add-lesson`, Claude Code reads the corresponding file and follows its instructions — exactly as if you'd written those instructions manually.",
        "Skills eliminate repetition: instead of re-explaining the procedure every time, you capture it once and it's instantly available. They also standardize team practices.",
        "Claude Code loads the Skill and executes it in the current context. The Skill has access to normal tools (Read, Edit, Bash, etc.) and can chain multiple complex actions.",
      ],
    },
    {
      title: "Structure of a Skill file",
      body: [
        "A Skill is a Markdown file in `.claude/commands/`. Its filename (without `.md`) becomes the slash command. A `add-lesson.md` file activates with `/add-lesson`.",
        "Recommended structure: a title describing the action, expected arguments (with `$ARGUMENTS` to capture what follows the command), numbered steps, and important reminders.",
        "Arguments passed after the command are available via `$ARGUMENTS`. If you type `/add-lesson app-router`, the skill receives `app-router` as its argument.",
      ],
      codeExample: {
        language: "markdown",
        code: `# Add a lesson

Adds a new lesson to module \`$ARGUMENTS\`.

## Steps

1. **Check the module** in \`src/content/courses.ts\`
2. **Create the FR file** in \`src/content/lessons/fr/<slug>.ts\`
3. **Create the EN file** in \`src/content/lessons/en/<slug>.ts\`
4. **Register in indexes** (fr/index.ts and en/index.ts)
5. **Declare in courses.ts** for both locales

## Reminders

- The slug must be identical everywhere
- The checklist is mandatory (minimum 3 items)`,
      },
    },
    {
      title: "Project scope vs user scope",
      body: [
        "Project Skills live in `.claude/commands/` at the project root. They can be committed to git and apply to all team members working on this project.",
        "User Skills live in `~/.claude/commands/` (home directory). They apply to all your projects, regardless of the repo. Ideal for personal reusable workflows.",
        "Decision rule: if the Skill is tied to project structure (Prisma migrations, code conventions), put it in the project. If it's a personal workflow (create a PR, summarize changes), put it in your home directory.",
      ],
    },
    {
      title: "Naming and organization",
      body: [
        "Names in kebab-case, verb + object: `add-lesson`, `create-component`, `run-migration`. Avoid generic names like `helper` or `utils`.",
        "For complex projects, you can sub-categorize with folders: `.claude/commands/db/migrate.md`. The command becomes `/db:migrate`.",
        "Document expected arguments in the skill itself — future users (you in 6 months) need to understand how to call it.",
      ],
      codeExample: {
        language: "text",
        code: `.claude/
  commands/
    add-lesson.md          # /add-lesson <moduleSlug>
    add-module.md          # /add-module <slug>
    create-migration.md    # /create-migration <name>
    db/
      reset.md             # /db:reset
      seed.md              # /db:seed`,
      },
    },
  ],
  bestPractices: [
    "Write Skill steps as if explaining to a junior developer — precise and ordered.",
    "Include important reminders (identical slugs, mandatory validations) at the end of the file.",
    "Commit project Skills to git with the rest of the code — they're part of the architecture.",
    "Test the Skill after creation to verify it produces the right result.",
    "Avoid overly generic Skills — a Skill should do one precise thing.",
  ],
  commonMistakes: [
    "Putting the Skill in the wrong folder (project vs home) — project Skills don't work outside the project.",
    "Forgetting that $ARGUMENTS captures everything after the command, not just the first word.",
    "Writing vague steps — Claude follows instructions literally, so precision is critical.",
    "Not committing project Skills — they disappear when the folder is re-cloned.",
  ],
  exercise: {
    prompt:
      "Create a `/create-component <name>` Skill that creates a React component in `src/components/<name>.tsx` with a default export, adding the correct `cn()` import and respecting the design system.",
    correction: [
      "File: `.claude/commands/create-component.md`",
      "Title: `# Create a component`",
      "Steps: (1) Verify name is PascalCase (2) Create file in src/components/ (3) Write template with cn import, props type, and default export (4) Verify the file compiles.",
      "Reminders: use semantic Tailwind tokens, import cn from @/lib/utils.",
    ],
  },
  checklist: [
    { id: "skills-1", text: "I know how to create a Skill file in .claude/commands/." },
    { id: "skills-2", text: "I understand the difference between project and user Skills." },
    { id: "skills-3", text: "I know how to use $ARGUMENTS to capture command parameters." },
    { id: "skills-4", text: "I know the kebab-case naming convention for Skills." },
    { id: "skills-5", text: "I know when to put a Skill in the project vs my home directory." },
  ],
};
