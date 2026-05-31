import type { LessonContent } from "../types";

export const zodTransformations: LessonContent = {
  slug: "zod-transformations",
  mentalModel:
    "`.transform(fn)` converts the value **after** validation — the output type can differ from the input type. `.refine(fn, msg)` adds a validation rule **on the already-validated value** — the condition must return `true`. `.superRefine(fn)` gives access to the full error context for cross-field validations.",
  sections: [
    {
      title: "transform — convert after validation",
      body: [
        "`.transform(fn)` takes the validated value and returns a new value, potentially of a different type. The transformation runs **after** Zod has verified the base type.",
        "Typical use cases: converting a string to a number, normalizing a date, trimming a string, building an enriched object from a raw value.",
        "After `.transform()`, the type inferred by `z.infer` is that of the **transformed** value — TypeScript knows the string became a number.",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

// String → number
const ageSchema = z.string().transform(val => parseInt(val, 10))
type Age = z.infer<typeof ageSchema> // number

// Automatic trim + lowercase
const emailSchema = z.string().email().transform(val => val.trim().toLowerCase())

// Building an enriched object
const dateStringSchema = z.string().transform(val => new Date(val))
type ParsedDate = z.infer<typeof dateStringSchema> // Date

// Pipeline transform → validate: pipe()
const positiveIntSchema = z
  .string()
  .transform(Number)
  .pipe(z.number().int().positive())

positiveIntSchema.parse("42")  // 42 (number)
positiveIntSchema.parse("-1")  // ZodError: not positive
positiveIntSchema.parse("abc") // ZodError: NaN is not a valid number`,
      },
    },
    {
      title: "coerce — automatic conversion from forms",
      body: [
        "`z.coerce.number()`, `z.coerce.boolean()`, `z.coerce.date()` apply a standard JavaScript conversion before validating. It's the recommended shortcut for form fields that always arrive as strings.",
        "`z.coerce.number()` applies `Number()` — `'42'` becomes `42`, `''` becomes `0`, `'abc'` becomes `NaN` (rejected by Zod).",
        "Difference from `.transform(Number)`: `coerce` runs before type validation, so error messages are clearer.",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

// HTML form — all fields arrive as strings
const productSchema = z.object({
  name: z.string().min(1),
  price: z.coerce.number().positive(),      // "9.99" → 9.99
  quantity: z.coerce.number().int().min(0), // "10" → 10
  available: z.coerce.boolean(),            // "true" → true
  releaseDate: z.coerce.date(),             // "2024-01-15" → Date
})

// From FormData
const formData = new FormData()
formData.set("name", "T-shirt")
formData.set("price", "29.99")
formData.set("quantity", "5")

const result = productSchema.safeParse(Object.fromEntries(formData))
// result.data.price is a number, not a string`,
      },
    },
    {
      title: "refine — custom validation rules",
      body: [
        "`.refine(fn, message)` adds a custom validation rule on a value already validated by Zod. The function returns `true` if the value is valid, `false` otherwise.",
        "The message can be a simple string or an object `{ message, path }`. `path` attaches the error to a specific field in an object.",
        "`.refine()` runs **after** type validation — if the base type is invalid, the refine is not called.",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

// Custom validation on a simple value
const oddNumber = z.number().refine(n => n % 2 !== 0, "Must be odd")

// Strong password validation
const passwordSchema = z
  .string()
  .min(8, "8 characters minimum")
  .refine(p => /[A-Z]/.test(p), "Must contain an uppercase letter")
  .refine(p => /[0-9]/.test(p), "Must contain a digit")
  .refine(p => /[^A-Za-z0-9]/.test(p), "Must contain a special character")

// Refine on an object — path to attach error to the right field
const dateRangeSchema = z.object({
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
}).refine(
  data => data.endDate > data.startDate,
  {
    message: "End date must be after start date",
    path: ["endDate"], // Error will appear on errors.endDate
  }
)`,
      },
    },
    {
      title: "superRefine — advanced cross-field validations",
      body: [
        "`.superRefine((val, ctx) => {})` gives access to `ctx.addIssue()` to add multiple independent errors in a single pass, with full control over the error code and path.",
        "When to use `.superRefine` over `.refine`: when you want to add multiple errors on different fields, or when you need a custom Zod error code (`ZodIssueCode`).",
        "`.superRefine` returns nothing — errors are added via `ctx.addIssue()`.",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  confirmPassword: z.string(),
  age: z.coerce.number(),
}).superRefine((data, ctx) => {
  // Check 1: matching passwords
  if (data.password !== data.confirmPassword) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Passwords do not match",
      path: ["confirmPassword"],
    })
  }

  // Check 2: minimum age (independent of the first)
  if (data.age < 18) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "You must be at least 18 years old",
      path: ["age"],
    })
  }
  // Both errors are returned simultaneously if both conditions fail
})`,
      },
    },
    {
      title: "preprocess — normalize before validation",
      body: [
        "`z.preprocess(fn, schema)` applies a transformation **before** type validation. Useful for normalizing data before passing it to the schema.",
        "Difference from `.transform()`: `preprocess` runs before validation, `.transform()` after. `preprocess` is useful when you don't know the input type yet.",
        "Use cases: cleaning `null` / `undefined` values from an external source, normalizing date formats, converting strings to arrays.",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

// Normalize a string to an array
const tagsSchema = z.preprocess(
  val => (typeof val === "string" ? val.split(",").map(s => s.trim()) : val),
  z.array(z.string())
)

tagsSchema.parse("react, nextjs, typescript")
// ["react", "nextjs", "typescript"]

// Convert null → undefined for optional fields
const nullToUndefined = <T extends z.ZodType>(schema: T) =>
  z.preprocess(val => (val === null ? undefined : val), schema)

const optionalName = nullToUndefined(z.string().optional())
optionalName.parse(null)      // undefined
optionalName.parse("Alice")   // "Alice"`,
      },
    },
  ],
  commonMistakes: [
    "Chaining `.transform()` before validation methods like `.min()` — `.transform()` changes the type and subsequent methods apply to the transformed type, not the original.",
    "Using `.refine()` for cross-field validations with multiple errors — prefer `.superRefine()` which allows adding multiple issues in a single pass.",
    "Forgetting to specify `path` in `.refine()` on an object — the error gets attached to the object root, not the relevant field.",
    "Using `.transform(Number)` without `.pipe(z.number())` — if the conversion produces `NaN`, no error is thrown without additional validation.",
  ],
  bestPractices: [
    "Prefer `z.coerce.number()` over `.transform(Number)` for form fields — the error message is clearer.",
    "For complex transformations with risk of error, use `.transform()` in a try/catch and call `ctx.addIssue()` if the transformation fails.",
    "Use `.pipe()` to chain a transformation and validation: `z.string().transform(Number).pipe(z.number().positive())`.",
    "Name the inferred types from transformed schemas: `const ParsedProduct = z.infer<typeof productSchema>`.",
  ],
  exercise: {
    prompt:
      "Create a `searchSchema` in `src/lib/validations/search.ts` to validate URL search parameters: `query` (string, trim, min 1 after trim), `page` (coerce number, int, min 1, default 1 if absent), `limit` (coerce number, int, enum [10, 25, 50], default 10), `tags` (preprocess string → string array on `,`, optional). Test with `safeParse({ query: '  react  ', page: '2', limit: '25', tags: 'hooks,state' })`.",
    correction: [
      "For `query`: `z.string().trim().min(1, 'Search required')`.",
      "For `page`: `z.coerce.number().int().min(1).default(1)`.",
      "For `limit`: `z.coerce.number().int().pipe(z.union([z.literal(10), z.literal(25), z.literal(50)])).default(10)`.",
      "For `tags`: `z.preprocess(v => typeof v === 'string' ? v.split(',').map(s => s.trim()).filter(Boolean) : v, z.array(z.string())).optional()`.",
      "The `safeParse` result should have `query: 'react'`, `page: 2`, `limit: 25`, `tags: ['hooks', 'state']`.",
    ],
  },
  quiz: [
    {
      id: "transform-timing",
      question: "At what point does `.transform()` run in the Zod pipeline?",
      options: [
        "Before type validation — to prepare the data",
        "After type validation — only if the value is valid",
        "In parallel with validation",
        "Only when calling `safeParse`, not with `parse`",
      ],
      correctOptionIndex: 1,
      explanation:
        "`.transform()` runs after Zod has validated that the value respects the base type. If validation fails, the transformation is never called. That's why `z.string().transform(Number)` won't risk receiving a non-string.",
    },
    {
      id: "refine-vs-superrefine",
      question: "What is the main difference between `.refine()` and `.superRefine()`?",
      options: [
        "`.refine()` is for strings, `.superRefine()` for objects",
        "`.superRefine()` allows adding multiple errors on different fields in a single pass, via `ctx.addIssue()`",
        "`.refine()` runs before validation, `.superRefine()` after",
        "`.superRefine()` is faster than `.refine()`",
      ],
      correctOptionIndex: 1,
      explanation:
        "`.refine()` adds a single error and stops. `.superRefine()` receives the full `ctx` context and can call `ctx.addIssue()` multiple times to add multiple independent errors in one pass — ideal for cross-field validations in an object.",
    },
    {
      id: "coerce-number",
      question: "What is the difference between `z.coerce.number()` and `z.string().transform(Number)`?",
      options: [
        "No difference — they produce the same result",
        "`z.coerce.number()` runs before type validation (accepts any input), `.transform(Number)` runs after (requires a valid string first)",
        "`z.coerce.number()` is stricter — it rejects strings",
        "`.transform(Number)` handles `null` values, `z.coerce.number()` doesn't",
      ],
      correctOptionIndex: 1,
      explanation:
        "`z.coerce.number()` applies `Number()` on the input regardless of its initial value, before any type check. `z.string().transform(Number)` first requires a valid string, then converts it. For forms, `z.coerce.number()` is more direct and produces more readable error messages.",
    },
  ],
  checklist: [
    {
      id: "know-transform",
      text: "I know how to use `.transform()` to convert the validated value to another type.",
    },
    {
      id: "know-coerce",
      text: "I use `z.coerce.number()` / `z.coerce.date()` for form fields that arrive as strings.",
    },
    {
      id: "know-refine",
      text: "I know how to add custom rules with `.refine()` and attach the error to the right field with `path`.",
    },
    {
      id: "know-superrefine",
      text: "I use `.superRefine()` when I need to validate multiple cross fields and return multiple independent errors.",
    },
    {
      id: "know-pipe",
      text: "I know how to chain `.transform().pipe(schema)` to transform then re-validate.",
    },
  ],
};
