import type { LessonContent } from "../types";

export const rhfServerAction: LessonContent = {
  slug: "rhf-server-action",
  mentalModel:
    "RHF manages client-side validation and form UI state. The Server Action manages server-side validation and the mutation. The link: `handleSubmit` builds the typed object, `useActionState` exposes the action result (server errors, success). The two layers stay independent and each does its job.",
  sections: [
    {
      title: "The complete pattern",
      body: [
        "The goal: benefit from both RHF's local validation (immediate feedback, no network request) and the security of a Server Action (server-side validation, database mutation).",
        "The flow: user submits → `handleSubmit` validates client-side → if OK, calls the Server Action → the Server Action re-validates and persists → the result (success or server errors) comes back into the component.",
        "Two approaches exist for calling a Server Action from RHF: via `useActionState` (recommended, access to the action result) or via `startTransition` + `action()` directly.",
      ],
    },
    {
      title: "useActionState for server feedback",
      body: [
        "`useActionState(action, initialState)` is a React hook that wraps a Server Action. It returns `[state, dispatch, isPending]`.",
        "`state` contains the last return value from the Server Action — server validation errors, success message, etc.",
        "`isPending` is `true` while the action is executing — use it to disable the button, independently of `formState.isSubmitting`.",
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
      {/* fields... */}
      {state.success && <p className="text-green-600">Message sent!</p>}
      <button type="submit" disabled={isPending}>
        {isPending ? "Sending..." : "Send"}
      </button>
    </form>
  )
}`,
      },
    },
    {
      title: "The Server Action — validation + mutation",
      body: [
        "The Server Action receives data, re-validates with the Zod schema (`safeParse`), then executes the mutation if everything is valid.",
        "It returns a structured object: `{ errors }` on validation failure, `{ success: true }` on success. This return value becomes `state` in `useActionState`.",
        "Don't forget `revalidatePath` or `revalidateTag` if the mutation affects data displayed elsewhere in the app.",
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
  if (!session) return { errors: { _form: ["Not authenticated"] } }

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
      title: "Displaying server errors in the form",
      body: [
        "Server errors returned by the action arrive in `state.errors`. Display them under the relevant field or in a global error banner.",
        "For field-level server errors, display `state.errors?.field?.[0]` alongside RHF's local errors.",
        "For global errors (authentication, database), the convention is to use a `_form` key in the errors object.",
      ],
      codeExample: {
        language: "tsx",
        code: `// Global error (e.g., not authenticated)
{state.errors?._form && (
  <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
    {state.errors._form[0]}
  </div>
)}

// Field error — RHF errors take priority, fallback to server error
<input id="email" type="email" {...register("email")} />
{(errors.email || state.errors?.email) && (
  <p className="text-sm text-destructive">
    {errors.email?.message ?? state.errors?.email?.[0]}
  </p>
)}`,
      },
    },
    {
      title: "Reset on success",
      body: [
        "After a successful submission, reset the form (`reset()`) and optionally redirect or display a message.",
        "Detect success via `state.success` in a `useEffect` — since RHF and `useActionState` are two separate systems, the effect lets you synchronize them.",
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
    // router.push('/thank-you') if redirect needed
  }
}, [state.success, reset])`,
      },
    },
  ],
  commonMistakes: [
    "Omitting the first `_prev` parameter in the Server Action signature — `useActionState` always passes the previous state as the first argument.",
    "Not re-validating server-side because RHF already validates — both validations are required for security reasons.",
    "Using `isPending` from `useActionState` AND `isSubmitting` from RHF inconsistently — prefer `isPending` for the submit button, as it covers the full duration of the action.",
    "Calling the Server Action directly via `fetch` or `action()` without going through `handleSubmit` — RHF validation doesn't trigger.",
    "Forgetting `revalidatePath` in the Server Action after a mutation — pages displaying the data don't update.",
  ],
  bestPractices: [
    "Explicitly type the Server Action return value (`Promise<ActionResult>`) so TypeScript validates consistency with `useActionState`.",
    "Use a `_form` key in `errors` for global errors not tied to a specific field.",
    "Handle reset in a `useEffect` on `state.success` rather than in `onSubmit` — `onSubmit` runs before the action has responded.",
    "Disable the submit button with `disabled={isPending}` to prevent multiple submissions.",
  ],
  exercise: {
    prompt:
      "Create a Server Action `createNote(prev, data)` in `src/actions/notes.ts` that receives `{ title: string; content: string }`, re-validates with a Zod schema, checks the session, inserts into the database, and returns `{ success: true }` or `{ errors }`. Then create a `NoteForm` component using `useForm` + `zodResolver` + `useActionState(createNote, {})`. On successful submission (`state.success`), the form resets.",
    correction: [
      "In `src/lib/validations/note.ts`, define `noteSchema = z.object({ title: z.string().min(1), content: z.string().min(10) })`.",
      "In the Server Action, the signature is `async function createNote(_prev: ActionResult, data: NoteData): Promise<ActionResult>`.",
      "Call `auth()`, then `noteSchema.safeParse(data)`, then `prisma.note.create`.",
      "In the component, `const [state, dispatch, isPending] = useActionState(createNote, {})`.",
      "In `handleSubmit(data => dispatch(data))`, RHF validates first, then dispatch sends to the action.",
      "In `useEffect(() => { if (state.success) reset() }, [state.success, reset])` for the reset.",
    ],
  },
  quiz: [
    {
      id: "useactionstate-signature",
      question:
        "What is the correct signature of a Server Action used with `useActionState`?",
      options: [
        "`async function action(data: FormData): Promise<State>`",
        "`async function action(prevState: State, data: Data): Promise<State>`",
        "`async function action(data: Data): Promise<State>`",
        "`async function action(event: FormEvent): Promise<State>`",
      ],
      correctOptionIndex: 1,
      explanation:
        "`useActionState` always passes the previous state as the **first argument**, and data as the second. The `_prev` convention (with underscore) signals that this parameter isn't used in the function body.",
    },
    {
      id: "rhf-vs-action-validation",
      question:
        "Is RHF validation with zodResolver sufficient to secure a Server Action?",
      options: [
        "Yes, if the Zod schema is the same on both sides",
        "Yes, Next.js adds automatic CSRF protection on Server Actions",
        "No — client validation is bypassable, the Server Action must re-validate with safeParse",
        "No, but it's optional if the data comes from an authenticated form",
      ],
      correctOptionIndex: 2,
      explanation:
        "Client-side validation is bypassable: an attacker can send an HTTP request directly to the Server Action without going through the form. `safeParse` in the action is the only real barrier.",
    },
    {
      id: "ispending-vs-issubmitting",
      question:
        "To disable the submit button during submission, is it better to use `isPending` (useActionState) or `isSubmitting` (RHF)?",
      options: [
        "`isSubmitting` from RHF — it covers the full duration of handleSubmit",
        "`isPending` from useActionState — it covers the full duration of the server action",
        "Both are equivalent, it doesn't matter which one you pick",
        "You need to combine both with `isSubmitting || isPending`",
      ],
      correctOptionIndex: 1,
      explanation:
        "`isSubmitting` from RHF turns `true` when `handleSubmit` is called and returns to `false` when the `onSubmit` function returns — but `dispatch` is often synchronous (it queues the action). `isPending` from `useActionState` is `true` for the full duration of the server action, including the network. So `isPending` faithfully reflects the state of the operation.",
    },
    {
      id: "server-errors-display",
      question:
        "How do you display errors returned by the Server Action under the right form field?",
      options: [
        "By injecting them into RHF via `setError('field', { message })`",
        "By reading `state.errors?.field?.[0]` from the `useActionState` return value",
        "By retrieving them in a shared React context",
        "RHF automatically displays server errors without additional code",
      ],
      correctOptionIndex: 1,
      explanation:
        "`state` in `useActionState` contains the last Server Action return value. If the action returns `{ errors: { email: ['Email already in use'] } }`, display `state.errors?.email?.[0]` under the relevant field. An alternative is to use RHF's `setError` to inject server errors into RHF's error system.",
    },
  ],
  checklist: [
    {
      id: "know-useactionstate",
      text: "I know how to use `useActionState(action, {})` and read `state`, `dispatch`, `isPending`.",
    },
    {
      id: "know-action-signature",
      text: "I sign my Server Action with `(prevState, data)` when it's used with `useActionState`.",
    },
    {
      id: "know-server-revalidation",
      text: "My Server Action always re-validates with `safeParse`, even if RHF already validated client-side.",
    },
    {
      id: "know-server-errors",
      text: "I display server errors (`state.errors`) under the right fields, alongside RHF errors.",
    },
    {
      id: "know-reset-on-success",
      text: "I reset the form with `reset()` in a `useEffect` on `state.success`.",
    },
  ],
};
