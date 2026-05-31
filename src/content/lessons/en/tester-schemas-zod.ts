import type { LessonContent } from "../types";

export const testerSchemasZod: LessonContent = {
  slug: "tester-schemas-zod",
  mentalModel:
    "A Zod schema is a pure function: give it input, get output back (validated data or an error). Pure functions are the easiest to test: no mocks, no database, no network. These are the fastest tests in the suite — and the first ones to write.",
  sections: [
    {
      title: "Why test schemas first",
      body: [
        "Zod schemas defined in `src/lib/validations/` are reused on the client (React Hook Form) and on the server (Server Actions). A bug in a schema propagates everywhere — it's the most critical point to test.",
        "Testing a schema requires no infrastructure: no Prisma mock, no session, no server. A single import is enough.",
        "Speed is a direct advantage: a complete Zod test suite runs in under a second. Run `vitest` in watch mode and get instant feedback on every change.",
      ],
    },
    {
      title: "Structure of a schema test",
      body: [
        "Each test follows the same pattern: call `safeParse` with a given value, then check `result.success` and either `result.data` or `result.error.flatten().fieldErrors`.",
        "Use `describe` to group tests by schema, then nested blocks for valid and invalid cases.",
        "Always test at minimum: one complete valid case, one invalid case per critical rule, and custom error messages when they're defined.",
      ],
      codeExample: {
        language: "ts",
        code: `import { describe, it, expect } from "vitest"
import { loginSchema } from "@/lib/validations/auth"

describe("loginSchema", () => {
  describe("valid cases", () => {
    it("accepts a valid email and password", () => {
      const result = loginSchema.safeParse({
        email: "alice@example.com",
        password: "secret123",
      })
      expect(result.success).toBe(true)
    })
  })

  describe("invalid cases", () => {
    it("rejects a malformed email", () => {
      const result = loginSchema.safeParse({
        email: "not-an-email",
        password: "secret123",
      })
      expect(result.success).toBe(false)
    })
  })
})`,
      },
    },
    {
      title: "Testing invalid cases and error messages",
      body: [
        "To verify that a field produces the right error message, read `result.error.flatten().fieldErrors[fieldName]` — it's an array of strings.",
        "Test edge cases: empty value, too short, wrong type (number instead of string).",
        "Don't test all of Zod's default error messages — those are already tested by the library. Only test **custom** messages defined in your schema.",
      ],
      codeExample: {
        language: "ts",
        code: `import { describe, it, expect } from "vitest"
import { registerSchema } from "@/lib/validations/register"

describe("registerSchema — error messages", () => {
  it("shows the custom message when username is too short", () => {
    const result = registerSchema.safeParse({
      username: "ab",           // too short (min 3)
      email: "alice@example.com",
      password: "secret123",
    })

    expect(result.success).toBe(false)
    const errors = result.error!.flatten().fieldErrors
    expect(errors.username).toContain("Username too short")
  })

  it("rejects an empty email", () => {
    const result = registerSchema.safeParse({
      username: "alice",
      email: "",
      password: "secret123",
    })

    expect(result.success).toBe(false)
    expect(result.error!.flatten().fieldErrors.email).toBeDefined()
  })
})`,
      },
    },
    {
      title: "Testing refinements (.refine)",
      body: [
        "Refinements add cross-field validation rules: checking that `password === confirmPassword`, for example. They produce errors in `formErrors` (not `fieldErrors`) unless a `path` is specified.",
        "Always test both cases of a refinement: the passing case and the failing case.",
        "If the refinement uses `path: ['confirmPassword']`, the error will be in `fieldErrors.confirmPassword`.",
      ],
      codeExample: {
        language: "ts",
        code: `import { describe, it, expect } from "vitest"
import { z } from "zod"

const passwordSchema = z.object({
  password: z.string().min(8),
  confirmPassword: z.string(),
}).refine(
  (data) => data.password === data.confirmPassword,
  { message: "Passwords do not match", path: ["confirmPassword"] }
)

describe("passwordSchema — refinement", () => {
  it("accepts matching passwords", () => {
    const result = passwordSchema.safeParse({
      password: "secret123",
      confirmPassword: "secret123",
    })
    expect(result.success).toBe(true)
  })

  it("rejects non-matching passwords", () => {
    const result = passwordSchema.safeParse({
      password: "secret123",
      confirmPassword: "different",
    })
    expect(result.success).toBe(false)
    const errors = result.error!.flatten().fieldErrors
    expect(errors.confirmPassword).toContain("Passwords do not match")
  })
})`,
      },
    },
    {
      title: "Testing inferred types",
      body: [
        "The type inferred by `z.infer<typeof schema>` is a compile-time guarantee — there's nothing to test at runtime. What you test is that `result.data` has the expected shape after parsing.",
        "To verify the data shape, access `result.data` properties directly — TypeScript guarantees the type is correct inside the `if (result.success)` block.",
      ],
      codeExample: {
        language: "ts",
        code: `import { describe, it, expect } from "vitest"
import { profileSchema } from "@/lib/validations/profile"

describe("profileSchema — parsed data", () => {
  it("returns normalized data", () => {
    const result = profileSchema.safeParse({
      name: "  Alice  ",  // trim expected
      age: "28",          // coerce.number() expected
    })

    expect(result.success).toBe(true)
    // TypeScript knows result.data is { name: string, age: number }
    expect(result.data!.name).toBe("Alice")
    expect(result.data!.age).toBe(28)
  })
})`,
      },
    },
  ],
  commonMistakes: [
    "Testing only valid cases — bugs hide in invalid cases and edge cases.",
    "Using `parse()` in tests instead of `safeParse()` — if validation fails, the test throws an exception instead of failing cleanly.",
    "Testing all of Zod's default error messages — those are already covered by Zod's own tests. Only test custom messages.",
    "Forgetting to test transformations (`.trim()`, `z.coerce.number()`) — they're part of the schema's contract.",
  ],
  bestPractices: [
    "Start with schemas: they're the fastest tests to write and run.",
    "Group tests by schema and by case (valid / invalid) with nested `describe` blocks.",
    "Test edge cases: empty string, min/max length, `null`, `undefined`.",
    "Run `npx vitest` in watch mode while defining a schema — instant feedback.",
  ],
  whenToUse: [
    "As soon as a new schema is created in `src/lib/validations/`.",
    "When adding a complex validation rule (refinement, transformation).",
    "To document Server Action input contracts as tests.",
  ],
  whenToAvoid: [
    "For testing Zod's generic error messages (`Invalid type`, `Required`) — already tested by Zod.",
    "For testing Server Action logic — use integration tests instead.",
  ],
  exercise: {
    prompt:
      "In `src/lib/validations/`, create a `noteSchema` with a `content` field (string, min 1 char, max 500) and a `lessonSlug` field (string, min 1 char). Then create `src/lib/validations/__tests__/note.test.ts` that verifies: (1) a valid case passes, (2) empty `content` is rejected, (3) empty `lessonSlug` is rejected, (4) a 501-character `content` is rejected.",
    correction: [
      "Create `noteSchema = z.object({ content: z.string().min(1).max(500), lessonSlug: z.string().min(1) })`.",
      "In the test file, import `noteSchema` and write 4 tests using `safeParse`.",
      "Valid case: `{ content: 'My note', lessonSlug: 'introduction-zod' }` → `result.success` must be `true`.",
      "Invalid empty content: `{ content: '', lessonSlug: 'slug' }` → `result.success` must be `false`.",
      "Invalid empty lessonSlug: `{ content: 'note', lessonSlug: '' }` → `result.success` must be `false`.",
      "Content too long: `{ content: 'a'.repeat(501), lessonSlug: 'slug' }` → `result.success` must be `false`.",
    ],
  },
  quiz: [
    {
      id: "why-safeParse",
      question: "Why use `safeParse` instead of `parse` in Zod schema tests?",
      options: [
        "`safeParse` is faster than `parse`",
        "`parse` throws an exception when invalid, causing an uncontrolled test failure; `safeParse` returns a structured object",
        "`parse` doesn't work with Vitest",
        "`safeParse` validates on the client, `parse` on the server",
      ],
      correctOptionIndex: 1,
      explanation:
        "`parse` throws a `ZodError` when data is invalid. In a test, that creates an uncaught exception with an unclear error message. `safeParse` always returns `{ success: false, error }` — you can then make clear assertions on `result.success` and `result.error`.",
    },
    {
      id: "field-errors",
      question: "How do you access the error messages for an `email` field after a failed `safeParse`?",
      options: [
        "`result.errors.email`",
        "`result.error.message`",
        "`result.error.flatten().fieldErrors.email`",
        "`result.error.issues[0].message`",
      ],
      correctOptionIndex: 2,
      explanation:
        "`flatten()` transforms the `ZodError` into `{ fieldErrors, formErrors }`. `fieldErrors.email` is an array of strings — one message per violated rule. This is the standard way to access field-level errors in a test or a Server Action.",
    },
    {
      id: "refine-path",
      question:
        "A `.refine()` is added to an object with `path: ['confirmPassword']`. Where will the error be if the refinement fails?",
      options: [
        "`result.error.flatten().formErrors`",
        "`result.error.flatten().fieldErrors.confirmPassword`",
        "`result.error.issues[0].path`",
        "`result.error.message`",
      ],
      correctOptionIndex: 1,
      explanation:
        "When a `.refine()` specifies a `path`, Zod places the error in `fieldErrors[path[0]]`. Without `path`, the error goes into `formErrors`. Always specify `path` so the error can be used per-field in the form.",
    },
    {
      id: "what-to-test",
      question: "What should you prioritize testing in a Zod schema?",
      options: [
        "All of Zod's default error messages (`Invalid type`, `Required`)",
        "Custom messages, edge cases, and transformations defined in the schema",
        "Only valid cases to ensure the schema doesn't block",
        "Compatibility between the schema and the React Hook Form component",
      ],
      correctOptionIndex: 1,
      explanation:
        "Zod's default error messages are already tested by Zod itself. Test what you added: custom messages, min/max lengths, refinements, and transformations like `.trim()` or `z.coerce.number()`.",
    },
  ],
  checklist: [
    {
      id: "use-safeParse",
      text: "I use `safeParse` in schema tests and check `result.success` before accessing `result.data` or `result.error`.",
    },
    {
      id: "test-invalid",
      text: "I test invalid cases and edge cases, not just valid cases.",
    },
    {
      id: "test-custom-messages",
      text: "I verify custom error messages using `result.error.flatten().fieldErrors`.",
    },
    {
      id: "test-refinements",
      text: "I test both cases of a refinement (passes and fails) and verify the error is in the right field.",
    },
    {
      id: "test-transforms",
      text: "I test transformations (`.trim()`, `z.coerce.number()`) by checking the value of `result.data`.",
    },
  ],
  resources: [
    "Zod Documentation — safeParse and flatten",
    "Vitest Documentation — describe / it / expect",
    "Testing Zod schemas — common patterns",
  ],
};
