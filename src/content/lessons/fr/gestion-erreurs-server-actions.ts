import type { LessonContent } from "../types";

export const gestionErreursServerActions: LessonContent = {
  slug: "gestion-erreurs-server-actions",
  mentalModel:
    "Une Server Action retourne toujours un objet structuré : `{ success, data, errors }`. Elle ne `throw` jamais vers le client. `useActionState(action, initialState)` expose ce retour dans `state` et `isPending` pour l'état de chargement. Les erreurs de validation (Zod) et les erreurs métier (email déjà pris) se distinguent par leur clé : `errors.field` pour les champs, `errors._form` pour le global.",
  sections: [
    {
      title: "Pourquoi ne pas throw depuis une Server Action",
      body: [
        "Quand une Server Action `throw` une erreur non attrapée, Next.js affiche la boundary `error.tsx` la plus proche — une page d'erreur blanche, pas un message dans le formulaire.",
        "Pour des erreurs de validation ou métier (formulaire invalide, email déjà utilisé), on veut retourner le message à l'utilisateur **dans** le formulaire — pas rediriger vers une page d'erreur.",
        "La règle : `throw` uniquement pour les erreurs véritablement inattendues et irrécupérables (panne base de données, variable d'environnement manquante). Pour tout le reste, retourner un objet d'erreur.",
      ],
    },
    {
      title: "La forme du retour d'une Server Action",
      body: [
        "Convention recommandée : une Server Action retourne `{ success: true, data? }` en cas de succès ou `{ success: false, errors }` en cas d'échec.",
        "`errors` est un objet dont les clés sont les noms de champs (`email`, `password`) ou `_form` pour les erreurs globales (accès refusé, quota dépassé).",
        "Typer explicitement le retour avec `Promise<ActionResult>` — TypeScript s'assure que tous les chemins retournent le bon type.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/actions/register.ts
"use server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { registerSchema } from "@/lib/validations/register"

type ActionResult =
  | { success: true }
  | { success: false; errors: Record<string, string[]> }

export async function registerUser(
  _prev: ActionResult,
  data: unknown
): Promise<ActionResult> {
  // 1. Validation Zod
  const result = registerSchema.safeParse(data)
  if (!result.success) {
    return { success: false, errors: result.error.flatten().fieldErrors }
  }

  // 2. Règle métier : email unique
  const existing = await prisma.user.findUnique({
    where: { email: result.data.email },
  })
  if (existing) {
    return {
      success: false,
      errors: { email: ["Cet email est déjà utilisé"] },
    }
  }

  // 3. Mutation
  await prisma.user.create({ data: result.data })
  return { success: true }
}`,
      },
    },
    {
      title: "useActionState — exposer le résultat dans l'UI",
      body: [
        "`useActionState(action, initialState)` est un hook React qui encapsule une Server Action. Il retourne `[state, dispatch, isPending]`.",
        "`state` est le dernier retour de l'action — initialement `initialState`, puis mis à jour après chaque appel.",
        "`isPending` est `true` pendant l'exécution de l'action — utile pour désactiver le bouton et afficher un spinner.",
        "La signature de l'action doit accepter l'état précédent en premier paramètre (`_prev`), car `useActionState` le passe systématiquement.",
      ],
      codeExample: {
        language: "tsx",
        code: `"use client"
import { useActionState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { registerUser } from "@/actions/register"
import { registerSchema, type RegisterData } from "@/lib/validations/register"

type ActionResult =
  | { success: true }
  | { success: false; errors: Record<string, string[]> }

const INITIAL: ActionResult = { success: false, errors: {} }

export function RegisterForm() {
  const [state, dispatch, isPending] = useActionState(registerUser, INITIAL)

  const { register, handleSubmit, formState: { errors }, reset } = useForm<RegisterData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: "", password: "", name: "" },
  })

  useEffect(() => {
    if (state.success) reset()
  }, [state.success, reset])

  return (
    <form onSubmit={handleSubmit(data => dispatch(data))}>
      {/* Erreur globale */}
      {"errors" in state && state.errors._form && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {state.errors._form[0]}
        </div>
      )}

      {/* Champ email */}
      <div>
        <input {...register("email")} type="email" />
        {(errors.email || ("errors" in state && state.errors.email)) && (
          <p className="text-sm text-destructive">
            {errors.email?.message ?? state.errors?.email?.[0]}
          </p>
        )}
      </div>

      <button type="submit" disabled={isPending}>
        {isPending ? "Inscription..." : "S'inscrire"}
      </button>

      {state.success && (
        <p className="text-sm text-green-600">Compte créé avec succès !</p>
      )}
    </form>
  )
}`,
      },
    },
    {
      title: "Distinguer erreurs de validation et erreurs métier",
      body: [
        "Les erreurs de validation Zod (`result.error.flatten().fieldErrors`) portent sur la forme des données : champ manquant, format invalide. Elles arrivent avant même de toucher la base.",
        "Les erreurs métier portent sur les règles de l'application : email déjà pris, quota dépassé, action non autorisée. Elles arrivent après la validation.",
        "Les deux types utilisent le même format de retour `{ errors }` — ce qui simplifie l'affichage côté client. La différence est dans le message, pas dans la structure.",
      ],
      codeExample: {
        language: "ts",
        code: `export async function createPost(
  _prev: ActionResult,
  data: unknown
): Promise<ActionResult> {
  const session = await auth()
  if (!session) {
    // Erreur d'accès — clé _form
    return { success: false, errors: { _form: ["Connexion requise"] } }
  }

  const result = postSchema.safeParse(data)
  if (!result.success) {
    // Erreurs Zod — clés = noms de champs
    return { success: false, errors: result.error.flatten().fieldErrors }
  }

  const postsCount = await prisma.post.count({ where: { userId: session.user.id } })
  if (postsCount >= 10) {
    // Règle métier — clé _form
    return { success: false, errors: { _form: ["Limite de 10 articles atteinte"] } }
  }

  await prisma.post.create({ data: { ...result.data, userId: session.user.id } })
  return { success: true }
}`,
      },
    },
    {
      title: "Redirection après succès",
      body: [
        "Pour rediriger après une action réussie, utiliser `redirect()` de Next.js dans la Server Action — elle lève une erreur spéciale que Next.js intercepte.",
        "Attention : `redirect()` ne doit pas être dans un bloc `try/catch` — l'erreur qu'il lève serait attrapée. L'appeler après la mutation, hors de tout bloc `catch`.",
        "Alternative côté client : détecter `state.success` dans un `useEffect` et appeler `router.push()`.",
      ],
      codeExample: {
        language: "ts",
        code: `import { redirect } from "next/navigation"

export async function createPost(
  _prev: ActionResult,
  data: unknown
): Promise<ActionResult> {
  const result = postSchema.safeParse(data)
  if (!result.success) {
    return { success: false, errors: result.error.flatten().fieldErrors }
  }

  const post = await prisma.post.create({ data: result.data })

  // redirect() lève une erreur interne — ne pas mettre dans try/catch
  redirect(\`/posts/\${post.id}\`)
  // TypeScript requiert un retour explicite même si redirect() ne retourne jamais
}`,
      },
    },
  ],
  commonMistakes: [
    "Retourner une chaîne ou un booléen depuis une Server Action au lieu d'un objet structuré — impossible d'afficher les erreurs par champ.",
    "Mettre `redirect()` dans un `try/catch` — l'erreur interne de Next.js est interceptée et la redirection n'a pas lieu.",
    "Oublier le paramètre `_prev` dans la signature de l'action utilisée avec `useActionState` — le hook passe toujours l'état précédent en premier.",
    "Afficher `JSON.stringify(state.errors)` dans l'UI — toujours lire la clé de champ spécifique (`state.errors.email?.[0]`).",
    "Utiliser `throw new Error()` pour retourner des erreurs de validation — cela déclenche la boundary d'erreur Next.js au lieu d'afficher le message dans le formulaire.",
  ],
  bestPractices: [
    "Toujours typer le retour de la Server Action avec `Promise<ActionResult>` — TypeScript vérifie l'exhaustivité des cas.",
    "Utiliser `_form` comme clé pour les erreurs non liées à un champ spécifique.",
    "Garder l'état initial (`INITIAL`) dans une constante hors du composant pour éviter de le recréer à chaque rendu.",
    "Séparer clairement les erreurs de validation (Zod) des erreurs métier dans le code — même si elles partagent le même format de retour.",
  ],
  exercise: {
    prompt:
      "Crée une Server Action `updateUsername(_prev, data)` dans `src/actions/profile.ts`. Elle valide que `username` est une chaîne de 3 à 20 caractères (Zod), vérifie la session (retourne `_form: ['Non authentifié']` si absente), vérifie que le nom n'est pas déjà pris en base (retourne `username: ['Nom déjà utilisé']`), puis met à jour l'utilisateur. Retourne `{ success: true }` ou `{ success: false, errors }`. Crée ensuite un composant `UsernameForm` qui utilise `useActionState` et affiche les erreurs sous le champ.",
    correction: [
      "Définir `type ActionResult = { success: true } | { success: false; errors: Record<string, string[]> }`.",
      "Signer l'action `async function updateUsername(_prev: ActionResult, data: unknown): Promise<ActionResult>`.",
      "Appeler `auth()`, puis `usernameSchema.safeParse(data)`, puis vérifier l'unicité en base.",
      "Dans le composant, `const [state, dispatch, isPending] = useActionState(updateUsername, { success: false, errors: {} })`.",
      "Afficher `state.errors?.username?.[0]` sous le champ et `state.errors?._form?.[0]` en bandeau global.",
    ],
  },
  quiz: [
    {
      id: "throw-vs-return",
      question: "Quand doit-on `throw` depuis une Server Action plutôt que retourner `{ errors }` ?",
      options: [
        "Pour toutes les erreurs — `throw` est plus simple",
        "Uniquement pour les erreurs de validation Zod",
        "Pour les erreurs irrécupérables (panne DB, config manquante) — jamais pour les erreurs de validation ou métier",
        "Quand le composant n'utilise pas `useActionState`",
      ],
      correctOptionIndex: 2,
      explanation:
        "`throw` déclenche la boundary `error.tsx` la plus proche — une page d'erreur, pas un message dans le formulaire. Pour les erreurs que l'utilisateur peut corriger (champ invalide, email déjà pris), retourner un objet `{ errors }` qui remonte dans `state` via `useActionState`.",
    },
    {
      id: "useactionstate-signature",
      question: "Pourquoi la Server Action utilisée avec `useActionState` doit-elle avoir `_prev` comme premier paramètre ?",
      options: [
        "C'est une convention de style — `_prev` peut s'appeler autrement",
        "`useActionState` passe toujours l'état précédent comme premier argument à l'action",
        "Next.js injecte automatiquement les données de session dans `_prev`",
        "Cela permet à React de mémoïser l'action entre les rendus",
      ],
      correctOptionIndex: 1,
      explanation:
        "`useActionState` appelle l'action avec `(previousState, ...args)`. Si on omet `_prev`, les données du formulaire arrivent dans le mauvais paramètre. L'underscore (`_prev`) signale par convention que ce paramètre est reçu mais non utilisé dans le corps de la fonction.",
    },
    {
      id: "redirect-in-action",
      question: "Pourquoi ne faut-il pas mettre `redirect()` dans un bloc `try/catch` ?",
      options: [
        "`redirect()` n'est pas disponible dans les Server Actions",
        "`redirect()` lève une erreur interne que Next.js intercepte — un `catch` l'attraperait avant Next.js",
        "Cela causerait une boucle infinie de redirections",
        "`redirect()` est synchrone et ne peut pas être dans du code asynchrone",
      ],
      correctOptionIndex: 1,
      explanation:
        "`redirect()` fonctionne en levant une erreur spéciale (`NEXT_REDIRECT`) que Next.js intercepte pour déclencher la redirection. Si elle est dans un `try/catch`, le `catch` l'attrape avant Next.js et la redirection n'a jamais lieu. Toujours appeler `redirect()` après la mutation, en dehors de tout bloc `catch`.",
    },
  ],
  checklist: [
    {
      id: "return-not-throw",
      text: "Mes Server Actions retournent `{ success: false, errors }` pour les erreurs de validation et métier — elles ne `throw` jamais vers le client.",
    },
    {
      id: "typed-return",
      text: "Je type explicitement le retour de mes Server Actions avec `Promise<ActionResult>`.",
    },
    {
      id: "form-key",
      text: "J'utilise la clé `_form` pour les erreurs globales non liées à un champ spécifique.",
    },
    {
      id: "useactionstate-usage",
      text: "J'utilise `useActionState` pour exposer `state`, `dispatch` et `isPending` dans mes composants de formulaire.",
    },
    {
      id: "redirect-outside-catch",
      text: "Je place `redirect()` après la mutation, hors de tout bloc `try/catch`.",
    },
  ],
};
