import type { LessonContent } from "../types";

export const requetesPrisma: LessonContent = {
  slug: "requetes-prisma",
  mentalModel:
    "Le client Prisma expose des méthodes typées sur chaque modèle (`prisma.user`, `prisma.lesson`...). Ces méthodes retournent exactement les champs que tu demandes — pas un objet SQL générique. `include` charge les relations ; `select` restreint les colonnes.",
  sections: [
    {
      title: "Lire des données — findMany et findUnique",
      body: [
        "`findMany` retourne un tableau de tous les enregistrements qui correspondent aux critères. Sans argument, il retourne tout.",
        "`findUnique` cherche un enregistrement par un champ `@unique` ou `@id`. Il retourne `null` si rien n'est trouvé — à vérifier avant d'utiliser le résultat.",
        "`findFirst` est comme `findMany` mais ne retourne que le premier résultat. Utile quand on ne veut pas d'erreur sur un champ non-unique.",
      ],
      codeExample: {
        language: "ts",
        code: `import { prisma } from "@/lib/prisma"

// Tous les modules triés par position
const modules = await prisma.module.findMany({
  orderBy: { position: "asc" },
})

// Un utilisateur par email
const user = await prisma.user.findUnique({
  where: { email: "alice@example.com" },
})

if (!user) {
  // toujours vérifier le null
  throw new Error("Utilisateur introuvable")
}`,
      },
    },
    {
      title: "Filtrer avec where",
      body: [
        "`where` accepte un objet qui filtre sur les champs du modèle. Pour les champs scalaires : égalité directe ou opérateurs comme `contains`, `startsWith`, `gt`, `lt`, `in`, `not`.",
        "On peut combiner plusieurs conditions avec `AND`, `OR`, `NOT` implicites (objet multi-champs = AND) ou explicites.",
      ],
      codeExample: {
        language: "ts",
        code: `// Leçons du module "prisma", position >= 2
const lessons = await prisma.lesson.findMany({
  where: {
    module: { slug: "prisma" },
    position: { gte: 2 },
  },
  orderBy: { position: "asc" },
})

// Utilisateurs dont l'email contient "example.com"
const users = await prisma.user.findMany({
  where: {
    email: { contains: "example.com" },
  },
})`,
      },
    },
    {
      title: "Charger les relations avec include",
      body: [
        "`include` charge les relations déclarées dans le schéma. Le type de retour change automatiquement pour inclure les données liées.",
        "On peut imbriquer des `include` pour charger des relations de relations. Attention à ne pas charger trop de niveaux — chaque niveau = une requête SQL supplémentaire.",
        "`include` et `select` ne peuvent pas être utilisés ensemble au même niveau.",
      ],
      codeExample: {
        language: "ts",
        code: `// Module avec ses leçons
const moduleWithLessons = await prisma.module.findUnique({
  where: { slug: "prisma" },
  include: { lessons: { orderBy: { position: "asc" } } },
})

// Leçon avec son module et les progressions de l'utilisateur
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
      title: "Restreindre les colonnes avec select",
      body: [
        "`select` spécifie exactement les champs à retourner. Utile pour éviter de charger des colonnes lourdes inutiles (ex. `image` ou `content`).",
        "Le type de retour de Prisma s'adapte automatiquement — TypeScript sait exactement quels champs sont présents.",
        "On peut utiliser `select` sur les relations aussi, pour ne charger que certains champs des objets liés.",
      ],
      codeExample: {
        language: "ts",
        code: `// Uniquement id et email des utilisateurs
const users = await prisma.user.findMany({
  select: { id: true, email: true },
})
// Type : { id: string, email: string | null }[]

// Module avec seulement le slug et le titre de ses leçons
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
      title: "Créer, modifier, supprimer",
      body: [
        "`create` insère un nouvel enregistrement. Les champs avec `@default` sont optionnels — Prisma les gère.",
        "`update` modifie un enregistrement existant identifié par `where`. Il ne crée pas d'enregistrement s'il n'existe pas.",
        "`upsert` crée l'enregistrement s'il n'existe pas, le met à jour sinon. Pratique pour les patterns \"trouver ou créer\".",
        "`delete` supprime par clé unique. `deleteMany` supprime plusieurs enregistrements selon un filtre.",
      ],
      codeExample: {
        language: "ts",
        code: `// Créer une note personnelle
const note = await prisma.personalNote.create({
  data: {
    userId: session.user.id,
    lessonSlug: "schema-et-modeles",
    content: "Penser à relire les migrations",
  },
})

// Upsert : créer ou mettre à jour la progression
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

// Supprimer un favori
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
        "Une transaction garantit que toutes les opérations réussissent ensemble, ou qu'aucune n'est appliquée. Utile quand plusieurs mutations doivent rester cohérentes.",
        "`prisma.$transaction([...])` reçoit un tableau de requêtes Prisma. Si l'une échoue, tout est annulé.",
        "Pour des transactions plus complexes (conditions, boucles), utiliser la forme interactive `prisma.$transaction(async (tx) => { ... })`.",
      ],
      codeExample: {
        language: "ts",
        code: `// Deux opérations atomiques
await prisma.$transaction([
  prisma.userProgress.upsert({ /* ... */ }),
  prisma.quizAttempt.create({ /* ... */ }),
])

// Transaction interactive avec logique conditionnelle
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
    "Ne pas vérifier le `null` retourné par `findUnique` — accéder à `.id` sur `null` provoque une erreur runtime.",
    "Utiliser `include` et `select` ensemble au même niveau — Prisma interdit cette combinaison.",
    "Charger trop de niveaux d'`include` imbriqués — chaque niveau peut multiplier les requêtes SQL (problème N+1).",
    "Oublier l'`await` sur une requête Prisma — la promesse non résolue ne contient pas les données.",
    "Utiliser `update` à la place d'`upsert` quand l'enregistrement n'existe pas encore — `update` lance une erreur si `where` ne trouve rien.",
  ],
  bestPractices: [
    "Utiliser `select` pour les lectures dans les listes — ne charger que ce qui est affiché.",
    "Utiliser `include` pour les lectures de détail — charger les relations nécessaires en une requête.",
    "Mettre les requêtes Prisma dans `src/services/` pour les lectures, `src/actions/` pour les mutations.",
    "Utiliser les transactions pour toute séquence de mutations qui doit rester atomique.",
    "Typer explicitement le retour des Server Actions — même si Prisma infère bien, ça facilite la maintenance.",
  ],
  whenToUse: [
    "Pour toute lecture ou écriture en base dans un Server Component ou une Server Action.",
    "Quand on a besoin de filtres, de tris ou de jointures — l'API Prisma couvre la majorité des cas sans SQL.",
  ],
  whenToAvoid: [
    "Pour des requêtes SQL complexes avec des agrégations avancées — préférer `$queryRaw` avec du SQL typé.",
    "Dans des Client Components — passer par une Server Action ou un Route Handler.",
  ],
  exercise: {
    prompt:
      "Dans `src/services/`, crée une fonction `getModuleWithLessons(slug: string)` qui retourne le module correspondant au slug avec ses leçons triées par position. Utilise `select` pour ne retourner que `title`, `description` et pour les leçons `slug`, `title`, `summary`, `position`. Retourne `null` si le module n'existe pas.",
    correction: [
      "Importer `prisma` depuis `@/lib/prisma`.",
      "Appeler `prisma.module.findUnique({ where: { slug }, select: { title: true, description: true, lessons: { select: { slug: true, title: true, summary: true, position: true }, orderBy: { position: 'asc' } } } })`.",
      "Retourner directement le résultat — `findUnique` retourne `null` si aucun module ne correspond.",
      "Typer le retour avec `Awaited<ReturnType<typeof getModuleWithLessons>>` si nécessaire.",
    ],
  },
  quiz: [
    {
      id: "findunique-null",
      question:
        "Que retourne `prisma.user.findUnique({ where: { email: 'inconnu@example.com' } })` si aucun utilisateur n'existe avec cet email ?",
      options: [
        "Une erreur est levée automatiquement",
        "`undefined`",
        "`null`",
        "Un tableau vide `[]`",
      ],
      correctOptionIndex: 2,
      explanation:
        "`findUnique` retourne `null` (et non `undefined` ni une erreur) quand aucun enregistrement ne correspond. C'est pourquoi il faut toujours tester la valeur de retour avant de l'utiliser.",
    },
    {
      id: "include-vs-select",
      question:
        "Quelle est la différence principale entre `include` et `select` dans une requête Prisma ?",
      options: [
        "`include` charge des colonnes supplémentaires, `select` charge des relations",
        "`include` charge les relations définies dans le schéma. `select` choisit exactement les champs scalaires et/ou relations à retourner",
        "Ils sont équivalents — `include` est l'ancienne syntaxe",
        "`select` est plus rapide car il envoie moins de données réseau",
      ],
      correctOptionIndex: 1,
      explanation:
        "`include: { lessons: true }` charge la relation `lessons` en plus de tous les champs scalaires du modèle. `select` restreint précisément les champs retournés — scalaires et/ou relations. Les deux ne peuvent pas être combinés au même niveau.",
    },
    {
      id: "upsert-vs-update",
      question:
        "Quand faut-il utiliser `upsert` plutôt que `update` dans une Server Action ?",
      options: [
        "Quand on veut mettre à jour plusieurs enregistrements à la fois",
        "Quand l'enregistrement peut ne pas encore exister — `upsert` crée ou met à jour selon l'existence",
        "`upsert` est toujours préférable à `update` pour les performances",
        "Quand on veut éviter les doublons dans une table",
      ],
      correctOptionIndex: 1,
      explanation:
        "`update` lève une erreur si l'enregistrement ciblé n'existe pas. `upsert` gère les deux cas : il crée l'enregistrement s'il est absent, ou le met à jour s'il existe déjà. Idéal pour des progressions ou des favoris qui peuvent ne pas encore exister.",
    },
    {
      id: "transaction-use-case",
      question:
        "Dans quel cas est-il indispensable d'utiliser une transaction Prisma ?",
      options: [
        "Pour toute requête `findMany` qui retourne plus de 100 résultats",
        "Quand plusieurs mutations doivent réussir ou échouer ensemble pour rester cohérentes",
        "Pour toutes les opérations `create` et `update` sans exception",
        "Uniquement quand on utilise `$queryRaw` avec du SQL brut",
      ],
      correctOptionIndex: 1,
      explanation:
        "Une transaction est nécessaire quand l'atomicité est requise : si la première mutation réussit mais la deuxième échoue, la base serait dans un état incohérent. La transaction garantit le tout-ou-rien.",
    },
  ],
  checklist: [
    {
      id: "know-findmany-findunique",
      text: "Je sais utiliser `findMany` et `findUnique`, et je vérifie toujours le `null` de `findUnique`.",
    },
    {
      id: "know-where-filters",
      text: "Je sais filtrer avec `where` en utilisant des opérateurs (`contains`, `gte`, `in`...).",
    },
    {
      id: "know-include",
      text: "Je sais charger des relations avec `include` et imbriquer des critères dans les relations.",
    },
    {
      id: "know-select",
      text: "Je sais restreindre les colonnes retournées avec `select` pour optimiser les lectures.",
    },
    {
      id: "know-create-update-upsert",
      text: "Je distingue `create`, `update` et `upsert` et je sais choisir le bon selon le contexte.",
    },
    {
      id: "know-transactions",
      text: "Je sais utiliser `$transaction` pour rendre plusieurs mutations atomiques.",
    },
  ],
  resources: [
    "Documentation Prisma — CRUD",
    "Documentation Prisma — Filtering and sorting",
    "Documentation Prisma — Select fields",
    "Documentation Prisma — Transactions",
  ],
};
