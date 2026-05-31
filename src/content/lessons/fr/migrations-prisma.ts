import type { LessonContent } from "../types";

export const migrationsPrisma: LessonContent = {
  slug: "migrations-prisma",
  mentalModel:
    "Une migration Prisma est un fichier SQL versionné qui décrit un changement de schéma. `prisma migrate dev` génère et applique la migration en développement. `prisma migrate deploy` applique les migrations en attente en production. Le fichier `schema.prisma` est la source de vérité — Prisma génère le SQL, on ne l'écrit jamais à la main.",
  sections: [
    {
      title: "Le cycle de vie d'une migration",
      body: [
        "Le workflow standard : modifier `schema.prisma` → `prisma migrate dev --name <description>` → Prisma génère le SQL et l'applique à la base de dev.",
        "Prisma crée un fichier `prisma/migrations/<timestamp>_<name>/migration.sql`. Ce fichier est commité dans git — c'est l'historique des changements de schéma.",
        "En production, `prisma migrate deploy` applique toutes les migrations non encore appliquées, dans l'ordre. Jamais `migrate dev` en production.",
      ],
      codeExample: {
        language: "bash",
        code: `# 1. Modifier schema.prisma (ajouter un champ, une table, etc.)

# 2. Générer et appliquer la migration en développement
npx prisma migrate dev --name add_user_bio

# Output :
# ✔ Generated migration 20240115_add_user_bio
# ✔ Applied migration 20240115_add_user_bio
# ✔ Generated Prisma Client

# 3. En production (CI/CD ou au démarrage)
npx prisma migrate deploy

# 4. Vérifier l'état des migrations
npx prisma migrate status`,
      },
    },
    {
      title: "Ajouter un champ — migration non destructive",
      body: [
        "Ajouter un champ nullable ou avec une valeur par défaut est une migration non destructive — les données existantes ne sont pas affectées.",
        "Ajouter un champ `NOT NULL` sans valeur par défaut sur une table avec des données existantes échouera en production. Toujours utiliser une valeur par défaut ou rendre le champ nullable d'abord.",
        "Prisma détecte automatiquement le diff entre le schéma actuel et la base, et génère le SQL minimal nécessaire.",
      ],
      codeExample: {
        language: "prisma",
        code: `// schema.prisma — avant
model User {
  id    String @id @default(cuid())
  email String @unique
  name  String
}

// schema.prisma — après : ajout de bio et avatar
model User {
  id        String  @id @default(cuid())
  email     String  @unique
  name      String
  bio       String? // nullable — pas de problème avec les données existantes
  avatarUrl String  @default("") // valeur par défaut — OK aussi
  createdAt DateTime @default(now())
}

// Générer la migration :
// npx prisma migrate dev --name add_user_bio_avatar`,
      },
    },
    {
      title: "Renommer ou supprimer — migrations destructives",
      body: [
        "Renommer un champ ou une table en changeant juste le nom dans `schema.prisma` est interprété par Prisma comme une suppression + une création — les données sont perdues.",
        "Pour renommer sans perdre de données : créer le nouveau champ, copier les données (dans une migration custom), supprimer l'ancien champ.",
        "Prisma interactif (`migrate dev`) demande confirmation avant d'appliquer une migration destructive.",
      ],
      codeExample: {
        language: "sql",
        code: `-- Migration générée par Prisma pour renommer 'username' → 'displayName'
-- ⚠️ Prisma génère : DROP COLUMN username + ADD COLUMN displayName
-- Les données sont perdues !

-- ✅ Approche correcte : migration en 3 étapes
-- Étape 1 : ajouter le nouveau champ (nullable)
ALTER TABLE "User" ADD COLUMN "displayName" TEXT;

-- Étape 2 : copier les données (dans une migration custom)
UPDATE "User" SET "displayName" = "username";

-- Étape 3 : rendre NOT NULL, supprimer l'ancien
ALTER TABLE "User" ALTER COLUMN "displayName" SET NOT NULL;
ALTER TABLE "User" DROP COLUMN "username";`,
      },
    },
    {
      title: "Migrations custom et seed",
      body: [
        "Pour des opérations que Prisma ne peut pas générer automatiquement (copie de données, triggers), on peut éditer le fichier SQL généré avant de l'appliquer.",
        "`prisma migrate dev --create-only` génère la migration sans l'appliquer — on peut l'éditer, puis `prisma migrate dev` pour l'appliquer.",
        "Le seed (`prisma/seed.ts`) peuple la base avec des données initiales. Il s'exécute avec `prisma db seed` et est indépendant des migrations.",
      ],
      codeExample: {
        language: "bash",
        code: `# Générer sans appliquer — pour éditer le SQL
npx prisma migrate dev --create-only --name backfill_display_names

# Éditer le fichier SQL généré pour ajouter la copie de données
# prisma/migrations/20240115_backfill_display_names/migration.sql

# Appliquer la migration éditée
npx prisma migrate dev

# Réinitialiser la base en dev (ATTENTION : efface toutes les données)
npx prisma migrate reset

# Appliquer les migrations + seed en une commande
npx prisma migrate reset && npx prisma db seed`,
      },
    },
    {
      title: "migrate deploy en production",
      body: [
        "`prisma migrate deploy` applique les migrations en attente sans interactivité — adapté aux CI/CD et aux démarrages de serveur.",
        "Ne jamais utiliser `migrate dev` en production — il peut réinitialiser la base (`migrate reset`) si un conflit est détecté.",
        "Pattern recommandé : lancer `migrate deploy` au démarrage de l'application (dans `package.json` start script ou un entrypoint Docker).",
      ],
      codeExample: {
        language: "json",
        code: `// package.json — lancer les migrations avant le serveur
{
  "scripts": {
    "start": "prisma migrate deploy && next start",
    "build": "prisma generate && next build"
  }
}

// Ou dans un script de déploiement CI/CD
// deploy.sh
// npx prisma migrate deploy
// npx prisma generate
// npm start`,
      },
    },
  ],
  commonMistakes: [
    "Utiliser `migrate dev` en production — il peut réinitialiser la base en cas de conflit de migration.",
    "Renommer un champ directement dans `schema.prisma` sans migration custom — Prisma interprète ça comme une suppression + création, les données sont perdues.",
    "Ne pas commiter les fichiers de migration — l'historique est perdu et les déploiements ne peuvent pas appliquer les changements.",
    "Oublier `prisma generate` après une migration — le client TypeScript ne reflète pas le nouveau schéma.",
    "Modifier manuellement une migration déjà appliquée — cela casse le checksum et bloque les futurs déploiements.",
  ],
  bestPractices: [
    "Nommer les migrations de façon descriptive : `add_user_bio`, `create_post_table`, `add_index_on_email`.",
    "Commiter les fichiers de migration avec le code qui les utilise — toujours en cohérence.",
    "Tester les migrations destructives en staging avant la production.",
    "Ajouter `prisma migrate deploy` dans le script de démarrage en production.",
    "Ne jamais modifier manuellement un fichier de migration déjà appliqué.",
  ],
  exercise: {
    prompt:
      "Ajoute un champ `bio` (String, nullable) et `website` (String, nullable) au modèle `User` dans `schema.prisma`. Génère la migration avec `prisma migrate dev --name add_user_profile_fields`. Vérifie que la migration est créée dans `prisma/migrations/`. Puis ajoute ces champs dans le seed pour l'utilisateur de test.",
    correction: [
      "Ajouter `bio String?` et `website String?` au modèle `User` dans `schema.prisma`.",
      "Lancer `npx prisma migrate dev --name add_user_profile_fields`.",
      "Vérifier le fichier SQL généré dans `prisma/migrations/`.",
      "Dans `prisma/seed.ts`, ajouter `bio: 'Développeur Next.js'` et `website: 'https://...'` dans l'upsert utilisateur.",
      "Lancer `npx prisma db seed` pour appliquer le seed.",
    ],
  },
  quiz: [
    {
      id: "migrate-dev-vs-deploy",
      question: "Quelle commande utiliser pour appliquer les migrations en production ?",
      options: [
        "`prisma migrate dev` — c'est la commande standard",
        "`prisma migrate deploy` — non-interactive, adapté aux environnements de production",
        "`prisma db push` — applique le schéma sans créer de migration",
        "`prisma generate` — génère le client et applique les migrations",
      ],
      correctOptionIndex: 1,
      explanation:
        "`prisma migrate deploy` applique les migrations en attente de façon non-interactive, sans risque de réinitialisation. `migrate dev` est interactif et peut proposer `migrate reset` si un conflit est détecté — dangereux en production où les données doivent être préservées.",
    },
    {
      id: "rename-field",
      question:
        "Comment renommer le champ `username` en `displayName` dans Prisma sans perdre les données ?",
      options: [
        "Changer `username` en `displayName` dans `schema.prisma` — Prisma gère le renommage automatiquement",
        "Ajouter `displayName`, copier les données manuellement dans le SQL de migration, supprimer `username`",
        "Utiliser `prisma migrate rename` — commande dédiée au renommage",
        "Supprimer le modèle et le recréer — les données sont restaurées depuis le seed",
      ],
      correctOptionIndex: 1,
      explanation:
        "Prisma n'a pas de commande de renommage — il interprète tout changement de nom comme une suppression + création. Pour renommer sans perdre de données : 1) créer le nouveau champ nullable, 2) copier les données dans le SQL de migration custom (`UPDATE ... SET displayName = username`), 3) rendre NOT NULL et supprimer l'ancien champ.",
    },
    {
      id: "migration-commit",
      question: "Faut-il commiter les fichiers de migration dans git ?",
      options: [
        "Non — ils sont régénérés automatiquement à chaque déploiement",
        "Oui — ils sont l'historique versionné du schéma et nécessaires pour `migrate deploy` en production",
        "Uniquement les migrations de production, pas celles de développement",
        "Non — seul `schema.prisma` doit être commité",
      ],
      correctOptionIndex: 1,
      explanation:
        "`prisma migrate deploy` s'appuie sur les fichiers de migration présents dans `prisma/migrations/` pour savoir quelles migrations appliquer. Sans eux, les déploiements ne peuvent pas mettre à jour la base. Les fichiers de migration sont l'historique du schéma — ils doivent être commités avec le code.",
    },
  ],
  checklist: [
    {
      id: "know-migrate-dev",
      text: "J'utilise `prisma migrate dev --name <description>` pour générer et appliquer les migrations en développement.",
    },
    {
      id: "know-migrate-deploy",
      text: "J'utilise `prisma migrate deploy` en production — jamais `migrate dev`.",
    },
    {
      id: "know-destructive",
      text: "Je sais qu'un renommage dans schema.prisma = suppression + création — je gère ça avec une migration custom.",
    },
    {
      id: "know-commit-migrations",
      text: "Je commite les fichiers de migration dans git avec le code qui les utilise.",
    },
    {
      id: "know-generate",
      text: "Je lance `prisma generate` après chaque changement de schéma pour mettre à jour le client TypeScript.",
    },
  ],
};
