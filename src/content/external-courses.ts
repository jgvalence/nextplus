import type { Locale } from "@/i18n/locales";

export type ExternalCourseStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";

export type ExternalCourseCategory =
  | "Fondations"
  | "API"
  | "MCP"
  | "Claude Code"
  | "Agent"
  | "Cowork"
  | "Cloud";

export type ExternalCourseLevel = "beginner" | "intermediate" | "advanced";
export type ExternalCoursePhase = 1 | 2 | 3;

export type ExternalCourse = {
  slug: string;
  title: string;
  description: string;
  level: ExternalCourseLevel;
  category: ExternalCourseCategory;
  url: string;
  phase: ExternalCoursePhase;
  position: number;
};

const BASE = "https://anthropic.skilljar.com";

const externalCoursesByLocale: Record<Locale, ExternalCourse[]> = {
  fr: [
    // Phase 1 — Fondations
    {
      slug: "ai-capabilities-and-limitations",
      title: "AI Capabilities and Limitations",
      description:
        "Comprendre comment les LLMs fonctionnent réellement : ce qu'ils peuvent faire, où ils échouent et pourquoi. Indispensable avant de prendre des décisions d'architecture impliquant Claude.",
      level: "beginner",
      category: "Fondations",
      url: `${BASE}/ai-capabilities-and-limitations`,
      phase: 1,
      position: 1,
    },
    {
      slug: "claude-101",
      title: "Claude 101",
      description:
        "Tour rapide et complet des capacités de Claude : formats de réponse, personnalisation du comportement, cas d'usage courants. Un démarrage rapide pour avoir le contexte produit complet.",
      level: "beginner",
      category: "Fondations",
      url: `${BASE}/claude-101`,
      phase: 1,
      position: 2,
    },
    {
      slug: "ai-fluency-framework-foundations",
      title: "AI Fluency: Framework & Foundations",
      description:
        "Apprendre à collaborer avec les systèmes IA de façon efficace, éthique et sécurisée. Utile autant pour développer de bons réflexes que pour parler de l'IA avec des clients ou employeurs.",
      level: "beginner",
      category: "Fondations",
      url: `${BASE}/ai-fluency-framework-foundations`,
      phase: 1,
      position: 3,
    },
    // Phase 2 — Cœur technique
    {
      slug: "building-with-claude-api",
      title: "Building with the Claude API",
      description:
        "Le cours central sur l'API Anthropic : authentification, messages API, tool use, streaming, prompt caching et bonnes pratiques de production. Incontournable pour tout développeur.",
      level: "intermediate",
      category: "API",
      url: `${BASE}/claude-with-the-anthropic-api`,
      phase: 2,
      position: 1,
    },
    {
      slug: "introduction-to-mcp",
      title: "Introduction to Model Context Protocol",
      description:
        "Créer des serveurs et clients MCP en Python pour connecter outils et données à Claude. Le protocole standard pour étendre les capacités de Claude sur n'importe quelle source de données.",
      level: "intermediate",
      category: "MCP",
      url: `${BASE}/introduction-to-model-context-protocol`,
      phase: 2,
      position: 2,
    },
    {
      slug: "mcp-advanced-topics",
      title: "Model Context Protocol: Advanced Topics",
      description:
        "Patterns avancés pour la production : sampling, notifications, accès au filesystem, transports alternatifs. La suite logique après l'introduction MCP.",
      level: "advanced",
      category: "MCP",
      url: `${BASE}/model-context-protocol-advanced-topics`,
      phase: 2,
      position: 3,
    },
    {
      slug: "claude-code-in-action",
      title: "Claude Code in Action",
      description:
        "Intégrer Claude Code dans le workflow de développement : navigation de code, édition, tests, intégrations IDE. Orienté flux de travail réel et productivité quotidienne.",
      level: "intermediate",
      category: "Claude Code",
      url: `${BASE}/claude-code-in-action`,
      phase: 2,
      position: 4,
    },
    {
      slug: "claude-code-101",
      title: "Claude Code 101",
      description:
        "De l'installation à la personnalisation avancée : subagents, MCP, Skills. Idéal pour démarrer Claude Code ou consolider les bases avant d'aller plus loin.",
      level: "beginner",
      category: "Claude Code",
      url: `${BASE}/claude-code-101`,
      phase: 2,
      position: 5,
    },
    {
      slug: "introduction-to-agent-skills",
      title: "Introduction to agent skills",
      description:
        "Créer et distribuer des Skills (fichiers .md) dans Claude Code pour automatiser les tâches répétitives et standardiser les pratiques d'équipe. Le point de départ pour des workflows Claude Code réutilisables.",
      level: "beginner",
      category: "Agent",
      url: `${BASE}/introduction-to-agent-skills`,
      phase: 2,
      position: 6,
    },
    {
      slug: "introduction-to-subagents",
      title: "Introduction to subagents",
      description:
        "Déléguer des tâches à des sous-agents isolés pour garder le contexte principal propre. Indispensable pour les workflows complexes et les tâches multi-étapes longues.",
      level: "beginner",
      category: "Agent",
      url: `${BASE}/introduction-to-subagents`,
      phase: 2,
      position: 7,
    },
    {
      slug: "introduction-to-claude-cowork",
      title: "Introduction to Claude Cowork",
      description:
        "Travailler avec Claude directement sur des fichiers locaux : task loop, plugins, skills et workflows fichiers. Plutôt orienté automatisation de tâches de bureau que développement logiciel.",
      level: "beginner",
      category: "Cowork",
      url: `${BASE}/introduction-to-claude-cowork`,
      phase: 2,
      position: 8,
    },
    // Phase 3 — Cloud
    {
      slug: "claude-with-amazon-bedrock",
      title: "Claude with Amazon Bedrock",
      description:
        "Déployer et appeler Claude via AWS Bedrock : SDK AWS, IAM, gestion du throughput et intégration dans l'écosystème enterprise AWS. AWS est présent dans la majorité des entreprises.",
      level: "intermediate",
      category: "Cloud",
      url: `${BASE}/claude-in-amazon-bedrock`,
      phase: 3,
      position: 1,
    },
    {
      slug: "claude-with-google-vertex-ai",
      title: "Claude with Google Cloud's Vertex AI",
      description:
        "Utiliser Claude sur GCP Vertex AI : authentification GCP, endpoints, throughput et intégration dans les pipelines cloud Google. Idem côté GCP pour les équipes sur Google Cloud.",
      level: "intermediate",
      category: "Cloud",
      url: `${BASE}/claude-with-google-vertex`,
      phase: 3,
      position: 2,
    },
  ],
  en: [
    // Phase 1 — Foundations
    {
      slug: "ai-capabilities-and-limitations",
      title: "AI Capabilities and Limitations",
      description:
        "Understand how LLMs actually work: what they can do, where they fail and why. Essential before making any architecture decisions that involve Claude.",
      level: "beginner",
      category: "Fondations",
      url: `${BASE}/ai-capabilities-and-limitations`,
      phase: 1,
      position: 1,
    },
    {
      slug: "claude-101",
      title: "Claude 101",
      description:
        "A quick, complete tour of Claude's capabilities: response formats, behavior customization, common use cases. A fast start to get full product context.",
      level: "beginner",
      category: "Fondations",
      url: `${BASE}/claude-101`,
      phase: 1,
      position: 2,
    },
    {
      slug: "ai-fluency-framework-foundations",
      title: "AI Fluency: Framework & Foundations",
      description:
        "Learn to collaborate with AI systems effectively, ethically, and safely. Useful for building solid habits and for technical conversations with clients or employers.",
      level: "beginner",
      category: "Fondations",
      url: `${BASE}/ai-fluency-framework-foundations`,
      phase: 1,
      position: 3,
    },
    // Phase 2 — Technical core
    {
      slug: "building-with-claude-api",
      title: "Building with the Claude API",
      description:
        "The core Anthropic API course: authentication, messages API, tool use, streaming, prompt caching and production best practices. A must for any developer working with Claude.",
      level: "intermediate",
      category: "API",
      url: `${BASE}/claude-with-the-anthropic-api`,
      phase: 2,
      position: 1,
    },
    {
      slug: "introduction-to-mcp",
      title: "Introduction to Model Context Protocol",
      description:
        "Build MCP servers and clients in Python to connect tools and data to Claude. The standard protocol for extending Claude's capabilities across any data source.",
      level: "intermediate",
      category: "MCP",
      url: `${BASE}/introduction-to-model-context-protocol`,
      phase: 2,
      position: 2,
    },
    {
      slug: "mcp-advanced-topics",
      title: "Model Context Protocol: Advanced Topics",
      description:
        "Advanced patterns for production: sampling, notifications, filesystem access, alternative transports. The logical next step after the MCP introduction.",
      level: "advanced",
      category: "MCP",
      url: `${BASE}/model-context-protocol-advanced-topics`,
      phase: 2,
      position: 3,
    },
    {
      slug: "claude-code-in-action",
      title: "Claude Code in Action",
      description:
        "Integrate Claude Code into your development workflow: code navigation, editing, testing, IDE integrations. Focused on real-world workflow and daily productivity.",
      level: "intermediate",
      category: "Claude Code",
      url: `${BASE}/claude-code-in-action`,
      phase: 2,
      position: 4,
    },
    {
      slug: "claude-code-101",
      title: "Claude Code 101",
      description:
        "From installation to advanced customization: subagents, MCP, Skills. Great for getting started with Claude Code or consolidating fundamentals before going further.",
      level: "beginner",
      category: "Claude Code",
      url: `${BASE}/claude-code-101`,
      phase: 2,
      position: 5,
    },
    {
      slug: "introduction-to-agent-skills",
      title: "Introduction to agent skills",
      description:
        "Create and distribute Skills (markdown files) in Claude Code to automate repetitive tasks and standardize team practices. The starting point for reusable Claude Code workflows.",
      level: "beginner",
      category: "Agent",
      url: `${BASE}/introduction-to-agent-skills`,
      phase: 2,
      position: 6,
    },
    {
      slug: "introduction-to-subagents",
      title: "Introduction to subagents",
      description:
        "Delegate tasks to isolated sub-agents to keep the main context clean. Essential for complex workflows and long multi-step tasks.",
      level: "beginner",
      category: "Agent",
      url: `${BASE}/introduction-to-subagents`,
      phase: 2,
      position: 7,
    },
    {
      slug: "introduction-to-claude-cowork",
      title: "Introduction to Claude Cowork",
      description:
        "Work with Claude directly on local files: task loop, plugins, skills and file workflows. More oriented toward office task automation than software development.",
      level: "beginner",
      category: "Cowork",
      url: `${BASE}/introduction-to-claude-cowork`,
      phase: 2,
      position: 8,
    },
    // Phase 3 — Cloud
    {
      slug: "claude-with-amazon-bedrock",
      title: "Claude with Amazon Bedrock",
      description:
        "Deploy and call Claude via AWS Bedrock: AWS SDK, IAM, throughput management and integration into the AWS enterprise ecosystem. AWS is present in the majority of enterprises.",
      level: "intermediate",
      category: "Cloud",
      url: `${BASE}/claude-in-amazon-bedrock`,
      phase: 3,
      position: 1,
    },
    {
      slug: "claude-with-google-vertex-ai",
      title: "Claude with Google Cloud's Vertex AI",
      description:
        "Use Claude on GCP Vertex AI: GCP authentication, endpoints, throughput and integration into Google cloud pipelines. The GCP equivalent for teams on Google Cloud.",
      level: "intermediate",
      category: "Cloud",
      url: `${BASE}/claude-with-google-vertex`,
      phase: 3,
      position: 2,
    },
  ],
};

export function getExternalCourses(locale: Locale): ExternalCourse[] {
  return externalCoursesByLocale[locale];
}

export function getExternalCoursesByPhase(
  locale: Locale,
): Map<ExternalCoursePhase, ExternalCourse[]> {
  const courses = getExternalCourses(locale);
  const map = new Map<ExternalCoursePhase, ExternalCourse[]>();
  for (const course of courses) {
    const existing = map.get(course.phase) ?? [];
    map.set(course.phase, [...existing, course]);
  }
  return map;
}
