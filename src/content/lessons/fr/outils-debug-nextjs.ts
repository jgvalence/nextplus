import type { LessonContent } from "../types";

export const outilsDebugNextjs: LessonContent = {
  slug: "outils-debug-nextjs",
  mentalModel:
    "Debugger une app Next.js nécessite plusieurs couches : React DevTools pour l'arbre de composants et le state, l'onglet Network pour les requêtes et les réponses, Prisma query logs pour les requêtes SQL, et les logs Next.js en mode `--inspect` pour le Node.js côté serveur. Chaque outil a son domaine — les connaître évite de chercher au mauvais endroit.",
  sections: [
    {
      title: "React DevTools — composants et state",
      body: [
        "React DevTools (extension Chrome/Firefox) permet d'inspecter l'arbre de composants, lire le state et les props de chaque composant, et identifier les re-renders.",
        "L'onglet **Components** montre la hiérarchie. Cliquer sur un composant affiche son state, ses props, les hooks utilisés. Survoler un composant le met en surbrillance dans la page.",
        "L'onglet **Profiler** enregistre les rendus et montre quels composants ont re-rendu, combien de fois et pourquoi — essentiel pour identifier les problèmes de performance.",
      ],
      codeExample: {
        language: "tsx",
        code: `// Astuce : nommer les composants explicitement aide React DevTools
// ❌ Composants anonymes — difficiles à identifier dans DevTools
export default () => <div>...</div>
const List = ({ items }) => items.map(i => <div key={i.id}>{i.name}</div>)

// ✅ Composants nommés — visibles clairement dans l'arbre DevTools
export default function HomePage() { return <div>...</div> }
const ItemList = function ItemList({ items }) {
  return items.map(i => <div key={i.id}>{i.name}</div>)
}

// Astuce : displayName pour les composants HOC ou memo
const MemoizedList = memo(function ItemList({ items }) { ... })
// Apparaît comme "ItemList" dans DevTools, pas "Anonymous"`,
      },
    },
    {
      title: "Network tab — inspecter les requêtes",
      body: [
        "L'onglet Network des DevTools navigateur montre toutes les requêtes HTTP : API routes, Server Actions, fetch depuis les composants client.",
        "Pour les Server Actions : elles apparaissent comme des requêtes POST vers la route de la page. Inspecter le payload (onglet Payload) et la réponse (onglet Preview) pour débugger.",
        "Filtrer par type : `Fetch/XHR` pour les requêtes programmatiques, `Doc` pour les navigations. Utiliser la recherche pour trouver une requête spécifique.",
      ],
      codeExample: {
        language: "ts",
        code: `// Ajouter des logs dans les Server Actions pour les voir dans les logs serveur
"use server"
export async function createNote(data: unknown) {
  console.log("[createNote] Données reçues:", data) // visible dans le terminal Next.js

  const result = noteSchema.safeParse(data)
  if (!result.success) {
    console.log("[createNote] Erreur validation:", result.error.flatten())
    return { success: false, errors: result.error.flatten().fieldErrors }
  }

  // Les logs serveur apparaissent dans le terminal, pas dans la console navigateur
  console.log("[createNote] Données validées:", result.data)
}`,
      },
    },
    {
      title: "Prisma query logs — voir le SQL généré",
      body: [
        "Activer les logs Prisma pour voir chaque requête SQL exécutée, son temps d'exécution et les paramètres. Indispensable pour détecter les requêtes N+1 et les requêtes lentes.",
        "Configurer dans `src/lib/prisma.ts` avec `log: ['query', 'warn', 'error']`.",
        "En développement seulement — ne jamais activer les logs query en production (performance et confidentialité des données).",
      ],
      codeExample: {
        language: "ts",
        code: `// src/lib/prisma.ts — activer les logs en développement
import { PrismaClient } from "@/generated/prisma/client"
import { PrismaLibSQL } from "@prisma/adapter-libsql"
import { createClient } from "@libsql/client"

const globalForPrisma = global as unknown as { prisma: PrismaClient }

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development"
      ? ["query", "warn", "error"]  // Logs SQL en dev
      : ["warn", "error"],           // Seulement erreurs en prod
  })

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma

// Output dans le terminal :
// prisma:query SELECT "User"."id", "User"."email" FROM "User" WHERE "User"."id" = $1 LIMIT $2 OFFSET $3
// prisma:query   17ms`,
      },
    },
    {
      title: "Debugger les Server Components et Actions",
      body: [
        "Les Server Components et Actions s'exécutent côté serveur — leurs logs sont dans le **terminal** Next.js, pas dans la console du navigateur.",
        "`console.log` dans un Server Component s'affiche dans le terminal de développement. En production, utiliser un service de logging (Vercel logs, Datadog, etc.).",
        "Pour inspecter une valeur complexe côté serveur, `console.dir(obj, { depth: null })` affiche l'objet complet sans troncature.",
      ],
      codeExample: {
        language: "ts",
        code: `// Server Component — logs dans le terminal
async function UserDashboard({ userId }: { userId: string }) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { notes: true },
  })

  // Visible dans le terminal next dev, PAS dans la console navigateur
  console.log("User:", user?.name, "Notes:", user?.notes.length)

  // Pour des objets profonds
  console.dir(user, { depth: null })

  return <div>{user?.name}</div>
}

// Astuce : variable d'environnement pour activer/désactiver les logs
if (process.env.DEBUG === "true") {
  console.log("[DEBUG] Prisma query result:", result)
}`,
      },
    },
    {
      title: "Mode inspect — debugger côté serveur avec un breakpoint",
      body: [
        "Lancer Next.js avec `NODE_OPTIONS='--inspect' npm run dev` ouvre un port de debugging Node.js. On peut s'y connecter depuis Chrome DevTools (`chrome://inspect`) ou VS Code.",
        "Ajouter `debugger;` dans le code serveur ou poser des breakpoints dans VS Code pour stopper l'exécution et inspecter les variables.",
        "Configuration VS Code dans `.vscode/launch.json` pour attacher le debugger automatiquement.",
      ],
      codeExample: {
        language: "json",
        code: `// .vscode/launch.json — debugger Next.js côté serveur
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Next.js: debug server-side",
      "type": "node-terminal",
      "request": "launch",
      "command": "npm run dev",
      "env": { "NODE_OPTIONS": "--inspect" },
      "serverReadyAction": {
        "pattern": "started server on .+, url: (https?://.+)",
        "uriFormat": "%s",
        "action": "debugWithChrome"
      }
    }
  ]
}

// Dans le code — poser un breakpoint programmatique
export async function createNote(data: unknown) {
  debugger // L'exécution s'arrête ici si le debugger est attaché
  const result = noteSchema.safeParse(data)
}`,
      },
    },
  ],
  commonMistakes: [
    "Chercher les logs des Server Components dans la console navigateur — ils sont dans le terminal du serveur.",
    "Activer les logs Prisma query en production — dégradation des performances et exposition des données dans les logs.",
    "Ne pas nommer les composants — l'arbre React DevTools montre \"Anonymous\" partout.",
    "Oublier de désactiver `debugger` avant de commiter — l'exécution s'arrête si le debugger est actif.",
  ],
  bestPractices: [
    "Nommer tous les composants explicitement (pas de fonctions fléchées anonymes exportées par défaut).",
    "Activer les logs Prisma uniquement en développement avec `process.env.NODE_ENV === 'development'`.",
    "Utiliser React DevTools Profiler avant d'optimiser avec `useMemo`/`useCallback` — mesurer avant d'optimiser.",
    "Ajouter `.vscode/launch.json` au projet pour faciliter le debugging côté serveur.",
  ],
  whenToUse: [
    "React DevTools Components : debugger le state, les props, les hooks d'un composant.",
    "React DevTools Profiler : identifier les composants qui se re-rendent trop souvent.",
    "Network tab : inspecter les requêtes API, les Server Actions, les headers et les réponses.",
    "Prisma logs : identifier les requêtes N+1, les requêtes lentes, vérifier le SQL généré.",
    "Node inspect : poser des breakpoints côté serveur dans les Server Actions.",
  ],
  exercise: {
    prompt:
      "Reproduis une situation de debugging : dans une Server Action `getNotesWithAuthor()`, active les logs Prisma en dev, ajoute un `console.log` avec le nombre de notes retournées, et identifie si la requête génère une N+1 (une requête par note pour charger l'auteur). Corrige en ajoutant `include: { user: true }` pour charger l'auteur en une seule requête.",
    correction: [
      "Activer `log: ['query']` dans le client Prisma.",
      "Observer dans le terminal : si N notes → N+1 requêtes, c'est une N+1.",
      "Corriger avec `prisma.note.findMany({ include: { user: true } })`.",
      "Vérifier dans le terminal qu'une seule requête SQL avec JOIN est générée.",
    ],
  },
  quiz: [
    {
      id: "server-component-logs",
      question: "Où s'affichent les `console.log` écrits dans un Server Component ?",
      options: [
        "Dans la console du navigateur (DevTools)",
        "Dans le terminal Next.js (côté serveur)",
        "Dans les deux — Next.js synchronise les logs",
        "Nulle part — `console.log` est ignoré dans les Server Components",
      ],
      correctOptionIndex: 1,
      explanation:
        "Les Server Components s'exécutent côté serveur. Leurs logs apparaissent dans le terminal où `next dev` (ou `next start`) est lancé — pas dans la console navigateur. En production, ils apparaissent dans les logs du serveur (Vercel, AWS, etc.).",
    },
    {
      id: "n-plus-one",
      question: "Qu'est-ce qu'une requête N+1 avec Prisma et comment la corriger ?",
      options: [
        "Une requête qui retourne N+1 résultats de trop — corriger avec `.take(N)`",
        "N requêtes pour charger N relations d'une liste — corriger avec `include: { relation: true }`",
        "Une requête qui s'exécute N fois de suite — corriger avec `useMemo`",
        "Une migration qui ajoute N+1 colonnes — corriger avec `prisma migrate reset`",
      ],
      correctOptionIndex: 1,
      explanation:
        "Le problème N+1 : si on charge 10 posts et qu'on accède à `post.author` sans `include`, Prisma exécute 1 requête pour les posts + 10 requêtes pour les auteurs = 11 requêtes. Solution : `prisma.post.findMany({ include: { author: true } })` — une seule requête avec JOIN.",
    },
    {
      id: "prisma-logs-production",
      question: "Pourquoi ne faut-il pas activer les logs `query` de Prisma en production ?",
      options: [
        "Prisma ne supporte pas les logs en production",
        "Dégradation des performances et exposition potentielle de données sensibles dans les logs",
        "Les logs query font planter le serveur Next.js",
        "Ils augmentent la taille du bundle JavaScript",
      ],
      correctOptionIndex: 1,
      explanation:
        "Chaque requête SQL loguée a un coût CPU et I/O. En production sous charge, ça peut dégrader les performances. De plus, les logs SQL contiennent les valeurs des paramètres — des données utilisateur peuvent se retrouver dans des systèmes de logging externes. Limiter les logs production à `['warn', 'error']`.",
    },
  ],
  checklist: [
    {
      id: "know-devtools",
      text: "Je sais utiliser React DevTools Components pour inspecter le state/props et Profiler pour identifier les re-renders coûteux.",
    },
    {
      id: "know-server-logs",
      text: "Je cherche les logs des Server Components et Server Actions dans le terminal, pas dans la console navigateur.",
    },
    {
      id: "know-prisma-logs",
      text: "J'active les logs Prisma uniquement en développement et je les utilise pour détecter les requêtes N+1.",
    },
    {
      id: "know-network-tab",
      text: "J'utilise l'onglet Network pour inspecter les Server Actions (POST) et leurs payloads.",
    },
  ],
};
