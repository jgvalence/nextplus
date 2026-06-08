import type { LessonContent } from "../types";

export const claudeCommeReviewer: LessonContent = {
  slug: "claude-comme-reviewer",
  mentalModel:
    "Claude is an excellent reviewer when you give it the right context. An effective review prompt specifies the role, the code, expected quality criteria and the output format. The cycle is: write → get reviewed → fix.",
  sections: [
    {
      title: "Why Claude is useful as a reviewer",
      body: [
        "Claude has no ego. It identifies problems you can no longer see from staring at the same code, without unnecessary diplomacy or fear of causing offence.",
        "It can simultaneously apply multiple review criteria: security, performance, readability, consistency with the existing codebase. A human reviewer tends to focus on one aspect at a time.",
        "It's available at midnight, it doesn't get tired, and it can re-read the same diff as many times as needed with a different angle each time.",
      ],
    },
    {
      title: "The ideal review prompt",
      body: [
        "A good review prompt contains: the role you're asking Claude to adopt, the code or diff to analyze, the project context (stack, conventions), the priority quality criteria, and the expected output format.",
        "Be specific about what you want. 'Review this code' gives generic feedback. 'Look for OWASP Top 10 security flaws in this Next.js Server Action, particularly injection and auth issues' gives actionable feedback.",
        "Give the file context: what this code does, who calls it, what the constraints are. A reviewer without context will focus on superficial details.",
      ],
      codeExample: {
        language: "markdown",
        code: `You are a senior Next.js developer specialized in security.

Here is a Server Action I just wrote:

\`\`\`typescript
// src/actions/update-lesson.ts
export async function updateLesson(lessonSlug: string, content: string) {
  await prisma.lesson.update({
    where: { slug: lessonSlug },
    data: { content },
  });
}
\`\`\`

Context: Next.js application with GitHub OAuth authentication.
Lessons belong to a module, users are authenticated.

Analyze this code according to these criteria, in priority order:
1. Security (auth, authorization, input validation)
2. Robustness (error handling, types)
3. Consistency with Next.js best practices

Format: list of issues found, with for each:
- Severity (critical / important / minor)
- Problem description
- Proposed fix with code`,
      },
    },
    {
      title: "Full workflow: code → review → fix",
      body: [
        "Step 1 — Write the code. Don't self-censor during writing — make the feature work. Review comes after.",
        "Step 2 — Targeted review. Open a new conversation, send the review prompt with the code. The new conversation prevents Claude from being influenced by decisions made together.",
        "Step 3 — Prioritize fixes. Not everything needs fixing immediately. Security issues are critical. Style suggestions are optional.",
        "Step 4 — Fix and validate. After fixing, you can request a second review on the final diff to check that fixes didn't introduce new problems.",
      ],
    },
    {
      title: "Prompt patterns by objective",
      body: [
        "Security review: 'You are an OWASP security expert. Identify all vulnerabilities in this code. Rank by severity. Propose a fix for each critical issue.'",
        "Performance review: 'Identify N+1 queries, unnecessary render calculations, and memoization opportunities in this component. Estimate the impact of each optimization.'",
        "Maintainability review: 'This code will be maintained by a junior team. Identify what's hard to understand, what lacks clear naming, and missing or excessive abstractions.'",
        "Consistency review: 'Here is our CLAUDE.md and design system [paste]. Does this component respect our conventions? List the deviations.'",
      ],
    },
  ],
  bestPractices: [
    "Use a new conversation for review — Claude will be more objective without the implementation session context.",
    "Specify the role and criteria in every review prompt.",
    "Prioritize fixes by severity — don't fix everything at once.",
    "Get the final diff reviewed after fixes to check for regressions.",
    "Use /code-review for reviews on a git diff (dedicated Claude Code skill).",
  ],
  commonMistakes: [
    "Asking for too generic a review — 'what do you think of this code' produces vague feedback.",
    "Reviewing in the same conversation where code was written — Claude defends its own choices.",
    "Applying all suggestions without prioritizing — style suggestions don't warrant a full refactor.",
    "Not giving project context — Claude reviews abstract code, not your code.",
  ],
  exercise: {
    prompt:
      "Take a Server Action you've written recently. Write the complete review prompt: role, code, context, criteria and format. Then send it in a new Claude Code conversation and analyze the feedback.",
    correction: [
      "Role: 'You are a senior Next.js developer specialized in security and Auth.js best practices.'",
      "Context: mention the stack (Next.js, Prisma, Auth.js v5), the action's purpose, who triggers it.",
      "Ordered criteria: (1) auth and authorization check (2) input validation (3) error handling (4) typing.",
      "Format: issue by issue with severity, description and proposed fix.",
    ],
  },
  checklist: [
    { id: "reviewer-1", text: "I know how to build a precise review prompt with role, context and criteria." },
    { id: "reviewer-2", text: "I understand why reviewing in a new conversation is better." },
    { id: "reviewer-3", text: "I know how to prioritize fixes by severity." },
    { id: "reviewer-4", text: "I know prompt patterns by objective (security, perf, maintainability)." },
  ],
};
