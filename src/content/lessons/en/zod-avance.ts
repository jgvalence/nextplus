import type { LessonContent } from "../types";

export const zodAvance: LessonContent = {
  slug: "zod-avance",
  mentalModel:
    "`z.infer<typeof schema>` extracts the TypeScript type of the value **after** all transformations — it's the type of `result.data`. For schemas with `.transform()`, `z.input<typeof schema>` extracts the type **before** transformation. Composable Zod schemas (`z.discriminatedUnion`, `z.intersection`, `.merge()`) let you model complex structures without repetition.",
  sections: [
    {
      title: "z.infer vs z.input — before and after transformation",
      body: [
        "`z.infer<typeof schema>` is the type of the value **after** parsing and transformations. It's what `parse()` returns and what `result.data` is in `safeParse()`.",
        "`z.input<typeof schema>` is the type of the value **before** parsing — what you pass to `parse()`. Without transformations, both are identical.",
        "Practical use: when a schema transforms strings to dates or numbers, `z.input` describes what the form sends, `z.infer` describes what you manipulate in the code.",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

const userSchema = z.object({
  name: z.string(),
  age: z.coerce.number(),          // input: string | number, output: number
  createdAt: z.coerce.date(),      // input: string | Date, output: Date
})

type UserInput = z.input<typeof userSchema>
// { name: string; age: string | number; createdAt: string | Date }

type User = z.infer<typeof userSchema>
// { name: string; age: number; createdAt: Date }

// z.input describes the FormData, z.infer describes the business object
function processForm(raw: z.input<typeof userSchema>): User {
  return userSchema.parse(raw)
}`,
      },
    },
    {
      title: "Composition — partial, pick, omit, extend",
      body: [
        "Zod provides composition methods to derive schemas from others, without repetition.",
        "`.partial()` makes all fields optional — useful for update schemas (PATCH) where you only want to modify part of an object.",
        "`.pick({ field: true })` keeps only the listed fields. `.omit({ field: true })` removes them. `.extend({ field: schema })` adds new fields.",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

const userSchema = z.object({
  id: z.string().cuid(),
  name: z.string().min(2),
  email: z.string().email(),
  role: z.enum(["admin", "user"]),
  createdAt: z.date(),
})

// Creation — without id or createdAt (generated server-side)
const createUserSchema = userSchema.omit({ id: true, createdAt: true })
type CreateUserData = z.infer<typeof createUserSchema>
// { name: string; email: string; role: 'admin' | 'user' }

// Update — all fields optional except id
const updateUserSchema = userSchema
  .omit({ id: true, createdAt: true })
  .partial()
type UpdateUserData = z.infer<typeof updateUserSchema>
// { name?: string; email?: string; role?: 'admin' | 'user' }

// Extension — add a field to an existing schema
const userWithPasswordSchema = createUserSchema.extend({
  password: z.string().min(8),
})

// Merge — merge two schemas
const addressSchema = z.object({ city: z.string(), zip: z.string() })
const userWithAddressSchema = createUserSchema.merge(addressSchema)`,
      },
    },
    {
      title: "discriminatedUnion — unions with a discriminant",
      body: [
        "`z.discriminatedUnion('field', [...])` validates an object whose shape depends on a discriminant field. More performant and clearer than `z.union()` for polymorphic objects.",
        "Zod first looks at the discriminant field value (`type`, `kind`, `status`) to choose the appropriate schema — no need to try all variants.",
        "TypeScript correctly infers the narrowed type based on the discriminant value.",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

const notificationSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("email"),
    to: z.string().email(),
    subject: z.string(),
    body: z.string(),
  }),
  z.object({
    type: z.literal("sms"),
    phone: z.string().regex(/^\+\d{10,15}$/),
    message: z.string().max(160),
  }),
  z.object({
    type: z.literal("push"),
    deviceToken: z.string(),
    title: z.string(),
    payload: z.record(z.unknown()).optional(),
  }),
])

type Notification = z.infer<typeof notificationSchema>

function send(notif: Notification) {
  if (notif.type === "email") {
    // TypeScript knows notif.to, notif.subject, notif.body exist
    sendEmail(notif.to, notif.subject, notif.body)
  }
}`,
      },
    },
    {
      title: "Custom error messages and i18n",
      body: [
        "Each validation method accepts a custom message: simple string or `{ message }` object. For some types, you can distinguish `required_error` (absent value) and `invalid_type_error` (wrong type).",
        "For internationalization, Zod lets you globally customize the error message function with `z.setErrorMap()`.",
        "Messages live in the schema, not in components — they're reusable client-side (RHF) and server-side (Server Action).",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

// Messages by error type on a field
const nameSchema = z.string({
  required_error: "Name is required",
  invalid_type_error: "Name must be a string",
}).min(2, "Name must be at least 2 characters")
  .max(50, "Name cannot exceed 50 characters")

// Global message customization (i18n)
import { ZodErrorMap, ZodIssueCode } from "zod"

const customErrorMap: ZodErrorMap = (issue, ctx) => {
  if (issue.code === ZodIssueCode.too_small) {
    return { message: \`Minimum \${issue.minimum} characters required\` }
  }
  if (issue.code === ZodIssueCode.invalid_string && issue.validation === "email") {
    return { message: "Invalid email address" }
  }
  return { message: ctx.defaultError }
}

z.setErrorMap(customErrorMap)`,
      },
    },
    {
      title: "Recursive schemas and z.lazy",
      body: [
        "`z.lazy(() => schema)` allows defining recursive schemas — an object that can contain objects of the same type (tree, nested comments).",
        "You must provide the TypeScript type explicitly, since TypeScript can't automatically infer recursive types.",
        "Recursive schemas are less common but essential for tree-structured data.",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

// Recursive type: category with sub-categories
type Category = {
  id: string
  name: string
  children: Category[]
}

const categorySchema: z.ZodType<Category> = z.lazy(() =>
  z.object({
    id: z.string().cuid(),
    name: z.string().min(1),
    children: z.array(categorySchema), // recursive
  })
)

// Comment with nested replies
type Comment = {
  id: string
  text: string
  replies: Comment[]
}

const commentSchema: z.ZodType<Comment> = z.lazy(() =>
  z.object({
    id: z.string(),
    text: z.string(),
    replies: z.array(commentSchema).default([]),
  })
)`,
      },
    },
  ],
  commonMistakes: [
    "Using `z.infer` when the schema has transformations and expecting the input type — `z.infer` gives the **output** type. Use `z.input` for the input type.",
    "Repeating common fields across multiple schemas instead of deriving with `.omit()`, `.pick()`, `.extend()` — schemas then silently diverge.",
    "Using `z.union()` for objects with a discriminant field — `z.discriminatedUnion()` is more performant and produces better error messages.",
    "Forgetting to annotate the TypeScript type for recursive schemas — `z.lazy()` requires an explicit `z.ZodType<T>` annotation.",
  ],
  bestPractices: [
    "Define a base schema (`baseSchema`) and derive variants (`createSchema`, `updateSchema`) with `.omit()`, `.partial()`, `.extend()`.",
    "Export both the schema and the inferred type: `export const userSchema = ...` + `export type User = z.infer<typeof userSchema>`.",
    "For forms, also export `z.input<typeof schema>` if the schema has coercions — the form uses `Input`, the Server Action returns `Infer`.",
    "Centralize error messages in an `errorMap` if the app supports multiple languages.",
  ],
  exercise: {
    prompt:
      "Create a generic `apiResponseSchema` to wrap any API response. It should have the shape `{ success: true, data: T } | { success: false, error: string, code: number }`. Use `z.discriminatedUnion('success', [...])`. Then create `userListResponseSchema` by passing `z.array(userSchema)` as the `data` type. Export the inferred types `ApiResponse<T>` and `UserListResponse`.",
    correction: [
      "Create `const apiResponseSchema = <T extends z.ZodType>(dataSchema: T) => z.discriminatedUnion('success', [z.object({ success: z.literal(true), data: dataSchema }), z.object({ success: z.literal(false), error: z.string(), code: z.number().int() })])`.",
      "Create `const userListResponseSchema = apiResponseSchema(z.array(userSchema))`.",
      "Export `type UserListResponse = z.infer<typeof userListResponseSchema>`.",
    ],
  },
  quiz: [
    {
      id: "infer-vs-input",
      question:
        "A schema has `age: z.coerce.number()`. What is the type of `age` in `z.infer<typeof schema>` vs `z.input<typeof schema>`?",
      options: [
        "`z.infer` → `string`, `z.input` → `number`",
        "`z.infer` → `number`, `z.input` → `string | number | boolean | null | undefined`",
        "Both are `number`",
        "Both are `string`",
      ],
      correctOptionIndex: 1,
      explanation:
        "`z.coerce.number()` accepts any value as input (string, boolean, null...) and converts it to a number. `z.input` reflects what the schema accepts as input (broad). `z.infer` reflects what it returns after parsing (number). That's why you use `z.input` to type raw form data.",
    },
    {
      id: "discriminated-union",
      question: "Why prefer `z.discriminatedUnion()` over `z.union()` for objects with a `type` field?",
      options: [
        "`z.discriminatedUnion()` is shorter to write",
        "`z.discriminatedUnion()` first looks at the discriminant field to choose the schema — more performant with better error messages",
        "`z.union()` doesn't support objects",
        "`z.discriminatedUnion()` supports strict TypeScript, `z.union()` doesn't",
      ],
      correctOptionIndex: 1,
      explanation:
        "`z.union()` tries each variant in order — if none match, the error lists all variants. `z.discriminatedUnion()` first reads the discriminant field (e.g., `type: 'email'`), goes directly to the right schema, and returns a precise error message. Much more performant on large unions.",
    },
    {
      id: "partial-usage",
      question: "You have a `userSchema` for creation. How do you create an update (PATCH) schema where all fields are optional?",
      options: [
        "`userSchema.optional()`",
        "`userSchema.partial()` — makes each field optional",
        "`z.partial(userSchema)`",
        "Re-declare the schema with all fields as `.optional()`",
      ],
      correctOptionIndex: 1,
      explanation:
        "`.partial()` applied to an object schema makes all its fields optional — equivalent to putting `.optional()` on each field individually. It's the idiomatic pattern for PATCH endpoints. You can also do `.partial({ name: true })` to make only specific fields optional.",
    },
  ],
  checklist: [
    {
      id: "know-infer-vs-input",
      text: "I know that `z.infer` gives the type after parsing and `z.input` the type before — useful when the schema has coercions.",
    },
    {
      id: "know-composition",
      text: "I derive my schemas with `.omit()`, `.pick()`, `.partial()`, `.extend()` rather than rewriting them.",
    },
    {
      id: "know-discriminated-union",
      text: "I use `z.discriminatedUnion()` for polymorphic objects with a discriminant field.",
    },
    {
      id: "know-error-messages",
      text: "I customize error messages directly in the schema, not in components.",
    },
  ],
};
