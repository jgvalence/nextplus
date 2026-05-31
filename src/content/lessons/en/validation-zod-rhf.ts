import type { LessonContent } from "../types";

export const validationZodRhf: LessonContent = {
  slug: "validation-zod-rhf",
  mentalModel:
    "`zodResolver(schema)` connects a Zod schema to React Hook Form. RHF calls the resolver on submission (or on each keystroke in `onChange` mode), and Zod errors are automatically mapped to `formState.errors`. The schema serves as both the type source of truth (`z.infer`) and a runtime validator.",
  sections: [
    {
      title: "zodResolver — the bridge between Zod and RHF",
      body: [
        "`@hookform/resolvers/zod` exposes `zodResolver`, an adapter that translates Zod errors into RHF errors.",
        "Pass it to `useForm` via the `resolver` option. RHF handles calling it at the right time — no more inline rules in `register`.",
        "The main advantage: the Zod schema is declared **once** in `src/lib/validations/`, then reused client-side (RHF) and server-side (Server Action).",
      ],
      codeExample: {
        language: "tsx",
        code: `// src/lib/validations/contact.ts
import { z } from "zod"

export const contactSchema = z.object({
  name: z.string().min(2, "Name too short"),
  email: z.string().email("Invalid email"),
  message: z.string().min(10, "Message too short").max(500),
})

export type ContactData = z.infer<typeof contactSchema>

// src/components/contact-form.tsx
"use client"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { contactSchema, type ContactData } from "@/lib/validations/contact"

export function ContactForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<ContactData>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", message: "" },
  })
  // ...
}`,
      },
    },
    {
      title: "Displaying errors per field",
      body: [
        "When validation fails, `formState.errors` is populated with the error messages defined in the Zod schema.",
        "`errors.name?.message` returns the message for the first violated rule on the `name` field — it's a `string | undefined`.",
        "The usual convention: display a `<p>` with `text-destructive` under each field. shadcn/ui's `FormMessage` component automates this when using the `Form` component.",
      ],
      codeExample: {
        language: "tsx",
        code: `const { register, formState: { errors } } = useForm<ContactData>({
  resolver: zodResolver(contactSchema),
  defaultValues: { name: "", email: "", message: "" },
})

return (
  <form>
    <div>
      <label htmlFor="name">Name</label>
      <input id="name" {...register("name")} />
      {errors.name && (
        <p className="text-sm text-destructive">{errors.name.message}</p>
      )}
    </div>

    <div>
      <label htmlFor="email">Email</label>
      <input id="email" type="email" {...register("email")} />
      {errors.email && (
        <p className="text-sm text-destructive">{errors.email.message}</p>
      )}
    </div>

    <div>
      <label htmlFor="message">Message</label>
      <textarea id="message" {...register("message")} />
      {errors.message && (
        <p className="text-sm text-destructive">{errors.message.message}</p>
      )}
    </div>
  </form>
)`,
      },
    },
    {
      title: "Validation mode",
      body: [
        "By default (`mode: 'onSubmit'`), validation only triggers on submission. This is the least intrusive behavior.",
        "`mode: 'onBlur'` validates when the user leaves a field — a good balance between quick feedback and subtlety.",
        "`mode: 'onChange'` validates on every keystroke — immediate feedback but more re-renders. Reserve for cases where the UX demands it.",
        "`reValidateMode` controls when an already-invalid field is re-validated (default `'onChange'` — as soon as the user corrects it).",
      ],
      codeExample: {
        language: "tsx",
        code: `// Validation on submit (default) — recommended
const form = useForm<ContactData>({
  resolver: zodResolver(contactSchema),
  defaultValues: { name: "", email: "", message: "" },
})

// Validation on blur
const form = useForm<ContactData>({
  resolver: zodResolver(contactSchema),
  defaultValues: { name: "", email: "", message: "" },
  mode: "onBlur",
})

// Real-time validation
const form = useForm<ContactData>({
  resolver: zodResolver(contactSchema),
  defaultValues: { name: "", email: "", message: "" },
  mode: "onChange",
})`,
      },
    },
    {
      title: "Shared client/server schema",
      body: [
        "The same Zod schema can be imported in the form (for `zodResolver`) and in the Server Action (for `safeParse`). This is the recommended architecture: a single source of truth.",
        "If the schema changes (new rule, new field), both sides update automatically.",
        "Client validation (RHF + zodResolver) improves UX. Server validation (safeParse in the action) protects the application. Both are mandatory — never remove server validation just because RHF already validates.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/lib/validations/contact.ts — single source of truth
import { z } from "zod"

export const contactSchema = z.object({
  name: z.string().min(2, "Name too short"),
  email: z.string().email("Invalid email"),
  message: z.string().min(10, "Message too short"),
})

export type ContactData = z.infer<typeof contactSchema>

// src/actions/contact.ts — server-side validation
"use server"
import { contactSchema } from "@/lib/validations/contact"

export async function sendContact(data: unknown) {
  const result = contactSchema.safeParse(data)
  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors }
  }
  // result.data is a typed and safe ContactData
  await db.contact.create({ data: result.data })
  return { success: true }
}`,
      },
    },
  ],
  commonMistakes: [
    "Mixing inline `register` rules with `zodResolver` — inline rules are ignored when a resolver is present. Everything must be in the Zod schema.",
    "Forgetting `defaultValues` when using zodResolver — without default values, fields start as `undefined` and Zod may reject them as `required`.",
    "Removing server validation because RHF already validates — an attacker can bypass client-side JavaScript. Server validation is non-negotiable.",
    "Importing zodResolver from `@hookform/resolvers` instead of `@hookform/resolvers/zod` — the sub-path is required.",
  ],
  bestPractices: [
    "Declare schemas in `src/lib/validations/` with the `Schema` suffix and export the inferred type right next to it.",
    "Use `mode: 'onBlur'` rather than `'onSubmit'` for long forms — users get feedback without waiting for submission.",
    "Keep error messages in the Zod schema, not in components — they're reusable everywhere.",
    "With shadcn/ui, use the `Form`, `FormField`, `FormItem`, `FormMessage` components that integrate natively with RHF.",
  ],
  exercise: {
    prompt:
      "In `src/lib/validations/register.ts`, create a `registerSchema` with: `username` (string, 3–20 chars), `email` (string, email), `password` (string, min 8), `confirmPassword` (string). Add a `.refine()` that checks `password === confirmPassword`. Create a `RegisterForm` component using `useForm` with `zodResolver(registerSchema)` that displays errors under each field, including the `confirmPassword` error.",
    correction: [
      "Define the schema with `.refine(data => data.password === data.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] })`.",
      "Export `type RegisterData = z.infer<typeof registerSchema>`.",
      "In the component, pass `resolver: zodResolver(registerSchema)` and `defaultValues` for all 4 fields.",
      "For the `confirmPassword` field, display `{errors.confirmPassword && <p>{errors.confirmPassword.message}</p>}` — `.refine()` errors appear on the specified path.",
    ],
  },
  quiz: [
    {
      id: "zodresolver-location",
      question: "How do you connect zodResolver to React Hook Form?",
      options: [
        "By importing it and calling `zodResolver(schema)` directly in `handleSubmit`",
        "By passing it to the `resolver` option of `useForm`: `useForm({ resolver: zodResolver(schema) })`",
        "By applying it in each `register('field', { validate: zodResolver })`",
        "By wrapping the form in a `<ZodProvider>` component",
      ],
      correctOptionIndex: 1,
      explanation:
        "`resolver` is a `useForm` option that delegates all validation to an external adapter. `zodResolver(schema)` returns a function compatible with this contract — RHF calls it automatically on submission or according to the configured `mode`.",
    },
    {
      id: "zodresolver-rules",
      question:
        "What happens if you pass both `zodResolver` AND inline rules in `register`?",
      options: [
        "Both validations run and errors accumulate",
        "Inline rules take priority over the resolver",
        "Inline rules are ignored — the resolver takes full control",
        "It throws an error at compile time",
      ],
      correctOptionIndex: 2,
      explanation:
        "When a `resolver` is configured, RHF fully delegates validation to it. Inline rules in `register` (`required`, `minLength`, etc.) are silently ignored. All validation logic must be in the Zod schema.",
    },
    {
      id: "zodresolver-server",
      question:
        "Why must we validate with the Zod schema in the Server Action even if RHF already validates client-side?",
      options: [
        "To improve server-side performance",
        "Because an attacker can send a direct request to the Server Action bypassing JavaScript",
        "Because zodResolver only works with client components",
        "To generate different error messages per language",
      ],
      correctOptionIndex: 1,
      explanation:
        "Client-side validation is bypassable — an attacker just needs to send an HTTP request directly to the Server Action without going through the UI. Server validation (safeParse in the action) is the only real protection.",
    },
  ],
  checklist: [
    {
      id: "know-zodresolver",
      text: "I know how to install `zodResolver` and pass it to the `resolver` option of `useForm`.",
    },
    {
      id: "know-shared-schema",
      text: "I place my Zod schema in `src/lib/validations/` and import it in both the form AND the Server Action.",
    },
    {
      id: "know-error-display",
      text: "I read `errors.field?.message` and display it under each field with `text-destructive`.",
    },
    {
      id: "know-no-inline-rules",
      text: "I don't mix inline `register` rules with `zodResolver` — everything is in the schema.",
    },
    {
      id: "know-server-validation",
      text: "I keep Zod validation server-side in every Server Action, even when the client already validates.",
    },
  ],
};
