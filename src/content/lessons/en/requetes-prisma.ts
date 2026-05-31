import type { LessonContent } from "../types";

export const prismaQueries: LessonContent = {
  slug: "requetes-prisma",
  mentalModel:
    "The Prisma client exposes typed methods on each model (`prisma.user`, `prisma.lesson`...). These methods return exactly the fields you request — not a generic SQL object. `include` loads relations; `select` restricts columns.",
  sections: [
    {
      title: "Reading data — findMany and findUnique",
      body: [
        "`findMany` returns an array of all records matching the criteria. Without arguments, it returns everything.",
        "`findUnique` looks for a record by a `@unique` or `@id` field. It returns `null` if nothing is found — always check before using the result.",
        "`findFirst` is like `findMany` but returns only the first result. Useful when you don't want an error on a non-unique field.",
      ],
      codeExample: {
        language: "ts",
        code: `import { prisma } from "@/lib/prisma"

// All modules sorted by position
const modules = await prisma.module.findMany({
  orderBy: { position: "asc" },
})

// A user by email
const user = await prisma.user.findUnique({
  where: { email: "alice@example.com" },
})

if (!user) {
  // always check for null
  throw new Error("User not found")
}`,
      },
    },
    {
      title: "Filtering with where",
      body: [
        "`where` accepts an object that filters on model fields. For scalar fields: direct equality or operators like `contains`, `startsWith`, `gt`, `lt`, `in`, `not`.",
        "Multiple conditions can be combined with implicit `AND` (multi-field object = AND) or explicit `AND`, `OR`, `NOT`.",
      ],
      codeExample: {
        language: "ts",
        code: `// Lessons of the "prisma" module at position >= 2
const lessons = await prisma.lesson.findMany({
  where: {
    module: { slug: "prisma" },
    position: { gte: 2 },
  },
  orderBy: { position: "asc" },
})

// Users whose email contains "example.com"
const users = await prisma.user.findMany({
  where: {
    email: { contains: "example.com" },
  },
})`,
      },
    },
    {
      title: "Loading relations with include",
      body: [
        "`include` loads the relations declared in the schema. The return type automatically changes to include the related data.",
        "You can nest `include` to load relations of relations. Be careful not to load too many levels — each level may result in an additional SQL query.",
        "`include` and `select` cannot be used together at the same level.",
      ],
      codeExample: {
        language: "ts",
        code: `// Module with its lessons
const moduleWithLessons = await prisma.module.findUnique({
  where: { slug: "prisma" },
  include: { lessons: { orderBy: { position: "asc" } } },
})

// Lesson with its module and the user's progress entries
const lesson = await prisma.lesson.findUnique({
  where: { slug: "schema-et-modeles" },
  include: {
    module: true,
    progressEntries: {
      where: { userId: session.user.id },
    },
  },
})`,
      },
    },
    {
      title: "Restricting columns with select",
      body: [
        "`select` specifies exactly which fields to return. Useful for avoiding loading heavy unused columns (e.g. `image` or `content`).",
        "Prisma's return type adapts automatically — TypeScript knows exactly which fields are present.",
        "You can also use `select` on relations to load only certain fields from related objects.",
      ],
      codeExample: {
        language: "ts",
        code: `// Only id and email from users
const users = await prisma.user.findMany({
  select: { id: true, email: true },
})
// Type: { id: string, email: string | null }[]

// Module with only slug and title of its lessons
const module = await prisma.module.findUnique({
  where: { slug: "prisma" },
  select: {
    title: true,
    lessons: {
      select: { slug: true, title: true },
      orderBy: { position: "asc" },
    },
  },
})`,
      },
    },
    {
      title: "Create, update, delete",
      body: [
        "`create` inserts a new record. Fields with `@default` are optional — Prisma handles them.",
        "`update` modifies an existing record identified by `where`. It does not create a record if it doesn't exist.",
        "`upsert` creates the record if it doesn't exist, updates it otherwise. Perfect for \"find or create\" patterns.",
        "`delete` removes by unique key. `deleteMany` removes multiple records matching a filter.",
      ],
      codeExample: {
        language: "ts",
        code: `// Create a personal note
const note = await prisma.personalNote.create({
  data: {
    userId: session.user.id,
    lessonSlug: "schema-et-modeles",
    content: "Remember to review migrations",
  },
})

// Upsert: create or update progress
await prisma.userProgress.upsert({
  where: {
    userId_lessonId: { userId: session.user.id, lessonId },
  },
  update: { completedAt: new Date() },
  create: {
    userId: session.user.id,
    lessonId,
    completedAt: new Date(),
  },
})

// Delete a favorite
await prisma.favoriteLesson.delete({
  where: {
    userId_lessonId: { userId: session.user.id, lessonId },
  },
})`,
      },
    },
    {
      title: "Transactions",
      body: [
        "A transaction guarantees that all operations succeed together, or none are applied. Useful when multiple mutations must remain consistent.",
        "`prisma.$transaction([...])` takes an array of Prisma queries. If one fails, everything is rolled back.",
        "For more complex transactions (conditions, loops), use the interactive form `prisma.$transaction(async (tx) => { ... })`.",
      ],
      codeExample: {
        language: "ts",
        code: `// Two atomic operations
await prisma.$transaction([
  prisma.userProgress.upsert({ /* ... */ }),
  prisma.quizAttempt.create({ /* ... */ }),
])

// Interactive transaction with conditional logic
await prisma.$transaction(async (tx) => {
  const existing = await tx.favoriteLesson.findUnique({
    where: { userId_lessonId: { userId, lessonId } },
  })

  if (existing) {
    await tx.favoriteLesson.delete({ where: { id: existing.id } })
  } else {
    await tx.favoriteLesson.create({ data: { userId, lessonId } })
  }
})`,
      },
    },
  ],
  commonMistakes: [
    "Not checking the `null` returned by `findUnique` — accessing `.id` on `null` causes a runtime error.",
    "Using `include` and `select` together at the same level — Prisma forbids this combination.",
    "Loading too many nested `include` levels — each level can multiply SQL queries (N+1 problem).",
    "Forgetting `await` on a Prisma query — the unresolved promise doesn't contain the data.",
    "Using `update` instead of `upsert` when the record might not exist yet — `update` throws an error if `where` finds nothing.",
  ],
  bestPractices: [
    "Use `select` for list reads — only load what is displayed.",
    "Use `include` for detail reads — load the necessary relations in one query.",
    "Put Prisma queries in `src/services/` for reads, `src/actions/` for mutations.",
    "Use transactions for any sequence of mutations that must remain atomic.",
    "Explicitly type the return of Server Actions — even though Prisma infers well, it aids maintainability.",
  ],
  whenToUse: [
    "For any read or write to the database in a Server Component or Server Action.",
    "When you need filters, sorting, or joins — the Prisma API covers most cases without raw SQL.",
  ],
  whenToAvoid: [
    "For complex SQL queries with advanced aggregations — prefer `$queryRaw` with typed SQL.",
    "In Client Components — go through a Server Action or Route Handler.",
  ],
  exercise: {
    prompt:
      "In `src/services/`, create a `getModuleWithLessons(slug: string)` function that returns the module matching the slug with its lessons sorted by position. Use `select` to return only `title`, `description` and for lessons `slug`, `title`, `summary`, `position`. Return `null` if the module doesn't exist.",
    correction: [
      "Import `prisma` from `@/lib/prisma`.",
      "Call `prisma.module.findUnique({ where: { slug }, select: { title: true, description: true, lessons: { select: { slug: true, title: true, summary: true, position: true }, orderBy: { position: 'asc' } } } })`.",
      "Return the result directly — `findUnique` returns `null` if no module matches.",
      "Type the return with `Awaited<ReturnType<typeof getModuleWithLessons>>` if needed.",
    ],
  },
  quiz: [
    {
      id: "findunique-null",
      question:
        "What does `prisma.user.findUnique({ where: { email: 'unknown@example.com' } })` return if no user exists with that email?",
      options: [
        "An error is thrown automatically",
        "`undefined`",
        "`null`",
        "An empty array `[]`",
      ],
      correctOptionIndex: 2,
      explanation:
        "`findUnique` returns `null` (not `undefined` or an error) when no record matches. That's why you must always test the return value before using it.",
    },
    {
      id: "include-vs-select",
      question:
        "What is the main difference between `include` and `select` in a Prisma query?",
      options: [
        "`include` loads extra columns, `select` loads relations",
        "`include` loads the relations defined in the schema. `select` precisely chooses which scalar fields and/or relations to return",
        "They are equivalent — `include` is the older syntax",
        "`select` is faster because it sends less data over the network",
      ],
      correctOptionIndex: 1,
      explanation:
        "`include: { lessons: true }` loads the `lessons` relation on top of all scalar fields of the model. `select` precisely restricts the returned fields — scalars and/or relations. The two cannot be combined at the same level.",
    },
    {
      id: "upsert-vs-update",
      question:
        "When should you use `upsert` rather than `update` in a Server Action?",
      options: [
        "When you want to update multiple records at once",
        "When the record might not exist yet — `upsert` creates or updates depending on existence",
        "`upsert` is always preferable to `update` for performance",
        "When you want to avoid duplicates in a table",
      ],
      correctOptionIndex: 1,
      explanation:
        "`update` throws an error if the targeted record doesn't exist. `upsert` handles both cases: it creates the record if absent, or updates it if it already exists. Ideal for progress tracking or favorites that may not exist yet.",
    },
    {
      id: "transaction-use-case",
      question:
        "When is it essential to use a Prisma transaction?",
      options: [
        "For any `findMany` query returning more than 100 results",
        "When multiple mutations must succeed or fail together to stay consistent",
        "For all `create` and `update` operations without exception",
        "Only when using `$queryRaw` with raw SQL",
      ],
      correctOptionIndex: 1,
      explanation:
        "A transaction is needed when atomicity is required: if the first mutation succeeds but the second fails, the database would be in an inconsistent state. The transaction guarantees all-or-nothing.",
    },
  ],
  checklist: [
    {
      id: "know-findmany-findunique",
      text: "I can use `findMany` and `findUnique`, and I always check for `null` from `findUnique`.",
    },
    {
      id: "know-where-filters",
      text: "I can filter with `where` using operators (`contains`, `gte`, `in`...).",
    },
    {
      id: "know-include",
      text: "I can load relations with `include` and nest criteria within relations.",
    },
    {
      id: "know-select",
      text: "I can restrict returned columns with `select` to optimize reads.",
    },
    {
      id: "know-create-update-upsert",
      text: "I distinguish `create`, `update`, and `upsert` and choose the right one for the context.",
    },
    {
      id: "know-transactions",
      text: "I can use `$transaction` to make multiple mutations atomic.",
    },
  ],
  resources: [
    "Prisma Documentation — CRUD",
    "Prisma Documentation — Filtering and sorting",
    "Prisma Documentation — Select fields",
    "Prisma Documentation — Transactions",
  ],
};
