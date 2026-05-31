import type { LessonContent } from "../types";

export const rhfServerAction: LessonContent = {
  slug: "rhf-server-action",
  mentalModel:
    "RHF gère la validation client et l'état UI du formulaire. La Server Action gère la validation serveur et la mutation. Le lien : `handleSubmit` construit l'objet typé, `useActionState` expose le résultat de l'action (erreurs serveur, succès). Les deux couches restent indépendantes et chacune fait son travail.",
  sections: [
    {
      title: "Le pattern complet",
      body: [
        "L'objectif : bénéficier à la fois de la validation locale RHF (feedback immédiat, sans requête réseau) et de la sécurité d'une Server Action (validation côté serveur, mutation en base).",
        "Le flux : l'utilisateur soumet → `handleSubmit` valide côté client → si OK, appelle la Server Action → la Server Action re-valide et persiste → le résultat (succès ou erreurs serveur) remonte dans le composant.",
        "Deux approches existent pour appeler une Server Action depuis RHF : via `useActionState` (recommandé, accès au résultat de l'action) ou via `startTransition` + `action()` directement.",
      ],
    },
    {
      title: "useActionState pour le feedback serveur",
      body: [
        "`useActionState(action, initialState)` est un hook React qui encapsule une Server Action. Il retourne `[state, dispatch, isPending]`.",
        "`state` contient le dernier retour de la Server Action — erreurs de validation serveur, message de succès, etc.",
        "`isPending` est `true` pendant l'exécution de l'action — on peut l'utiliser pour désactiver le bouton, indépendamment de `formState.isSubmitting`.",
      ],
      codeExample: {
        language: "tsx",
        code: `"use client"
import { useActionState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { contactSchema, type ContactData } from "@/lib/validations/contact"
import { sendContact } from "@/actions/contact"

type ActionState = {
  errors?: Record<string, string[]>
  success?: boolean
}

export function ContactForm() {
  const [state, dispatch, isPending] = useActionState<ActionState, ContactData>(
    sendContact,
    {}
  )

  const { register, handleSubmit, formState: { errors }, reset } = useForm<ContactData>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", message: "" },
  })

  async function onSubmit(data: ContactData) {
    dispatch(data)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {/* champs... */}
      {state.success && <p className="text-green-600">Message envoyé !</p>}
      <button type="submit" disabled={isPending}>
        {isPending ? "Envoi..." : "Envoyer"}
      </button>
    </form>
  )
}`,
      },
    },
    {
      title: "La Server Action — validation + mutation",
      body: [
        "La Server Action reçoit les données, re-valide avec le schéma Zod (`safeParse`), puis exécute la mutation si tout est valide.",
        "Elle retourne un objet structuré : `{ errors }` en cas d'échec de validation, `{ success: true }` en cas de succès. Ce retour devient `state` dans `useActionState`.",
        "Ne pas oublier `revalidatePath` ou `revalidateTag` si la mutation affecte des données affichées ailleurs dans l'app.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/actions/contact.ts
"use server"
import { contactSchema } from "@/lib/validations/contact"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

type ContactData = { name: string; email: string; message: string }
type ActionResult = { errors?: Record<string, string[]>; success?: boolean }

export async function sendContact(
  _prev: ActionResult,
  data: ContactData
): Promise<ActionResult> {
  const session = await auth()
  if (!session) return { errors: { _form: ["Non authentifié"] } }

  const result = contactSchema.safeParse(data)
  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors }
  }

  await prisma.contact.create({ data: result.data })
  return { success: true }
}`,
      },
    },
    {
      title: "Afficher les erreurs serveur dans le formulaire",
      body: [
        "Les erreurs serveur retournées par l'action arrivent dans `state.errors`. On peut les afficher sous le champ concerné ou dans un bandeau d'erreur global.",
        "Pour les erreurs de champ serveur, on affiche `state.errors?.field?.[0]` en complément des erreurs RHF locales.",
        "Pour les erreurs globales (authentification, base de données), la convention est d'utiliser une clé `_form` dans l'objet d'erreurs.",
      ],
      codeExample: {
        language: "tsx",
        code: `// Erreur globale (ex: non authentifié)
{state.errors?._form && (
  <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
    {state.errors._form[0]}
  </div>
)}

// Erreur de champ — priorité aux erreurs RHF, fallback sur erreur serveur
<input id="email" type="email" {...register("email")} />
{(errors.email || state.errors?.email) && (
  <p className="text-sm text-destructive">
    {errors.email?.message ?? state.errors?.email?.[0]}
  </p>
)}`,
      },
    },
    {
      title: "Reset après succès",
      body: [
        "Après une soumission réussie, il faut réinitialiser le formulaire (`reset()`) et éventuellement rediriger ou afficher un message.",
        "On peut détecter le succès via `state.success` dans un `useEffect` — RHF et `useActionState` étant deux systèmes distincts, l'effet permet de les synchroniser.",
      ],
      codeExample: {
        language: "tsx",
        code: `const [state, dispatch, isPending] = useActionState(sendContact, {})
const { register, handleSubmit, formState: { errors }, reset } = useForm<ContactData>({
  resolver: zodResolver(contactSchema),
  defaultValues: { name: "", email: "", message: "" },
})

useEffect(() => {
  if (state.success) {
    reset()
    // router.push('/merci') si redirection souhaitée
  }
}, [state.success, reset])`,
      },
    },
  ],
  commonMistakes: [
    "Omettre le premier paramètre `_prev` dans la signature de la Server Action — `useActionState` passe toujours l'état précédent comme premier argument.",
    "Ne pas re-valider côté serveur parce que RHF valide déjà — les deux validations sont obligatoires pour des raisons de sécurité.",
    "Utiliser `isPending` de `useActionState` ET `isSubmitting` de RHF de façon incohérente — préférer `isPending` pour le bouton submit, car il couvre toute la durée de l'action.",
    "Appeler directement la Server Action via `fetch` ou `action()` sans passer par `handleSubmit` — la validation RHF ne se déclenche pas.",
    "Oublier `revalidatePath` dans la Server Action après une mutation — les pages affichant les données ne se mettent pas à jour.",
  ],
  bestPractices: [
    "Typer explicitement le retour de la Server Action (`Promise<ActionResult>`) pour que TypeScript valide la cohérence avec `useActionState`.",
    "Utiliser une clé `_form` dans `errors` pour les erreurs globales qui ne sont pas liées à un champ spécifique.",
    "Gérer le reset dans un `useEffect` sur `state.success` plutôt que dans `onSubmit` — `onSubmit` s'exécute avant que l'action ait répondu.",
    "Désactiver le bouton submit avec `disabled={isPending}` pour éviter les soumissions multiples.",
  ],
  exercise: {
    prompt:
      "Crée une Server Action `createNote(prev, data)` dans `src/actions/notes.ts` qui reçoit `{ title: string; content: string }`, re-valide avec un schéma Zod, vérifie la session, insère en base et retourne `{ success: true }` ou `{ errors }`. Crée ensuite un composant `NoteForm` qui utilise `useForm` + `zodResolver` + `useActionState(createNote, {})`. À la soumission réussie (`state.success`), le formulaire se réinitialise.",
    correction: [
      "Dans `src/lib/validations/note.ts`, définir `noteSchema = z.object({ title: z.string().min(1), content: z.string().min(10) })`.",
      "Dans la Server Action, la signature est `async function createNote(_prev: ActionResult, data: NoteData): Promise<ActionResult>`.",
      "Appeler `auth()`, puis `noteSchema.safeParse(data)`, puis `prisma.note.create`.",
      "Dans le composant, `const [state, dispatch, isPending] = useActionState(createNote, {})`.",
      "Dans `handleSubmit(data => dispatch(data))`, RHF valide d'abord, puis dispatch envoie à l'action.",
      "Dans `useEffect(() => { if (state.success) reset() }, [state.success, reset])` pour le reset.",
    ],
  },
  quiz: [
    {
      id: "useactionstate-signature",
      question:
        "Quelle est la signature correcte d'une Server Action utilisée avec `useActionState` ?",
      options: [
        "`async function action(data: FormData): Promise<State>`",
        "`async function action(prevState: State, data: Data): Promise<State>`",
        "`async function action(data: Data): Promise<State>`",
        "`async function action(event: FormEvent): Promise<State>`",
      ],
      correctOptionIndex: 1,
      explanation:
        "`useActionState` passe toujours l'état précédent comme **premier argument**, et les données comme second. La convention `_prev` (avec underscore) signale que ce paramètre n'est pas utilisé dans le corps de la fonction.",
    },
    {
      id: "rhf-vs-action-validation",
      question:
        "La validation RHF avec zodResolver est-elle suffisante pour sécuriser une Server Action ?",
      options: [
        "Oui, si le schéma Zod est le même des deux côtés",
        "Oui, Next.js ajoute une protection CSRF automatique sur les Server Actions",
        "Non — la validation client est contournable, la Server Action doit re-valider avec safeParse",
        "Non, mais c'est optionnel si les données viennent d'un formulaire authentifié",
      ],
      correctOptionIndex: 2,
      explanation:
        "La validation côté client est contournable : un attaquant peut envoyer une requête HTTP directe à la Server Action sans passer par le formulaire. `safeParse` dans l'action est la seule barrière réelle.",
    },
    {
      id: "ispending-vs-issubmitting",
      question:
        "Pour désactiver le bouton submit pendant l'envoi, vaut-il mieux utiliser `isPending` (useActionState) ou `isSubmitting` (RHF) ?",
      options: [
        "`isSubmitting` de RHF — il couvre toute la durée du handleSubmit",
        "`isPending` de useActionState — il couvre toute la durée de l'action serveur",
        "Les deux sont équivalents, peu importe lequel on choisit",
        "Il faut combiner les deux avec `isSubmitting || isPending`",
      ],
      correctOptionIndex: 1,
      explanation:
        "`isSubmitting` de RHF passe à `true` dès que `handleSubmit` est appelé et revient à `false` quand la fonction `onSubmit` retourne — mais `dispatch` est souvent synchrone (il enfile l'action). `isPending` de `useActionState` est `true` pendant toute la durée de l'action serveur, y compris le réseau. C'est donc `isPending` qui reflète fidèlement l'état de l'opération.",
    },
    {
      id: "server-errors-display",
      question:
        "Comment afficher les erreurs renvoyées par la Server Action sous le bon champ du formulaire ?",
      options: [
        "En les injectant dans RHF via `setError('field', { message })`",
        "En lisant `state.errors?.field?.[0]` depuis le retour de `useActionState`",
        "En les récupérant dans un contexte React partagé",
        "RHF affiche automatiquement les erreurs serveur sans code supplémentaire",
      ],
      correctOptionIndex: 1,
      explanation:
        "`state` dans `useActionState` contient le dernier retour de la Server Action. Si l'action retourne `{ errors: { email: ['Email déjà utilisé'] } }`, on affiche `state.errors?.email?.[0]` sous le champ concerné. Une alternative est d'utiliser `setError` de RHF pour injecter les erreurs serveur dans le système d'erreurs de RHF.",
    },
  ],
  checklist: [
    {
      id: "know-useactionstate",
      text: "Je sais utiliser `useActionState(action, {})` et lire `state`, `dispatch`, `isPending`.",
    },
    {
      id: "know-action-signature",
      text: "Je signe ma Server Action avec `(prevState, data)` quand elle est utilisée avec `useActionState`.",
    },
    {
      id: "know-server-revalidation",
      text: "Ma Server Action re-valide toujours avec `safeParse`, même si RHF a déjà validé côté client.",
    },
    {
      id: "know-server-errors",
      text: "J'affiche les erreurs serveur (`state.errors`) sous les bons champs, en complément des erreurs RHF.",
    },
    {
      id: "know-reset-on-success",
      text: "Je réinitialise le formulaire avec `reset()` dans un `useEffect` sur `state.success`.",
    },
  ],
};
