import type { LessonContent } from "../types";

export const schemaEtModeles: LessonContent = {
  slug: "schema-et-modeles",
  mentalModel:
    "Le fichier `schema.prisma` est la source de vérité de ta base de données. Chaque modèle devient une table, chaque champ devient une colonne, et Prisma génère automatiquement un client TypeScript entièrement typé à partir de cette déclaration.",
  sections: [
    {
      title: "La structure d'un fichier schema.prisma",
      body: [
        "Un fichier `schema.prisma` contient trois blocs principaux : le `generator` (qui dit à Prisma quoi générer), la `datasource` (la connexion à la base), et les `model` (la structure des données).",
        "Dans ce projet, le générateur produit un client TypeScript dans `src/generated/prisma/`. La datasource pointe vers une base PostgreSQL configurée dans `prisma.config.ts`.",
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
      title: "Types scalaires courants",
      body: [
        "Prisma propose ses propres types scalaires, indépendants du dialecte SQL : `String`, `Int`, `Float`, `Boolean`, `DateTime`, `Json`, `Bytes`.",
        "Un `?` après le type rend le champ optionnel (nullable en base). Un `[]` déclare une relation one-to-many, pas un tableau SQL.",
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
      title: "Attributs de champ",
      body: [
        "`@id` — clé primaire. `@default(...)` — valeur par défaut. `@unique` — contrainte d'unicité. `@updatedAt` — mis à jour automatiquement par Prisma à chaque modification.",
        "`cuid()` et `uuid()` sont des helpers Prisma pour générer des identifiants uniques côté application (pas en base).",
        "Les attributs de modèle `@@unique([...])` et `@@index([...])` s'appliquent à plusieurs colonnes.",
      ],
      codeExample: {
        language: "prisma",
        code: `model UserProgress {
  id          String    @id @default(cuid())
  userId      String
  lessonId    String
  completedAt DateTime?

  @@unique([userId, lessonId])  // contrainte composite
}`,
      },
    },
    {
      title: "Relations entre modèles",
      body: [
        "Une relation Prisma implique toujours deux côtés : le côté qui porte la clé étrangère (avec `@relation`) et le côté opposé (avec `[]` pour une liste).",
        "Prisma infère automatiquement la plupart des relations, mais `@relation(fields: [...], references: [...])` est obligatoire dès qu'il y a ambiguïté.",
        "`onDelete: Cascade` indique que la suppression du parent supprime aussi les enfants — essentiel pour garder la cohérence des données.",
      ],
      codeExample: {
        language: "prisma",
        code: `model Module {
  id      String   @id @default(cuid())
  slug    String   @unique
  lessons Lesson[]         // relation one-to-many (côté "un")
}

model Lesson {
  id       String @id @default(cuid())
  moduleId String
  slug     String @unique
  module   Module @relation(fields: [moduleId], references: [id], onDelete: Cascade)
  // moduleId est la FK — côté "many"
}`,
      },
    },
    {
      title: "Migrations : du schéma à la base",
      body: [
        "Après toute modification du schéma, deux commandes sont indispensables.",
        "`npx prisma migrate dev --name <nom>` crée un fichier SQL dans `prisma/migrations/`, l'applique à la base de développement et régénère le client.",
        "`npx prisma generate` régénère uniquement le client TypeScript sans toucher à la base — utile après un `git pull` qui a modifié le schéma.",
        "Ne jamais modifier les fichiers de migration générés à la main — ils servent de journal d'audit. Si une migration est incorrecte, en créer une nouvelle pour corriger.",
      ],
      codeExample: {
        language: "bash",
        code: `# Après avoir modifié schema.prisma :
npx prisma migrate dev --name add_user_role

# Régénérer le client sans migrer (ex. après git pull)
npx prisma generate

# Insérer des données de test
npx prisma db seed`,
      },
    },
    {
      title: "Le singleton Prisma dans Next.js",
      body: [
        "En développement, le hot-reload de Next.js recrée les modules à chaque sauvegarde. Sans précaution, chaque rechargement ouvrirait une nouvelle connexion Prisma, épuisant rapidement le pool.",
        "La solution : stocker l'instance Prisma sur `globalThis` en développement pour la réutiliser entre les rechargements.",
        "Ne jamais importer depuis `@prisma/client` — toujours depuis `@/generated/prisma/client` (chemin configuré dans ce projet).",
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
    "Oublier de lancer `prisma generate` après un `git pull` — le client TypeScript est désynchronisé du schéma.",
    "Importer depuis `@prisma/client` au lieu de `@/generated/prisma/client` — ça plante en Prisma 7 avec un générateur custom.",
    "Appeler Prisma directement dans un Client Component — Prisma est un client Node.js, il ne peut pas tourner dans le navigateur.",
    "Modifier un fichier de migration généré à la main — cela casse le journal de migrations et peut corrompre la base.",
    "Oublier `onDelete: Cascade` sur une relation — la suppression du parent échoue si des enfants existent.",
  ],
  bestPractices: [
    "Utiliser `cuid()` pour les IDs — ils sont plus courts et URL-safe que les UUID.",
    "Toujours ajouter `createdAt` et `updatedAt` sur les modèles qui stockent des données utilisateur.",
    "Nommer les migrations de façon descriptive : `add_user_role`, `add_quiz_attempt` plutôt que `migration_1`.",
    "Préfixer les noms de modèle en PascalCase, les champs en camelCase — Prisma génère les colonnes SQL en snake_case automatiquement.",
    "Utiliser `@@unique` et `@@index` pour les requêtes fréquentes — ça évite des full table scans.",
  ],
  whenToUse: [
    "Dès qu'on ajoute une nouvelle entité à l'application (nouveau modèle).",
    "Quand on change la structure d'une table existante (nouveau champ, nouvelle contrainte).",
    "Quand on veut régénérer les types TypeScript après un changement de schéma.",
  ],
  whenToAvoid: [
    "Prisma ne doit jamais être appelé dans un Client Component ni dans un fichier marqué `\"use client\"`.",
    "Ne pas utiliser Prisma pour des requêtes analytiques complexes sur de gros volumes — préférer du SQL brut avec `$queryRaw`.",
  ],
  exercise: {
    prompt:
      "Dans `prisma/schema.prisma`, ajoute un modèle `Tag` avec les champs `id` (cuid), `name` (unique), `createdAt`. Crée ensuite une relation many-to-many entre `Tag` et `Lesson` via une table de jointure implicite. Génère le client.",
    correction: [
      "Ajouter `model Tag { id String @id @default(cuid()); name String @unique; lessons Lesson[]; createdAt DateTime @default(now()) }`.",
      "Ajouter `tags Tag[]` dans le modèle `Lesson` — Prisma gère automatiquement la table de jointure implicite pour les many-to-many.",
      "Lancer `npx prisma migrate dev --name add_tag_model`.",
      "Vérifier que le client est régénéré (message \"Generated Prisma Client\").",
    ],
  },
  quiz: [
    {
      id: "prisma-schema-source-verite",
      question:
        "Quel est le rôle principal du fichier `schema.prisma` dans un projet Prisma ?",
      options: [
        "Stocker les données de configuration de l'application",
        "Déclarer la structure de la base de données — modèles, champs, relations — dont Prisma génère le client TypeScript",
        "Définir les variables d'environnement nécessaires à la connexion",
        "Contenir les requêtes SQL brutes à exécuter lors du déploiement",
      ],
      correctOptionIndex: 1,
      explanation:
        "`schema.prisma` est la source de vérité. Il décrit la structure des données et Prisma en déduit à la fois les migrations SQL et le client TypeScript typé.",
    },
    {
      id: "prisma-generate-vs-migrate",
      question:
        "Quelle est la différence entre `prisma generate` et `prisma migrate dev` ?",
      options: [
        "Ils font la même chose — `generate` est juste plus rapide",
        "`migrate dev` crée et applique une migration SQL + régénère le client. `generate` régénère uniquement le client TypeScript sans toucher à la base",
        "`generate` applique les migrations, `migrate dev` crée le fichier SQL sans l'appliquer",
        "`migrate dev` ne fonctionne qu'en production",
      ],
      correctOptionIndex: 1,
      explanation:
        "`prisma migrate dev` fait deux choses : créer le fichier SQL de migration et l'appliquer à la base, puis régénérer le client. `prisma generate` ne fait que régénérer le client — utile après un `git pull` où le schéma a changé mais la base est déjà à jour.",
    },
    {
      id: "prisma-client-component",
      question: "Peut-on appeler Prisma directement dans un Client Component ?",
      options: [
        "Oui, si on utilise `useEffect` pour éviter le SSR",
        "Oui, via `import { prisma } from '@/lib/prisma'`",
        "Non — Prisma est un client Node.js, il ne peut pas s'exécuter dans le navigateur",
        "Oui, mais seulement pour des lectures, jamais pour des écritures",
      ],
      correctOptionIndex: 2,
      explanation:
        "Prisma utilise des modules Node.js natifs qui n'existent pas dans le navigateur. L'appeler dans un Client Component provoque une erreur à la compilation ou à l'exécution. Les appels Prisma doivent rester dans des Server Components, Server Actions ou Route Handlers.",
    },
    {
      id: "prisma-singleton",
      question:
        "Pourquoi stocke-t-on l'instance Prisma sur `globalThis` en développement ?",
      options: [
        "Pour partager la connexion entre plusieurs utilisateurs simultanés",
        "Pour éviter de créer une nouvelle connexion à chaque hot-reload de Next.js, qui recréerait les modules",
        "Parce que Prisma l'exige dans sa documentation officielle",
        "Pour pouvoir accéder à Prisma depuis le code client",
      ],
      correctOptionIndex: 1,
      explanation:
        "En développement, Next.js recharge les modules à chaque sauvegarde. Sans le singleton, chaque rechargement créerait une nouvelle instance Prisma (et de nouvelles connexions), épuisant rapidement le pool de connexions.",
    },
  ],
  checklist: [
    {
      id: "understand-schema-structure",
      text: "Je comprends les trois blocs d'un fichier schema.prisma : generator, datasource, model.",
    },
    {
      id: "know-scalar-types",
      text: "Je connais les types scalaires courants : String, Int, Boolean, DateTime, et la signification de `?` et `[]`.",
    },
    {
      id: "understand-field-attributes",
      text: "Je sais utiliser `@id`, `@default`, `@unique`, `@updatedAt` et `@@unique`.",
    },
    {
      id: "understand-relations",
      text: "Je comprends comment déclarer une relation one-to-many avec `@relation` et `onDelete: Cascade`.",
    },
    {
      id: "know-migrate-vs-generate",
      text: "Je distingue `prisma migrate dev` (migration + génération) de `prisma generate` (génération seule).",
    },
    {
      id: "understand-singleton",
      text: "Je comprends pourquoi le singleton Prisma est nécessaire dans Next.js en développement.",
    },
    {
      id: "know-server-only",
      text: "Je sais que Prisma ne doit jamais être appelé depuis un Client Component.",
    },
  ],
  resources: [
    "Documentation Prisma — Prisma Schema",
    "Documentation Prisma — Relations",
    "Documentation Prisma — Migrations",
  ],
};
