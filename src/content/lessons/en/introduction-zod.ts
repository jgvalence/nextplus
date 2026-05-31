import type { LessonContent } from "../types";

export const introductionZod: LessonContent = {
  slug: "introduction-zod",
  mentalModel:
    "A Zod schema is both a description of a data shape AND the code that validates it. `z.parse()` throws a `ZodError` if the data is invalid; `z.safeParse()` returns `{ success, data, error }` without ever throwing. Type inference with `z.infer<typeof schema>` avoids declaring the same type twice.",
  sections: [
    {
      title: "Why Zod",
      body: [
        "TypeScript guarantees type consistency at compile time — but not at runtime. Data coming from a form, an API, or a URL starts as `unknown` or `string`: TypeScript cannot validate it without help.",
        "Zod bridges that gap: define a schema once, it validates data at runtime, and TypeScript automatically infers the type of the validated data.",
        "The result: fewer `as` casts, no manual type assertions, and structured, actionable validation errors.",
      ],
    },
    {
      title: "Basic types",
      body: [
        "Zod exposes a `z` object with constructors for each primitive type. These constructors return schemas that can be chained with modifiers.",
        "`z.string()` validates a string. Modifiers: `.min()`, `.max()`, `.email()`, `.url()`, `.regex()`, `.trim()`, `.toLowerCase()`.",
        "`z.number()` validates a number. Modifiers: `.int()`, `.min()`, `.max()`, `.positive()`, `.nonnegative()`.",
        "`z.boolean()`, `z.date()`, `z.undefined()`, `z.null()`, `z.literal('value')` cover common cases.",
        "`z.enum(['a', 'b', 'c'])` validates a value from a fixed set.",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

const emailSchema = z.string().email()
const ageSchema = z.number().int().min(0).max(120)
const roleSchema = z.enum(["admin", "user", "guest"])

// Each schema can validate directly
emailSchema.parse("alice@example.com") // OK
emailSchema.parse("not-an-email")      // ZodError`,
      },
    },
    {
      title: "parse vs safeParse",
      body: [
        "`parse(data)` returns the validated data if the schema is satisfied, or **throws a `ZodError`** otherwise. Use it when failure is truly exceptional.",
        "`safeParse(data)` never throws. It returns `{ success: true, data }` on success, or `{ success: false, error }` on failure. This is the recommended choice in Server Actions.",
        "`error.flatten()` transforms the Zod error into a `{ fieldErrors, formErrors }` object directly usable in a form.",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

const schema = z.object({
  email: z.string().email(),
  age: z.number().int().min(18),
})

// safeParse — typical usage in a Server Action
const result = schema.safeParse(formData)

if (!result.success) {
  const errors = result.error.flatten().fieldErrors
  // errors.email : string[] | undefined
  // errors.age   : string[] | undefined
  return { errors }
}

// result.data is typed { email: string; age: number }
const { email, age } = result.data`,
      },
    },
    {
      title: "Objects and nested schemas",
      body: [
        "`z.object({})` validates an object by describing each field. Fields are required by default — `.optional()` makes them optional, `.nullable()` allows `null`.",
        "Schemas nest freely: a field can itself be a `z.object()`, a `z.array()`, or a `z.union()`.",
        "`z.array(schema)` validates an array where each element satisfies the schema. Chainable with `.min()`, `.max()`, `.nonempty()`.",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

const addressSchema = z.object({
  street: z.string().min(1),
  city: z.string().min(1),
  zip: z.string().regex(/^\d{5}$/),
})

const userSchema = z.object({
  name: z.string().min(2).max(50),
  email: z.string().email(),
  age: z.number().int().min(0).optional(),
  address: addressSchema,
  tags: z.array(z.string()).max(10),
})

type User = z.infer<typeof userSchema>
// { name: string; email: string; age?: number; address: {...}; tags: string[] }`,
      },
    },
    {
      title: "Inferring types with z.infer",
      body: [
        "`z.infer<typeof schema>` extracts the TypeScript type corresponding to the schema. It is the central tool for avoiding duplication between the validation schema and the TypeScript type.",
        "Convention: declare the schema with `const`, then export the inferred type separately. Both always stay in sync.",
        "In a Server Action, share the same schema between the React Hook Form (client-side validation) and the action (server-side validation).",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

// src/lib/validations/contact.ts
export const contactSchema = z.object({
  name: z.string().min(2, "Name too short"),
  email: z.string().email("Invalid email"),
  message: z.string().min(10, "Message too short").max(500),
})

export type ContactData = z.infer<typeof contactSchema>
// { name: string; email: string; message: string }

// Reused server-side (Server Action)
export async function submitContact(raw: unknown) {
  "use server"
  const result = contactSchema.safeParse(raw)
  if (!result.success) return { errors: result.error.flatten().fieldErrors }
  // result.data is a typed ContactData
}`,
      },
    },
    {
      title: "Custom error messages",
      body: [
        "Each validation method accepts an error message as its last argument: `z.string().min(2, 'Too short')` or `z.string().email({ message: 'Invalid email' })`.",
        "For per-error-type messages, some modifiers accept an object with `required_error` or `invalid_type_error` keys.",
        "Messages appear in `error.flatten().fieldErrors[field]` — an array of strings, one per violated rule.",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

const passwordSchema = z.object({
  password: z
    .string({ required_error: "Password is required" })
    .min(8, "At least 8 characters")
    .regex(/[A-Z]/, "Must contain an uppercase letter")
    .regex(/[0-9]/, "Must contain a digit"),
})

const result = passwordSchema.safeParse({ password: "abc" })
if (!result.success) {
  console.log(result.error.flatten().fieldErrors.password)
  // ["At least 8 characters", "Must contain an uppercase letter", "Must contain a digit"]
}`,
      },
    },
  ],
  commonMistakes: [
    "Using `parse()` in a Server Action — an uncaught `ZodError` returns a 500. Prefer `safeParse()`.",
    "Forgetting to export the inferred type and re-declaring the same type manually — both then diverge independently.",
    "Validating `FormData` directly with Zod — `FormData.get()` returns `string | File`, not a number. Transform first with `Object.fromEntries()` or Zod coercions (`z.coerce.number()`).",
    "Not reading `error.flatten()` and displaying the raw `ZodError` object in the UI — unreadable for the user.",
  ],
  bestPractices: [
    "Define schemas in `src/lib/validations/` and import them in forms (RHF) and Server Actions.",
    "Always export the inferred type with `z.infer<typeof schema>` right after the schema declaration.",
    "Use `z.coerce.number()` / `z.coerce.date()` to convert form values that arrive as strings.",
    "Prefer `safeParse` everywhere — reserve `parse` for cases where an error is truly unexpected.",
    "Name schemas with the `Schema` suffix to distinguish them from types (`userSchema` → `User`).",
  ],
  whenToUse: [
    "To validate any external data: forms, URL params, API request bodies, environment variables.",
    "To share a validation contract between the client (RHF) and the server (Server Action).",
    "To replace manually declared types that duplicate validation logic.",
  ],
  whenToAvoid: [
    "To validate purely internal TypeScript data structures where compilation is sufficient.",
    "For complex data transformations — prefer a dedicated function after validation.",
  ],
  exercise: {
    prompt:
      "In `src/lib/validations/`, create a `register.ts` file with a `registerSchema` for a signup form: `username` (string, 3–20 characters), `email` (string, email format), `password` (string, min 8 characters), `confirmPassword` (string). Add a `.refine()` check that verifies `password === confirmPassword` with the message \"Passwords do not match\". Export the inferred type `RegisterData`.",
    correction: [
      "Import `z` from `\"zod\"`.",
      "Define `registerSchema = z.object({ username: z.string().min(3).max(20), email: z.string().email(), password: z.string().min(8), confirmPassword: z.string() })`.",
      "Chain `.refine(data => data.password === data.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] })`.",
      "Export `type RegisterData = z.infer<typeof registerSchema>`.",
    ],
  },
  quiz: [
    {
      id: "parse-vs-safeParse",
      question:
        "What is the main difference between `z.parse()` and `z.safeParse()`?",
      options: [
        "`parse` is faster, `safeParse` is safer",
        "`parse` throws a `ZodError` if invalid; `safeParse` returns `{ success, data, error }` without ever throwing",
        "`safeParse` validates client-side, `parse` validates server-side",
        "There is no difference — they are aliases",
      ],
      correctOptionIndex: 1,
      explanation:
        "`parse` throws an error on failure, which can crash a Server Action if not caught. `safeParse` always returns a structured object — it's the recommended choice in Server Actions to return clean errors to the UI.",
    },
    {
      id: "zinfer",
      question: "What does `z.infer<typeof mySchema>` do?",
      options: [
        "It executes validation at runtime",
        "It extracts the TypeScript type corresponding to the schema, without duplicating the declaration",
        "It automatically generates a React form",
        "It transforms invalid data into default values",
      ],
      correctOptionIndex: 1,
      explanation:
        "`z.infer<typeof schema>` is a pure TypeScript utility (no generated code) that extracts the type of the validated data. Declare the schema once and TypeScript infers the type — no more manual type declarations that can diverge.",
    },
    {
      id: "coerce-number",
      question:
        "An HTML form always sends strings. How do you validate that an `age` field is a positive integer with Zod?",
      options: [
        "`z.number().int().positive()` — Zod converts automatically",
        "`z.string().transform(Number).pipe(z.number().int().positive())` or `z.coerce.number().int().positive()`",
        "`z.number().parse(String(age))` — Zod parses strings to numbers",
        "You must convert manually before passing to Zod",
      ],
      correctOptionIndex: 1,
      explanation:
        "`z.number()` alone rejects a string even if it represents a number. `z.coerce.number()` applies `Number()` before validating — it's the idiomatic solution for form fields. `z.string().transform(Number).pipe(...)` is the explicit alternative.",
    },
    {
      id: "error-flatten",
      question:
        "After a failed `safeParse`, how do you get the error messages per field?",
      options: [
        "`result.error.message`",
        "`result.error.issues[0]`",
        "`result.error.flatten().fieldErrors`",
        "`result.errors`",
      ],
      correctOptionIndex: 2,
      explanation:
        "`flatten()` transforms the `ZodError` into `{ fieldErrors: Record<string, string[]>, formErrors: string[] }`. `fieldErrors` is an object whose keys are field names and values are arrays of error messages — directly usable in a form.",
    },
  ],
  checklist: [
    {
      id: "understand-schema",
      text: "I understand that a Zod schema is both a type description and a runtime validator.",
    },
    {
      id: "know-safeParse",
      text: "I use `safeParse` in Server Actions and read `error.flatten().fieldErrors` for per-field errors.",
    },
    {
      id: "know-zinfer",
      text: "I use `z.infer<typeof schema>` to avoid declaring the same type twice.",
    },
    {
      id: "know-coerce",
      text: "I know how to use `z.coerce.number()` to validate numeric fields from HTML forms.",
    },
    {
      id: "know-custom-messages",
      text: "I know how to customize error messages directly in the schema.",
    },
    {
      id: "know-validations-folder",
      text: "I place my schemas in `src/lib/validations/` and reuse them client-side and server-side.",
    },
  ],
  resources: [
    "Zod documentation — Primitives",
    "Zod documentation — Objects",
    "Zod documentation — Error handling",
    "Zod documentation — TypeScript integration",
  ],
};
