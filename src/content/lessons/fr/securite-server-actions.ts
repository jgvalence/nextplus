import type { LessonContent } from "../types";

export const securiteServerActions: LessonContent = {
  slug: "securite-server-actions",
  mentalModel:
    "Une Server Action est un endpoint HTTP — n'importe qui peut l'appeler directement. Elle doit donc vérifier **elle-même** : qui appelle (session), ce qu'il peut faire (autorisation), et que les données sont valides (Zod). Next.js gère le CSRF automatiquement pour les Server Actions, mais rien d'autre. La défense en profondeur s'applique : chaque action est son propre gardien.",
  sections: [
    {
      title: "Une Server Action est un endpoint public",
      body: [
        "Le code d'une Server Action s'exécute côté serveur, mais elle est appelable par n'importe quelle requête HTTP POST — pas seulement depuis votre formulaire React.",
        "Un attaquant peut découvrir l'URL d'une Server Action (elle est dans le bundle JavaScript) et l'appeler directement avec `fetch` ou `curl`.",
        "Conséquence : **chaque** Server Action qui lit ou modifie des données doit vérifier la session et les autorisations, même si elle n'est utilisée que dans une page protégée.",
        "C'est aussi pourquoi le paramètre `data` doit toujours être typé `unknown`, jamais avec le type inféré par Zod. Les types TypeScript n'existent qu'à la compilation — à l'exécution, n'importe qui peut envoyer `{ content: null }` ou `{ userId: '99' }` peu importe ce que TypeScript déclare. `safeParse` est la seule garantie réelle.",
      ],
    },
    {
      title: "Vérification de session",
      body: [
        "La première ligne d'une Server Action qui touche des données utilisateur : vérifier la session avec `auth()`.",
        "Si `session` est `null`, retourner immédiatement une erreur — ne jamais continuer sans session quand l'action la requiert.",
        "Récupérer `session.user.id` pour les opérations de base de données — jamais faire confiance à un `userId` venant des données du formulaire.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/actions/notes.ts
"use server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { noteSchema } from "@/lib/validations/note"

type ActionResult = { success: true } | { success: false; errors: Record<string, string[]> }

export async function createNote(
  _prev: ActionResult,
  data: unknown
): Promise<ActionResult> {
  // 1. Vérification de session — TOUJOURS en premier
  const session = await auth()
  if (!session?.user?.id) {
    return { success: false, errors: { _form: ["Connexion requise"] } }
  }

  // 2. Validation des données
  const result = noteSchema.safeParse(data)
  if (!result.success) {
    return { success: false, errors: result.error.flatten().fieldErrors }
  }

  // 3. Mutation avec l'ID de session — jamais depuis le formulaire
  await prisma.note.create({
    data: {
      ...result.data,
      userId: session.user.id, // ← depuis la session, pas depuis data
    },
  })

  return { success: true }
}`,
      },
    },
    {
      title: "Vérification d'autorisation (ownership)",
      body: [
        "Vérifier la session ne suffit pas — un utilisateur connecté ne peut modifier que **ses propres** ressources.",
        "Avant toute modification, récupérer la ressource en base et vérifier que `resource.userId === session.user.id`.",
        "Ne jamais construire la requête `UPDATE` avec un `WHERE id = X AND userId = Y` sans vérification préalable — retourner une erreur explicite si la ressource n'appartient pas à l'utilisateur.",
      ],
      codeExample: {
        language: "ts",
        code: `export async function deleteNote(
  _prev: ActionResult,
  noteId: string
): Promise<ActionResult> {
  const session = await auth()
  if (!session?.user?.id) {
    return { success: false, errors: { _form: ["Connexion requise"] } }
  }

  // Vérification d'ownership avant la suppression
  const note = await prisma.note.findUnique({ where: { id: noteId } })

  if (!note) {
    return { success: false, errors: { _form: ["Note introuvable"] } }
  }

  // L'utilisateur connecté ne peut supprimer que ses propres notes
  if (note.userId !== session.user.id) {
    return { success: false, errors: { _form: ["Action non autorisée"] } }
  }

  await prisma.note.delete({ where: { id: noteId } })
  return { success: true }
}`,
      },
    },
    {
      title: "CSRF — ce que Next.js gère automatiquement",
      body: [
        "Les Server Actions Next.js incluent une protection CSRF automatique : Next.js vérifie que la requête vient bien du même origin que l'application.",
        "Concrètement, Next.js vérifie le header `Origin` pour s'assurer que la requête ne provient pas d'un autre site (attaque cross-site).",
        "Cette protection est active par défaut — aucune configuration nécessaire. Cela ne dispense pas des vérifications de session et d'autorisation, mais protège contre les formulaires malveillants d'autres origines.",
      ],
      codeExample: {
        language: "ts",
        code: `// Next.js gère automatiquement la vérification CSRF pour les Server Actions
// Pas besoin de token CSRF manuel, contrairement aux API Routes classiques

// Ce que Next.js vérifie automatiquement :
// ✓ Header Origin correspond au domaine de l'app
// ✓ La requête utilise POST (pas GET)

// Ce que vous devez toujours gérer vous-même :
// ✓ Vérification de session (auth())
// ✓ Vérification d'autorisation (userId === session.user.id)
// ✓ Validation des données (zodSchema.safeParse)`,
      },
    },
    {
      title: "Rate limiting",
      body: [
        "Sans rate limiting, une Server Action peut être appelée des milliers de fois par seconde — attaque par force brute sur une connexion, spam sur un formulaire de contact.",
        "Solution simple : Upstash Rate Limit (Redis serverless) ou un middleware de rate limiting avec `next/headers` pour lire l'IP.",
        "Pour les actions sensibles (login, création de compte, envoi d'email), toujours limiter le nombre d'appels par IP et par fenêtre de temps.",
      ],
      codeExample: {
        language: "ts",
        code: `// Exemple avec @upstash/ratelimit + @upstash/redis
import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"
import { headers } from "next/headers"

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(5, "1 m"), // 5 appels / minute
})

export async function login(
  _prev: ActionResult,
  data: unknown
): Promise<ActionResult> {
  // Rate limiting sur l'IP
  const ip = (await headers()).get("x-forwarded-for") ?? "unknown"
  const { success: allowed } = await ratelimit.limit(ip)

  if (!allowed) {
    return {
      success: false,
      errors: { _form: ["Trop de tentatives. Réessayez dans 1 minute."] },
    }
  }

  // Suite de la logique de connexion...
  const result = loginSchema.safeParse(data)
  // ...
}`,
      },
    },
  ],
  commonMistakes: [
    "Typer le paramètre `data` avec le type Zod inféré (`z.infer<typeof schema>`) — cela donne une fausse sécurité. Les types n'existent pas à l'exécution : un appelant peut envoyer n'importe quoi. Toujours `data: unknown` + `safeParse`.",
    "Faire confiance à un `userId` venant du formulaire — toujours lire l'ID depuis `session.user.id`.",
    "Vérifier la session dans le composant mais pas dans la Server Action — le composant est côté client, l'action peut être appelée directement.",
    "Supposer que la protection CSRF de Next.js suffit — elle protège contre les requêtes cross-origin, pas contre les appels directs d'un attaquant authentifié.",
    "Ne pas vérifier l'ownership avant une modification — un utilisateur peut modifier les données d'un autre en envoyant un ID différent.",
    "Mettre la vérification de session à la fin de l'action — la mettre en premier pour court-circuiter dès que possible.",
  ],
  bestPractices: [
    "Ordre canonique dans chaque action : session → autorisation → validation Zod → mutation.",
    "Ne jamais faire confiance aux IDs venant des données du formulaire pour les mutations — utiliser `session.user.id`.",
    "Pour les actions sensibles (login, inscription), ajouter un rate limiting par IP.",
    "Retourner le même message d'erreur pour \"non trouvé\" et \"non autorisé\" — éviter de révéler si une ressource existe.",
    "Logger les tentatives d'accès non autorisées pour détecter des comportements suspects.",
  ],
  whenToUse: [
    "Vérification de session : dans toute Server Action qui lit ou écrit des données liées à un utilisateur.",
    "Vérification d'ownership : avant toute modification ou suppression d'une ressource.",
    "Rate limiting : pour les actions sensibles (authentification, envoi d'email, création de compte).",
  ],
  exercise: {
    prompt:
      "Crée une Server Action `updateNote(_prev, { noteId, content })` dans `src/actions/notes.ts`. Elle doit : vérifier la session, valider les données avec Zod (`noteId: z.string().cuid()`, `content: z.string().min(1).max(5000)`), récupérer la note en base, vérifier que `note.userId === session.user.id` (retourner `_form: ['Non autorisé']` sinon), puis mettre à jour la note. Retourner `{ success: true }` ou `{ success: false, errors }`.",
    correction: [
      "Vérifier `session?.user?.id` en premier.",
      "Valider avec `updateNoteSchema.safeParse({ noteId, content })`.",
      "Récupérer la note avec `prisma.note.findUnique({ where: { id: noteId } })`.",
      "Comparer `note.userId !== session.user.id` et retourner `{ _form: ['Non autorisé'] }` si différent.",
      "Appeler `prisma.note.update({ where: { id: noteId }, data: { content } })` uniquement si tout est valide.",
    ],
  },
  quiz: [
    {
      id: "trust-userid",
      question:
        "Un formulaire d'édition envoie `{ noteId, content, userId }` à une Server Action. Doit-on utiliser le `userId` reçu pour la mise à jour ?",
      options: [
        "Oui — le formulaire est dans une page protégée par middleware",
        "Oui — le userId est validé par Zod",
        "Non — toujours utiliser `session.user.id` depuis `auth()`, jamais une valeur venant du client",
        "Oui si l'utilisateur est administrateur",
      ],
      correctOptionIndex: 2,
      explanation:
        "N'importe qui peut modifier la valeur `userId` dans une requête — même depuis une page protégée, les outils développeur permettent de manipuler les données envoyées. La seule source fiable pour l'identité de l'utilisateur est `session.user.id` retourné par `auth()` côté serveur.",
    },
    {
      id: "csrf-protection",
      question: "Next.js protège-t-il automatiquement les Server Actions contre les attaques CSRF ?",
      options: [
        "Non — il faut implémenter un token CSRF manuellement",
        "Oui — Next.js vérifie le header Origin pour rejeter les requêtes cross-origin",
        "Oui — Next.js chiffre toutes les Server Actions",
        "Partiellement — uniquement pour les formulaires avec `<form action={action}>`",
      ],
      correctOptionIndex: 1,
      explanation:
        "Next.js vérifie automatiquement le header `Origin` sur les requêtes de Server Actions. Si la requête vient d'un origin différent (attaque CSRF classique depuis un autre site), elle est rejetée. Mais cela ne protège pas contre les appels directs d'un attaquant depuis le même origin ou depuis des outils comme `curl`.",
    },
    {
      id: "ownership-check",
      question:
        "Un utilisateur connecté envoie `noteId = '123'` à une action de suppression. Que doit faire l'action ?",
      options: [
        "Supprimer directement la note `WHERE id = '123'` — l'utilisateur est authentifié",
        "Récupérer la note, vérifier que `note.userId === session.user.id`, puis supprimer seulement si c'est le cas",
        "Valider que `noteId` est un CUID valide avec Zod, puis supprimer",
        "Vérifier le rôle de l'utilisateur dans la session",
      ],
      correctOptionIndex: 1,
      explanation:
        "Un utilisateur authentifié peut envoyer n'importe quel `noteId` — y compris celui d'une note appartenant à quelqu'un d'autre. L'action doit récupérer la ressource en base et comparer `note.userId` avec `session.user.id` avant d'autoriser la suppression.",
    },
    {
      id: "security-order",
      question: "Dans quel ordre doit-on effectuer les vérifications dans une Server Action ?",
      options: [
        "Validation Zod → session → autorisation → mutation",
        "Mutation → session → validation Zod",
        "Session → autorisation → validation Zod → mutation",
        "L'ordre n'a pas d'importance tant que toutes les vérifications sont présentes",
      ],
      correctOptionIndex: 2,
      explanation:
        "Session en premier : court-circuiter dès que possible pour les utilisateurs non connectés. Autorisation ensuite : vérifier les droits avant de traiter les données. Validation Zod : s'assurer que les données sont bien formées. Mutation en dernier : seulement si tout est validé. Cet ordre minimise le travail inutile et suit le principe de fail-fast.",
    },
  ],
  checklist: [
    {
      id: "session-first",
      text: "Ma première instruction dans chaque Server Action qui touche des données est `const session = await auth()` suivie d'un retour immédiat si `null`.",
    },
    {
      id: "no-trust-client-id",
      text: "Je n'utilise jamais un `userId` ou autre identifiant venant des données du formulaire — uniquement `session.user.id`.",
    },
    {
      id: "ownership-check",
      text: "Avant toute modification ou suppression, je récupère la ressource et vérifie que `resource.userId === session.user.id`.",
    },
    {
      id: "csrf-awareness",
      text: "Je sais que Next.js gère le CSRF automatiquement pour les Server Actions, mais que la vérification de session reste obligatoire.",
    },
    {
      id: "canonical-order",
      text: "J'applique l'ordre canonique : session → autorisation → validation → mutation.",
    },
  ],
};
