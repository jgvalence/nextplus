import type { LessonContent } from "../types";

export const schemaAndModels: LessonContent = {
  slug: "schema-et-modeles",
  mentalModel:
    "The `schema.prisma` file is the single source of truth for your database. Every model becomes a table, every field becomes a column, and Prisma automatically generates a fully typed TypeScript client from this declaration.",
  sections: [
    {
      title: "The structure of a schema.prisma file",
      body: [
        "A `schema.prisma` file has three main blocks: the `generator` (tells Prisma what to generate), the `datasource` (the database connection), and `model` declarations (the data structure).",
        "In this project, the generator produces a TypeScript client in `src/generated/prisma/`. The datasource points to a PostgreSQL database configured in `prisma.config.ts`.",
      ],
      codeExample: {
        language: "prisma",
        code: `generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  createdAt DateTime @default(now())
}`,
      },
    },
    {
      title: "Common scalar types",
      body: [
        "Prisma has its own scalar types, independent of the SQL dialect: `String`, `Int`, `Float`, `Boolean`, `DateTime`, `Json`, `Bytes`.",
        "A `?` after the type makes a field optional (nullable in the database). A `[]` declares a one-to-many relation, not a SQL array.",
      ],
      codeExample: {
        language: "prisma",
        code: `model Lesson {
  id        String    @id @default(cuid())
  slug      String    @unique
  title     String
  summary   String?          // nullable
  position  Int
  published Boolean   @default(false)
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
}`,
      },
    },
    {
      title: "Field attributes",
      body: [
        "`@id` — primary key. `@default(...)` — default value. `@unique` — uniqueness constraint. `@updatedAt` — automatically updated by Prisma on every modification.",
        "`cuid()` and `uuid()` are Prisma helpers for generating unique identifiers on the application side (not in the database).",
        "Model-level attributes `@@unique([...])` and `@@index([...])` apply across multiple columns.",
      ],
      codeExample: {
        language: "prisma",
        code: `model UserProgress {
  id          String    @id @default(cuid())
  userId      String
  lessonId    String
  completedAt DateTime?

  @@unique([userId, lessonId])  // composite constraint
}`,
      },
    },
    {
      title: "Relations between models",
      body: [
        "A Prisma relation always has two sides: the side that holds the foreign key (with `@relation`) and the opposite side (with `[]` for a list).",
        "Prisma infers most relations automatically, but `@relation(fields: [...], references: [...])` is required whenever there is ambiguity.",
        "`onDelete: Cascade` means deleting the parent also deletes its children — essential for maintaining data consistency.",
      ],
      codeExample: {
        language: "prisma",
        code: `model Module {
  id      String   @id @default(cuid())
  slug    String   @unique
  lessons Lesson[]         // one-to-many relation ("one" side)
}

model Lesson {
  id       String @id @default(cuid())
  moduleId String
  slug     String @unique
  module   Module @relation(fields: [moduleId], references: [id], onDelete: Cascade)
  // moduleId is the FK — "many" side
}`,
      },
    },
    {
      title: "Migrations: from schema to database",
      body: [
        "After any schema change, two commands are essential.",
        "`npx prisma migrate dev --name <name>` creates a SQL file in `prisma/migrations/`, applies it to the dev database, and regenerates the client.",
        "`npx prisma generate` only regenerates the TypeScript client without touching the database — useful after a `git pull` that changed the schema.",
        "Never manually edit generated migration files — they serve as an audit log. If a migration is wrong, create a new one to fix it.",
      ],
      codeExample: {
        language: "bash",
        code: `# After modifying schema.prisma:
npx prisma migrate dev --name add_user_role

# Regenerate client without migrating (e.g. after git pull)
npx prisma generate

# Insert test data
npx prisma db seed`,
      },
    },
    {
      title: "The Prisma singleton in Next.js",
      body: [
        "In development, Next.js hot-reload recreates modules on every save. Without precaution, each reload would open a new Prisma connection, quickly exhausting the connection pool.",
        "The solution: store the Prisma instance on `globalThis` in development to reuse it between reloads.",
        "Never import from `@prisma/client` — always import from `@/generated/prisma/client` (the path configured in this project).",
      ],
      codeExample: {
        language: "ts",
        code: `// src/lib/prisma.ts
import { PrismaClient } from "@/generated/prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
  })

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma
}`,
      },
    },
  ],
  commonMistakes: [
    "Forgetting to run `prisma generate` after a `git pull` — the TypeScript client is out of sync with the schema.",
    "Importing from `@prisma/client` instead of `@/generated/prisma/client` — this fails in Prisma 7 with a custom generator.",
    "Calling Prisma directly in a Client Component — Prisma is a Node.js client, it cannot run in the browser.",
    "Manually editing generated migration files — this breaks the migration log and can corrupt the database.",
    "Forgetting `onDelete: Cascade` on a relation — deleting the parent fails if children exist.",
  ],
  bestPractices: [
    "Use `cuid()` for IDs — shorter and URL-safe compared to UUIDs.",
    "Always add `createdAt` and `updatedAt` to models that store user data.",
    "Name migrations descriptively: `add_user_role`, `add_quiz_attempt` rather than `migration_1`.",
    "Use PascalCase for model names and camelCase for fields — Prisma generates snake_case SQL columns automatically.",
    "Use `@@unique` and `@@index` for frequently queried fields — avoids full table scans.",
  ],
  whenToUse: [
    "Whenever adding a new entity to the application (new model).",
    "When changing an existing table's structure (new field, new constraint).",
    "When you need to regenerate TypeScript types after a schema change.",
  ],
  whenToAvoid: [
    "Prisma must never be called in a Client Component or in a file marked `\"use client\"`.",
    "Avoid using Prisma for complex analytical queries on large volumes — prefer raw SQL with `$queryRaw`.",
  ],
  exercise: {
    prompt:
      "In `prisma/schema.prisma`, add a `Tag` model with fields `id` (cuid), `name` (unique), `createdAt`. Then create a many-to-many relation between `Tag` and `Lesson` via an implicit join table. Regenerate the client.",
    correction: [
      "Add `model Tag { id String @id @default(cuid()); name String @unique; lessons Lesson[]; createdAt DateTime @default(now()) }`.",
      "Add `tags Tag[]` in the `Lesson` model — Prisma automatically manages the implicit join table for many-to-many.",
      "Run `npx prisma migrate dev --name add_tag_model`.",
      "Verify the client is regenerated (\"Generated Prisma Client\" message).",
    ],
  },
  quiz: [
    {
      id: "prisma-schema-source-verite",
      question:
        "What is the main role of the `schema.prisma` file in a Prisma project?",
      options: [
        "Store application configuration data",
        "Declare the database structure — models, fields, relations — from which Prisma generates the TypeScript client",
        "Define the environment variables needed for the connection",
        "Contain raw SQL queries to run at deployment",
      ],
      correctOptionIndex: 1,
      explanation:
        "`schema.prisma` is the source of truth. It describes the data structure and Prisma derives both the SQL migrations and the typed TypeScript client from it.",
    },
    {
      id: "prisma-generate-vs-migrate",
      question:
        "What is the difference between `prisma generate` and `prisma migrate dev`?",
      options: [
        "They do the same thing — `generate` is just faster",
        "`migrate dev` creates and applies a SQL migration + regenerates the client. `generate` only regenerates the TypeScript client without touching the database",
        "`generate` applies migrations, `migrate dev` creates the SQL file without applying it",
        "`migrate dev` only works in production",
      ],
      correctOptionIndex: 1,
      explanation:
        "`prisma migrate dev` does two things: creates the SQL migration file and applies it to the database, then regenerates the client. `prisma generate` only regenerates the client — useful after a `git pull` where the schema changed but the database is already up to date.",
    },
    {
      id: "prisma-client-component",
      question: "Can you call Prisma directly in a Client Component?",
      options: [
        "Yes, if you use `useEffect` to avoid SSR",
        "Yes, via `import { prisma } from '@/lib/prisma'`",
        "No — Prisma is a Node.js client, it cannot run in the browser",
        "Yes, but only for reads, never for writes",
      ],
      correctOptionIndex: 2,
      explanation:
        "Prisma uses native Node.js modules that don't exist in the browser. Calling it in a Client Component causes a compilation or runtime error. Prisma calls must stay in Server Components, Server Actions, or Route Handlers.",
    },
    {
      id: "prisma-singleton",
      question:
        "Why do we store the Prisma instance on `globalThis` in development?",
      options: [
        "To share the connection between multiple simultaneous users",
        "To avoid creating a new connection on every Next.js hot-reload, which recreates modules",
        "Because Prisma requires it in its official documentation",
        "To access Prisma from client-side code",
      ],
      correctOptionIndex: 1,
      explanation:
        "In development, Next.js reloads modules on every save. Without the singleton, each reload would create a new Prisma instance (and new connections), quickly exhausting the connection pool.",
    },
  ],
  checklist: [
    {
      id: "understand-schema-structure",
      text: "I understand the three blocks of a schema.prisma file: generator, datasource, model.",
    },
    {
      id: "know-scalar-types",
      text: "I know the common scalar types: String, Int, Boolean, DateTime, and what `?` and `[]` mean.",
    },
    {
      id: "understand-field-attributes",
      text: "I can use `@id`, `@default`, `@unique`, `@updatedAt`, and `@@unique`.",
    },
    {
      id: "understand-relations",
      text: "I understand how to declare a one-to-many relation with `@relation` and `onDelete: Cascade`.",
    },
    {
      id: "know-migrate-vs-generate",
      text: "I distinguish `prisma migrate dev` (migration + generation) from `prisma generate` (generation only).",
    },
    {
      id: "understand-singleton",
      text: "I understand why the Prisma singleton is necessary in Next.js during development.",
    },
    {
      id: "know-server-only",
      text: "I know that Prisma must never be called from a Client Component.",
    },
  ],
  resources: [
    "Prisma Documentation — Prisma Schema",
    "Prisma Documentation — Relations",
    "Prisma Documentation — Migrations",
  ],
};
