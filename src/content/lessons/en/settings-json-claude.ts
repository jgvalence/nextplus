import type { LessonContent } from "../types";

export const settingsJsonClaude: LessonContent = {
  slug: "settings-json-claude",
  mentalModel:
    "settings.json controls what Claude Code can do without asking for permission. Pre-approving safe commands reduces friction and speeds up workflow. Scope (project vs user) determines where the permission applies.",
  sections: [
    {
      title: "Why settings.json exists",
      body: [
        "By default, Claude Code asks for confirmation before executing Bash commands, modifying certain files or calling certain tools. This is an important safety measure — but it can become noise if you find yourself approving the same actions 50 times a day.",
        "settings.json lets you pre-approve (or deny) specific actions. Claude then executes them without interruption, within the limits you've defined.",
        "Configuration is different from CLAUDE.md: CLAUDE.md gives instructions to Claude (how to behave), settings.json gives permissions to the runtime (what it can do automatically).",
      ],
    },
    {
      title: "File structure",
      body: [
        "settings.json is a JSON file in `.claude/settings.json` (project scope) or `~/.claude/settings.json` (global user scope).",
        "Main keys: `permissions` (for tools), `hooks` (automatic actions on events), and some general settings (model, behavior).",
      ],
      codeExample: {
        language: "json",
        code: `{
  "permissions": {
    "allow": [
      "Bash(npm run lint)",
      "Bash(npm run build)",
      "Bash(npx tsc --noEmit)",
      "Bash(npm run test:*)",
      "Bash(npx prisma generate)",
      "Bash(git status)",
      "Bash(git diff*)",
      "Bash(git log*)"
    ],
    "deny": [
      "Bash(rm -rf *)",
      "Bash(git push --force*)"
    ]
  }
}`,
      },
    },
    {
      title: "Project scope vs user scope",
      body: [
        "`.claude/settings.json` applies only to this project. Commit it to git so the whole team benefits from the same permissions. Ideal for build, lint, test commands — project-specific.",
        "`~/.claude/settings.json` applies to all your projects. For permissions you want everywhere: `git status`, `git log`, `git diff`, reading common files.",
        "Project and user permissions accumulate. A denied permission (`deny`) in either one blocks the action.",
      ],
    },
    {
      title: "Hooks — automating actions",
      body: [
        "Hooks let you execute shell commands automatically in response to Claude Code events: session start, stop, after each file modification.",
        "Typical use cases: show a notification when Claude stops, run lint after a modification, log actions for audit.",
        "Hooks are defined in settings.json under the `hooks` key. Each hook specifies the event (`PreToolUse`, `PostToolUse`, `Stop`) and the command to execute.",
      ],
      codeExample: {
        language: "json",
        code: `{
  "hooks": {
    "Stop": [
      {
        "matcher": "",
        "hooks": [
          {
            "type": "command",
            "command": "echo 'Claude Code session ended' | terminal-notifier -title 'Claude Code'"
          }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "npx tsc --noEmit 2>&1 | head -5"
          }
        ]
      }
    ]
  }
}`,
      },
    },
    {
      title: "Common usage patterns",
      body: [
        "Pre-approve standard dev commands: `npm run dev`, `npm run build`, `npm run lint`, `npx tsc --noEmit`. These are slow, safe operations — let them through.",
        "Pre-approve read-only git commands: `git status`, `git diff`, `git log`. Claude uses them constantly to understand the repo state.",
        "Never pre-approve destructive commands: `rm -rf`, `git reset --hard`, `git push --force`. The confirmation prompt is a useful safety measure.",
        "Pre-approve safe Prisma commands: `prisma generate`, `prisma studio`. Block `prisma migrate reset` which is destructive.",
      ],
    },
  ],
  bestPractices: [
    "Start with few permissions, add progressively based on actual need.",
    "Commit .claude/settings.json to the project to share permissions with the team.",
    "Never pre-approve destructive commands — the confirmation prompt protects against them.",
    "Use wildcards carefully: `Bash(npm run test:*)` allows `npm run test:unit` but also `npm run test:evil`.",
    "Use the /fewer-permission-prompts skill to automatically identify the right permissions to add.",
  ],
  commonMistakes: [
    "Pre-approving too many commands — reducing prompts is good, removing all supervision is risky.",
    "Using `Bash(*)` which allows any command — never do this.",
    "Forgetting to commit the file — permissions disappear if the repo is re-cloned.",
    "Confusing settings.json with CLAUDE.md — one gives permissions, the other gives instructions.",
  ],
  checklist: [
    { id: "settings-1", text: "I know how to create settings.json in .claude/ for project scope." },
    { id: "settings-2", text: "I understand the difference between allow and deny in permissions." },
    { id: "settings-3", text: "I can distinguish project scope (.claude/) and user scope (~/.claude/)." },
    { id: "settings-4", text: "I know how to configure a PostToolUse hook to run code after a modification." },
    { id: "settings-5", text: "I understand why not to pre-approve destructive commands." },
  ],
};
