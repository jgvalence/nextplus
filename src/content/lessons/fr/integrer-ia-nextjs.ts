import type { LessonContent } from "../types";

export const integrerIaNextjs: LessonContent = {
  slug: "integrer-ia-nextjs",
  mentalModel:
    "Intégrer l'IA dans Next.js suit le même patron que n'importe quelle API externe : un Route Handler côté serveur appelle l'API Claude, et le client reçoit la réponse — soit en une fois (JSON), soit en streaming (Server-Sent Events). Le streaming est recommandé pour les LLM car il affiche les tokens au fur et à mesure sans bloquer l'UI.",
  sections: [
    {
      title: "Architecture : serveur obligatoire",
      body: [
        "L'API Claude ne doit jamais être appelée depuis un Client Component : la clé API serait exposée dans le bundle JavaScript. Tout appel à l'API Claude doit passer par un Route Handler (`src/app/api/.../route.ts`) ou une Server Action.",
        "Le Route Handler agit comme proxy : il reçoit la requête du client, appelle l'API Claude avec la clé API serveur, et retourne la réponse.",
        "Pour les Server Actions, le streaming n'est pas directement supporté — préférer un Route Handler pour les réponses streamées.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/app/api/chat/route.ts
import Anthropic from "@anthropic-ai/sdk"

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!, // Côté serveur uniquement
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
      title: "Streaming avec le Vercel AI SDK",
      body: [
        "Le Vercel AI SDK (`ai` package) simplifie le streaming des réponses LLM avec Next.js. Il fournit `streamText` côté serveur et `useChat` côté client pour afficher les tokens en temps réel.",
        "`streamText` retourne un `ReadableStream` que Next.js transmet au navigateur via Server-Sent Events. Le client lit ce stream avec `useChat` qui met à jour l'état React token par token.",
        "L'avantage du streaming : l'utilisateur voit la réponse commencer immédiatement, même si le modèle met plusieurs secondes à finir — l'expérience perçue est bien meilleure.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/app/api/chat/route.ts — avec streaming
import { streamText } from "ai"
import { anthropic } from "@ai-sdk/anthropic"

export async function POST(request: Request) {
  const { messages } = await request.json()

  const result = streamText({
    model: anthropic("claude-sonnet-4-6"),
    system: "Tu es un assistant pédagogique pour apprendre Next.js.",
    messages,
  })

  return result.toDataStreamResponse()
}`,
      },
    },
    {
      title: "Interface de chat avec useChat",
      body: [
        "`useChat` est un hook fourni par le Vercel AI SDK qui gère l'état de la conversation : liste des messages, champ de saisie, état de chargement, et appel au Route Handler.",
        "Il s'occupe de l'envoi de la requête, de la lecture du stream, et de la mise à jour de l'état React — pas besoin de gérer manuellement `fetch` ou `ReadableStream`.",
        "Le hook expose `messages` (historique), `input` (valeur du champ), `handleInputChange`, `handleSubmit` et `isLoading`.",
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
              {message.role === "user" ? "Vous" : "Assistant"}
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
          placeholder="Posez une question sur Next.js..."
          className="flex-1 border rounded px-3 py-2"
        />
        <button type="submit" disabled={isLoading}>
          Envoyer
        </button>
      </form>
    </div>
  )
}`,
      },
    },
    {
      title: "Appel simple sans streaming",
      body: [
        "Pour des cas simples (génération d'un texte court, classification, extraction), un appel non streamé suffit. Le Route Handler retourne du JSON classique.",
        "Depuis un Client Component, appeler le Route Handler avec `fetch` et attendre le JSON. Depuis un Server Component ou Server Action, appeler directement le SDK Anthropic.",
        "Utiliser le streaming seulement si l'utilisateur attend une réponse longue ou si la latence perçue compte — sinon un appel simple est suffisant.",
      ],
      codeExample: {
        language: "ts",
        code: `// Server Action — génération simple sans streaming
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
        content: \`Résume ce texte en 2 phrases : \${text}\`,
      },
    ],
  })

  return message.content[0].type === "text" ? message.content[0].text : ""
}`,
      },
    },
    {
      title: "Variables d'environnement et sécurité",
      body: [
        "La clé API Anthropic doit être dans `.env.local` avec le nom `ANTHROPIC_API_KEY`. Elle n'est accessible que côté serveur — ne jamais la préfixer `NEXT_PUBLIC_`.",
        "Valider et limiter les inputs utilisateur avant de les envoyer à l'API : longueur maximale, filtrage de contenu, rate limiting. Une API LLM peut être coûteuse en cas d'abus.",
        "Authentifier les appels à vos Route Handlers IA — vérifier la session avant d'appeler l'API Claude pour éviter que des utilisateurs non authentifiés ne consomment votre quota.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/app/api/chat/route.ts — avec auth et validation
import { auth } from "@/lib/auth"
import { streamText } from "ai"
import { anthropic } from "@ai-sdk/anthropic"

export async function POST(request: Request) {
  // Auth obligatoire
  const session = await auth()
  if (!session?.user?.id) {
    return new Response("Unauthorized", { status: 401 })
  }

  const { messages } = await request.json()

  // Validation basique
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
    "Appeler l'API Anthropic directement depuis un Client Component — la clé API est exposée dans le bundle JS.",
    "Oublier d'authentifier le Route Handler IA — n'importe qui peut consommer votre quota API.",
    "Utiliser `NEXT_PUBLIC_ANTHROPIC_API_KEY` — préfixer une clé API avec `NEXT_PUBLIC_` l'expose côté client.",
    "Ne pas limiter la longueur des messages envoyés à l'API — un prompt très long peut générer des coûts élevés.",
  ],
  bestPractices: [
    "Toujours passer par un Route Handler ou une Server Action pour appeler l'API Claude — jamais depuis le client.",
    "Authentifier chaque requête vers le Route Handler IA avec `auth()`.",
    "Utiliser `claude-haiku-4-5-20251001` pour les tâches simples et rapides, `claude-sonnet-4-6` pour les tâches complexes — la différence de coût est significative.",
    "Implémenter un rate limiting par utilisateur pour éviter les abus.",
  ],
  whenToUse: [
    "Route Handler + streaming : chat interactif, génération de texte long, réponses que l'utilisateur attend.",
    "Server Action + appel simple : génération courte, classification, résumé — quand le streaming n'apporte pas de valeur UX.",
    "Server Component + appel direct : contenu IA pré-généré au moment du rendu de la page.",
  ],
  whenToAvoid: [
    "Ne pas appeler l'API Claude depuis un Client Component — jamais.",
    "Ne pas utiliser le streaming pour des réponses très courtes (moins de 100 tokens) — la surcharge du streaming n'en vaut pas la peine.",
  ],
  exercise: {
    prompt:
      "Crée un Route Handler `POST /api/explain` qui reçoit `{ code: string }` et retourne une explication du code en français. Ajouter : (1) vérification de la session, (2) validation que `code` est une string de moins de 2000 caractères, (3) appel à `claude-haiku-4-5-20251001` avec un system prompt pédagogique.",
    correction: [
      "Vérifier `auth()` et retourner 401 si pas de session.",
      "Valider `typeof code === 'string' && code.length <= 2000`, retourner 400 sinon.",
      "Appeler `client.messages.create({ model: 'claude-haiku-4-5-20251001', system: 'Tu es un formateur Next.js...', messages: [{ role: 'user', content: code }] })`.",
      "Retourner `Response.json({ explanation: text })`.",
    ],
  },
  quiz: [
    {
      id: "ia-api-key-exposure",
      question: "Pourquoi ne pas appeler l'API Claude directement depuis un Client Component ?",
      options: [
        "L'API Claude ne supporte pas les requêtes CORS",
        "La clé API serait incluse dans le bundle JavaScript et visible par n'importe qui",
        "Les Client Components ne peuvent pas faire de requêtes HTTP",
        "Le SDK Anthropic n'est pas compatible avec les navigateurs",
      ],
      correctOptionIndex: 1,
      explanation:
        "Toute variable ou import dans un Client Component fait partie du bundle JS envoyé au navigateur. La clé API serait visible dans les DevTools ou en inspectant le bundle — une faille de sécurité critique.",
    },
    {
      id: "ia-streaming-benefit",
      question: "Quel est le principal avantage du streaming pour une interface de chat IA ?",
      options: [
        "Réduire le coût des tokens",
        "Afficher les tokens au fur et à mesure, améliorant la latence perçue",
        "Éviter les erreurs réseau",
        "Permettre plusieurs requêtes simultanées",
      ],
      correctOptionIndex: 1,
      explanation:
        "Sans streaming, l'utilisateur attend que le modèle génère toute la réponse avant de voir quoi que ce soit — plusieurs secondes de blanc. Le streaming affiche chaque token dès qu'il est généré, rendant l'expérience bien plus réactive.",
    },
    {
      id: "ia-model-choice",
      question: "Pour générer un bref résumé de 2 phrases d'un texte, quel modèle est le plus adapté ?",
      options: [
        "claude-opus-4-8 — le plus puissant",
        "claude-sonnet-4-6 — le meilleur équilibre",
        "claude-haiku-4-5-20251001 — rapide et économique pour les tâches simples",
        "Peu importe, les modèles sont interchangeables",
      ],
      correctOptionIndex: 2,
      explanation:
        "Haiku est le modèle le plus rapide et le moins coûteux. Pour des tâches simples comme un résumé court, il est largement suffisant. Réserver Sonnet et Opus pour les tâches complexes nécessitant du raisonnement approfondi.",
    },
  ],
  checklist: [
    {
      id: "no-client-api-call",
      text: "Je n'appelle jamais l'API Claude depuis un Client Component — toujours via un Route Handler ou une Server Action.",
    },
    {
      id: "auth-route-handler",
      text: "Mes Route Handlers IA vérifient la session avec auth() avant d'appeler l'API.",
    },
    {
      id: "env-var-secure",
      text: "Ma clé API est dans ANTHROPIC_API_KEY (sans NEXT_PUBLIC_) pour rester côté serveur.",
    },
    {
      id: "model-choice",
      text: "Je choisis le modèle selon la complexité de la tâche : Haiku pour les tâches simples, Sonnet pour les tâches complexes.",
    },
  ],
  resources: [
    "Documentation Anthropic — Claude API",
    "Vercel AI SDK — useChat",
    "Documentation Next.js — Route Handlers",
  ],
};
