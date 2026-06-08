import type { LessonContent } from "../types";

export const patternsMcp: LessonContent = {
  slug: "patterns-mcp",
  mentalModel:
    "MCP (Model Context Protocol) est le protocole standard pour connecter des outils et des sources de données à Claude. Choisir entre MCP, Server Action et tool use direct dépend de qui exécute l'appel et de la réutilisabilité voulue.",
  sections: [
    {
      title: "Qu'est-ce que MCP",
      body: [
        "MCP est un protocole ouvert d'Anthropic qui standardise la façon dont les LLMs se connectent à des systèmes externes. Un serveur MCP expose des outils (tools), des ressources (resources) et des prompts que n'importe quel client MCP peut consommer.",
        "Claude Code est un client MCP. Les serveurs MCP que tu configures dans Claude Code sont disponibles comme outils pendant tes sessions. Claude décide quand les appeler selon le contexte.",
        "L'intérêt de MCP par rapport à un tool use ad hoc : la standardisation. Un serveur MCP que tu écris une fois peut être utilisé par Claude Code, Claude Desktop, ou n'importe quelle application compatible MCP.",
      ],
      codeExample: {
        language: "typescript",
        code: `// Serveur MCP minimal en TypeScript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({ name: "mon-serveur", version: "1.0.0" });

server.tool(
  "get_lesson_count",
  "Retourne le nombre de leçons d'un module",
  { moduleSlug: z.string() },
  async ({ moduleSlug }) => {
    const count = await db.lesson.count({ where: { module: { slug: moduleSlug } } });
    return { content: [{ type: "text", text: \`\${count} leçons\` }] };
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);`,
      },
    },
    {
      title: "Quand créer un serveur MCP",
      body: [
        "Crée un serveur MCP quand tu veux exposer des capacités réutilisables entre plusieurs clients ou projets. Un serveur MCP qui donne accès à ta base de données, ton CMS, ou ton API interne est un bon candidat.",
        "MCP est aussi le bon choix quand tu veux que Claude Code accède à des données locales pendant le développement : logs de build, métriques, état d'un service. Le serveur tourne localement et Claude Code le consulte à la demande.",
        "Exemples de bons serveurs MCP : accès à une base de données, lecture de fichiers de logs, appel à une API externe, inspection d'un système de fichiers distant.",
      ],
    },
    {
      title: "Quand préférer une Server Action Next.js",
      body: [
        "Une Server Action est la bonne solution quand la mutation ou la lecture est déclenchée depuis l'interface utilisateur de ton application. C'est du code serveur appelé depuis un composant React — pas depuis Claude.",
        "Si l'utilisateur clique sur un bouton et que quelque chose s'écrit en base, c'est une Server Action. Si Claude Code doit accéder à ta base pendant le développement, c'est potentiellement un serveur MCP.",
        "Les Server Actions et MCP ne sont pas en compétition — ce sont des outils pour des contextes différents. Une Server Action est une API pour ton UI. Un serveur MCP est une API pour les LLMs.",
      ],
    },
    {
      title: "Quand utiliser le tool use direct (API)",
      body: [
        "Le tool use direct via l'API Claude est adapté quand tu construis un agent ou un pipeline IA dans ton propre code. Tu définis les outils, tu gères la boucle d'appel, tu contrôles tout.",
        "Contrairement à MCP, le tool use direct n'est pas standardisé — les outils sont définis inline et ne sont disponibles que pour cette application. C'est plus simple à mettre en place pour un cas d'usage unique.",
        "Utilise le tool use direct pour un agent dans ton application Next.js qui appelle Claude et lui donne des outils spécifiques à cette app.",
      ],
    },
    {
      title: "Tableau de décision",
      body: [
        "MCP : outils réutilisables entre projets, accès à des systèmes locaux depuis Claude Code, standardisation requise.",
        "Server Action : mutations et lectures depuis l'UI de l'application, utilisateur humain déclencheur.",
        "Tool use direct : agent IA dans ton application, contrôle total de la boucle, cas d'usage unique.",
      ],
      codeExample: {
        language: "text",
        code: `Question : qui déclenche l'appel ?
├── Un humain via l'UI → Server Action
├── Claude Code pendant le dev → Serveur MCP
└── Claude dans mon application → Tool use direct API

Question : doit-il être réutilisable entre projets ?
├── Oui → Serveur MCP
└── Non → Tool use direct ou Server Action selon le déclencheur`,
      },
    },
  ],
  whenToUse: [
    "Serveur MCP : donner à Claude Code l'accès à des données locales ou une API pendant le développement.",
    "Server Action : toute mutation ou lecture déclenchée par l'utilisateur via l'interface.",
    "Tool use direct : construire un agent IA qui appelle Claude avec des outils custom dans ton application.",
  ],
  bestPractices: [
    "Documenter précisément chaque outil MCP — la description est ce que Claude lit pour décider de l'appeler.",
    "Valider les inputs des outils MCP avec Zod — les LLMs produisent parfois des arguments inattendus.",
    "Garder les outils MCP simples et atomiques — un outil fait une chose.",
    "Tester les outils MCP indépendamment du LLM pour vérifier leur comportement.",
  ],
  checklist: [
    { id: "mcp-1", text: "Je comprends ce qu'est le protocole MCP et son rôle de standardisation." },
    { id: "mcp-2", text: "Je sais distinguer MCP, Server Action et tool use direct selon le contexte." },
    { id: "mcp-3", text: "Je sais créer un serveur MCP minimal avec @modelcontextprotocol/sdk." },
    { id: "mcp-4", text: "Je comprends que MCP et Server Actions ne sont pas en compétition." },
  ],
};
