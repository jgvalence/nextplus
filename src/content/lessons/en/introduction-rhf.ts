import type { LessonContent } from "../types";

export const introductionRhf: LessonContent = {
  slug: "introduction-rhf",
  mentalModel:
    "React Hook Form controls forms via **refs**, not state — fields cause zero re-renders while typing. `useForm()` returns `register`, `handleSubmit`, and `formState`. `register('name')` connects a native field. `handleSubmit(fn)` validates then calls `fn` with typed values.",
  sections: [
    {
      title: "Why React Hook Form",
      body: [
        "With `useState`, every keystroke in a field triggers a full component re-render. On a complex form, this becomes a visible performance problem.",
        "React Hook Form takes a different approach: fields are controlled via native DOM refs. RHF reads values directly from the DOM on submission — zero re-renders while typing.",
        "As a bonus: a centralized API for validation, errors, default values, and loading states — no need to manage individual `useState` calls manually.",
      ],
    },
    {
      title: "useForm and register",
      body: [
        "`useForm<T>()` initializes the form. The generic `T` types the values — usually inferred from a Zod schema via `z.infer<typeof schema>`.",
        "`register('fieldName')` returns props (`name`, `ref`, `onChange`, `onBlur`) to pass to an `<input>` element. This is the link between the DOM and RHF.",
        "`defaultValues` in `useForm` pre-fills fields and defines the expected types. Always provide them to avoid the `undefined → value` transition that triggers a React warning.",
      ],
      codeExample: {
        language: "tsx",
        code: `"use client"
import { useForm } from "react-hook-form"

type LoginData = {
  email: string
  password: string
}

export function LoginForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<LoginData>({
    defaultValues: { email: "", password: "" },
  })

  function onSubmit(data: LoginData) {
    console.log(data) // { email: "...", password: "..." }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register("email")} type="email" placeholder="Email" />
      <input {...register("password")} type="password" placeholder="Password" />
      <button type="submit">Sign in</button>
    </form>
  )
}`,
      },
    },
    {
      title: "handleSubmit",
      body: [
        "`handleSubmit(fn)` is a wrapper: it intercepts the `submit` event, runs validation, and only calls `fn` if the form is valid.",
        "`fn` receives values typed according to the `useForm<T>` generic — no casting needed.",
        "For async cases (API call, Server Action), `fn` can be an `async` function. RHF automatically manages the `isSubmitting` state.",
      ],
      codeExample: {
        language: "tsx",
        code: `const { handleSubmit, formState: { isSubmitting } } = useForm<LoginData>()

async function onSubmit(data: LoginData) {
  await fetch("/api/login", {
    method: "POST",
    body: JSON.stringify(data),
  })
}

// In JSX
<form onSubmit={handleSubmit(onSubmit)}>
  <button type="submit" disabled={isSubmitting}>
    {isSubmitting ? "Signing in..." : "Sign in"}
  </button>
</form>`,
      },
    },
    {
      title: "formState and errors",
      body: [
        "`formState` exposes the form state: `errors`, `isSubmitting`, `isValid`, `isDirty`, `dirtyFields`, `touchedFields`.",
        "`errors` is an object whose keys match field names. `errors.email?.message` gives the error message for the `email` field.",
        "RHF uses Proxies to subscribe the component only to the `formState` values actually read — re-renders stay minimal.",
      ],
      codeExample: {
        language: "tsx",
        code: `const { register, formState: { errors } } = useForm<LoginData>({
  defaultValues: { email: "", password: "" },
})

// Built-in validation (without Zod)
<input
  {...register("email", {
    required: "Email required",
    pattern: { value: /\S+@\S+\.\S+/, message: "Invalid email" },
  })}
/>
{errors.email && (
  <p className="text-sm text-destructive">{errors.email.message}</p>
)}`,
      },
    },
    {
      title: "watch, setValue and reset",
      body: [
        "`watch('field')` subscribes to a field's value and triggers a re-render when it changes — use sparingly (conditional logic, fields depending on other fields).",
        "`setValue('field', value)` updates a field programmatically, useful for pre-filling from an API or clearing a field after an action.",
        "`reset(values?)` resets the form to its `defaultValues` or to passed values — typical after a successful submission.",
      ],
      codeExample: {
        language: "tsx",
        code: `const { watch, setValue, reset } = useForm<LoginData>()

// Subscribe to a field
const email = watch("email")

// Pre-fill from an API
useEffect(() => {
  if (userData) setValue("email", userData.email)
}, [userData, setValue])

// Reset after success
async function onSubmit(data: LoginData) {
  await saveData(data)
  reset() // reverts to defaultValues
}`,
      },
    },
  ],
  commonMistakes: [
    "Not passing `defaultValues`: when a field moves from `undefined` to a value, React shows an \"uncontrolled to controlled\" warning.",
    "Forgetting the spread `{...register('field')}` and only passing `ref={register('field').ref}` — `onChange` and `onBlur` are then not connected.",
    "Using `watch()` without an argument to observe the whole form — this re-renders on every keystroke in any field.",
    "Calling `register` after initial render in a `useEffect` — refs must be attached to the DOM from the first render.",
  ],
  bestPractices: [
    "Always provide `defaultValues` to implicitly type the form and avoid undefined states.",
    "Prefer validation via `zodResolver` rather than inline rules in `register` — the schema is reusable server-side.",
    "Use `formState.isSubmitting` to disable the submit button during submission.",
    "Call `reset()` after a successful submission to clear the form and reset `isDirty`.",
    "Extract the form component into its own file with `\"use client\"` — this lets the rest of the page stay a Server Component.",
  ],
  whenToUse: [
    "For any form with multiple fields and validation logic.",
    "When typing performance matters (long forms, frequently updated fields).",
    "In combination with Zod to share the validation schema between client and server.",
  ],
  whenToAvoid: [
    "For a simple single-field form without validation — `useState` is enough.",
    "For fully controlled forms whose values must be synchronized with a Zustand store in real time.",
  ],
  exercise: {
    prompt:
      "Create a `ContactForm` component in `src/components/contact-form.tsx`. It has three fields: `name` (required, min 2 chars), `email` (required, email format), `message` (required, min 10 chars). Use `useForm` with `defaultValues`, inline validation rules in `register`, and display the error message under each field. The submit button is disabled during `isSubmitting`. Log values to the console on submission.",
    correction: [
      "Add `\"use client\"` at the top of the file.",
      "Import `useForm` from `react-hook-form`.",
      "Type the data: `type ContactData = { name: string; email: string; message: string }`.",
      "Call `useForm<ContactData>({ defaultValues: { name: '', email: '', message: '' } })`.",
      "For each field, use `{...register('field', { required: '...', minLength: { value: N, message: '...' } })}`.",
      "Display `{errors.field && <p>{errors.field.message}</p>}` under each input.",
      "Wrap the form with `onSubmit={handleSubmit(onSubmit)}` and disable the button with `disabled={isSubmitting}`.",
    ],
  },
  quiz: [
    {
      id: "rhf-rendering",
      question:
        "Why does React Hook Form cause fewer re-renders than a form controlled with useState?",
      options: [
        "It uses an optimized React context with `useMemo`",
        "It controls fields via native DOM refs — no state updated on every keystroke",
        "It beats React state by using `useReducer`",
        "It delays updates using `startTransition`",
      ],
      correctOptionIndex: 1,
      explanation:
        "RHF attaches refs to native DOM elements and reads values directly from the DOM on submission. No React state is updated while typing, so no re-renders. This is the opposite of a controlled input where each keystroke updates state.",
    },
    {
      id: "rhf-register",
      question: "What does the spread `{...register('email')}` do on an `<input>`?",
      options: [
        "It only passes the `name` prop to identify the field",
        "It passes `name`, `ref`, `onChange`, and `onBlur` to connect the field to RHF",
        "It applies native HTML5 validation via `required` and `pattern` attributes",
        "It creates local state for the field",
      ],
      correctOptionIndex: 1,
      explanation:
        "`register('email')` returns an object `{ name, ref, onChange, onBlur }`. The spread attaches the ref (to read the value) and the handlers (to trigger validation at the right time). Without the full spread, the field is not properly connected.",
    },
    {
      id: "rhf-handlesubmit",
      question:
        "What happens if the form is invalid when the user clicks Submit?",
      options: [
        "`handleSubmit` calls `onSubmit` with partial values",
        "`handleSubmit` blocks the call to `onSubmit`, populates `formState.errors`, and triggers a re-render",
        "An exception is thrown that the developer must catch",
        "`handleSubmit` submits anyway — it's up to `onSubmit` to check errors",
      ],
      correctOptionIndex: 1,
      explanation:
        "`handleSubmit` runs validation before calling `onSubmit`. If validation fails, `onSubmit` is never called, `formState.errors` is populated with the errors, and the component re-renders to display them.",
    },
    {
      id: "rhf-defaultvalues",
      question: "Why is it important to pass `defaultValues` to `useForm`?",
      options: [
        "It's required — RHF throws an error without defaultValues",
        "It avoids the React \"uncontrolled to controlled\" warning and initializes field types",
        "It enables automatic validation on load",
        "It replaces the need to use zodResolver",
      ],
      correctOptionIndex: 1,
      explanation:
        "Without `defaultValues`, fields start as `undefined`. When the user types, they switch to a string — React warns about the \"uncontrolled to controlled\" transition. Additionally, `defaultValues` lets TypeScript correctly infer types if you don't have an explicit generic.",
    },
  ],
  checklist: [
    {
      id: "understand-no-rerender",
      text: "I understand that RHF avoids re-renders while typing by using refs, not state.",
    },
    {
      id: "know-register",
      text: "I know how to use `{...register('field')}` to connect a field and `errors.field?.message` to display the error.",
    },
    {
      id: "know-handlesubmit",
      text: "I know that `handleSubmit(fn)` validates before calling `fn`, and that `fn` receives typed values.",
    },
    {
      id: "know-defaultvalues",
      text: "I always provide `defaultValues` to avoid React warnings and implicitly type the form.",
    },
    {
      id: "know-formstate",
      text: "I know how to read `formState.isSubmitting` to disable the submit button during submission.",
    },
  ],
};
