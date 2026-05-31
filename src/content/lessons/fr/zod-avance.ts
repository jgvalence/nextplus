import type { LessonContent } from "../types";

export const zodAvance: LessonContent = {
  slug: "zod-avance",
  mentalModel:
    "`z.infer<typeof schema>` extrait le type TypeScript de la valeur **après** toutes les transformations — c'est le type de `result.data`. Pour les schémas avec `.transform()`, `z.input<typeof schema>` extrait le type de la valeur **avant** transformation. Les schémas Zod composables (`z.discriminatedUnion`, `z.intersection`, `.merge()`) permettent de modéliser des structures complexes sans répétition.",
  sections: [
    {
      title: "z.infer vs z.input — avant et après transformation",
      body: [
        "`z.infer<typeof schema>` est le type de la valeur **après** parsing et transformations. C'est ce que retourne `parse()` et `result.data` dans `safeParse()`.",
        "`z.input<typeof schema>` est le type de la valeur **avant** parsing — ce qu'on passe à `parse()`. Sans transformation, les deux sont identiques.",
        "Utilité pratique : quand un schéma transforme des strings en dates ou en numbers, `z.input` décrit ce que le formulaire envoie, `z.infer` décrit ce qu'on manipule dans le code.",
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

// z.input décrit le FormData, z.infer décrit l'objet métier
function processForm(raw: z.input<typeof userSchema>): User {
  return userSchema.parse(raw)
}`,
      },
    },
    {
      title: "Composition — partial, pick, omit, extend",
      body: [
        "Zod propose des méthodes de composition pour dériver des schémas à partir d'autres, sans répétition.",
        "`.partial()` rend tous les champs optionnels — utile pour les schémas de mise à jour (PATCH) où on ne veut modifier qu'une partie.",
        "`.pick({ field: true })` garde seulement les champs listés. `.omit({ field: true })` les retire. `.extend({ field: schema })` ajoute de nouveaux champs.",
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

// Création — sans id ni createdAt (générés côté serveur)
const createUserSchema = userSchema.omit({ id: true, createdAt: true })
type CreateUserData = z.infer<typeof createUserSchema>
// { name: string; email: string; role: 'admin' | 'user' }

// Mise à jour — tous les champs optionnels sauf l'id
const updateUserSchema = userSchema
  .omit({ id: true, createdAt: true })
  .partial()
type UpdateUserData = z.infer<typeof updateUserSchema>
// { name?: string; email?: string; role?: 'admin' | 'user' }

// Extension — ajouter un champ à un schéma existant
const userWithPasswordSchema = createUserSchema.extend({
  password: z.string().min(8),
})

// Merge — fusionner deux schémas
const addressSchema = z.object({ city: z.string(), zip: z.string() })
const userWithAddressSchema = createUserSchema.merge(addressSchema)`,
      },
    },
    {
      title: "discriminatedUnion — unions avec discriminant",
      body: [
        "`z.discriminatedUnion('field', [...])` valide un objet dont la forme dépend d'un champ discriminant. Plus performant et plus clair que `z.union()` pour les objets polymorphes.",
        "Zod regarde d'abord la valeur du champ discriminant (`type`, `kind`, `status`) pour choisir le schéma approprié — pas besoin d'essayer tous les variants.",
        "TypeScript infère correctement le type narrow selon la valeur du discriminant.",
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
    // TypeScript sait que notif.to, notif.subject, notif.body existent
    sendEmail(notif.to, notif.subject, notif.body)
  }
}`,
      },
    },
    {
      title: "Messages d'erreur personnalisés et i18n",
      body: [
        "Chaque méthode de validation accepte un message personnalisé : string simple ou objet `{ message }`. Pour certains types, on peut distinguer `required_error` (valeur absente) et `invalid_type_error` (mauvais type).",
        "Pour l'internationalisation, Zod permet de personnaliser la fonction de message d'erreur globalement avec `z.setErrorMap()`.",
        "Les messages sont dans le schéma, pas dans les composants — ils sont réutilisables côté client (RHF) et serveur (Server Action).",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

// Messages par type d'erreur sur un champ
const nameSchema = z.string({
  required_error: "Le nom est requis",
  invalid_type_error: "Le nom doit être une chaîne de caractères",
}).min(2, "Le nom doit contenir au moins 2 caractères")
  .max(50, "Le nom ne peut pas dépasser 50 caractères")

// Personnalisation globale des messages (i18n)
import { ZodErrorMap, ZodIssueCode } from "zod"

const frenchErrorMap: ZodErrorMap = (issue, ctx) => {
  if (issue.code === ZodIssueCode.too_small) {
    return { message: \`Minimum \${issue.minimum} caractères requis\` }
  }
  if (issue.code === ZodIssueCode.invalid_string && issue.validation === "email") {
    return { message: "Adresse email invalide" }
  }
  return { message: ctx.defaultError }
}

z.setErrorMap(frenchErrorMap)`,
      },
    },
    {
      title: "Schémas récursifs et z.lazy",
      body: [
        "`z.lazy(() => schema)` permet de définir des schémas récursifs — un objet qui peut contenir des objets du même type (arbre, commentaires imbriqués).",
        "On doit fournir le type TypeScript explicitement, car TypeScript ne peut pas inférer les types récursifs automatiquement.",
        "Les schémas récursifs sont moins courants mais indispensables pour les structures de données arborescentes.",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

// Type récursif : catégorie avec sous-catégories
type Category = {
  id: string
  name: string
  children: Category[]
}

const categorySchema: z.ZodType<Category> = z.lazy(() =>
  z.object({
    id: z.string().cuid(),
    name: z.string().min(1),
    children: z.array(categorySchema), // récursif
  })
)

// Commentaire avec réponses imbriquées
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
    "Utiliser `z.infer` quand le schéma a des transformations et s'attendre à avoir le type d'entrée — `z.infer` donne le type de **sortie**. Utiliser `z.input` pour le type d'entrée.",
    "Répéter les champs communs dans plusieurs schémas au lieu de dériver avec `.omit()`, `.pick()`, `.extend()` — les schémas divergent alors silencieusement.",
    "Utiliser `z.union()` pour des objets avec un champ discriminant — `z.discriminatedUnion()` est plus performant et produit de meilleurs messages d'erreur.",
    "Oublier d'annoter le type TypeScript pour les schémas récursifs — `z.lazy()` requiert une annotation explicite `z.ZodType<T>`.",
  ],
  bestPractices: [
    "Définir un schéma de base (`baseSchema`) et dériver les variantes (`createSchema`, `updateSchema`) avec `.omit()`, `.partial()`, `.extend()`.",
    "Exporter à la fois le schéma et le type inféré : `export const userSchema = ...` + `export type User = z.infer<typeof userSchema>`.",
    "Pour les formulaires, exporter aussi `z.input<typeof schema>` si le schéma a des coercions — le formulaire utilise `Input`, la Server Action retourne `Infer`.",
    "Centraliser les messages d'erreur dans une `errorMap` si l'app supporte plusieurs langues.",
  ],
  exercise: {
    prompt:
      "Crée un schéma `apiResponseSchema` générique pour envelopper n'importe quelle réponse d'API. Il doit avoir la forme `{ success: true, data: T } | { success: false, error: string, code: number }`. Utilise `z.discriminatedUnion('success', [...])`. Crée ensuite `userListResponseSchema` en passant `z.array(userSchema)` comme type de `data`. Exporte les types inférés `ApiResponse<T>` et `UserListResponse`.",
    correction: [
      "Créer `const apiResponseSchema = <T extends z.ZodType>(dataSchema: T) => z.discriminatedUnion('success', [z.object({ success: z.literal(true), data: dataSchema }), z.object({ success: z.literal(false), error: z.string(), code: z.number().int() })])`.",
      "Créer `const userListResponseSchema = apiResponseSchema(z.array(userSchema))`.",
      "Exporter `type UserListResponse = z.infer<typeof userListResponseSchema>`.",
    ],
  },
  quiz: [
    {
      id: "infer-vs-input",
      question:
        "Un schéma a `age: z.coerce.number()`. Quel est le type de `age` dans `z.infer<typeof schema>` vs `z.input<typeof schema>` ?",
      options: [
        "`z.infer` → `string`, `z.input` → `number`",
        "`z.infer` → `number`, `z.input` → `string | number | boolean | null | undefined`",
        "Les deux sont `number`",
        "Les deux sont `string`",
      ],
      correctOptionIndex: 1,
      explanation:
        "`z.coerce.number()` accepte n'importe quelle valeur en entrée (string, boolean, null...) et la convertit en number. `z.input` reflète ce que le schéma accepte en entrée (large). `z.infer` reflète ce qu'il retourne après parsing (number). C'est pour ça qu'on utilise `z.input` pour typer les données brutes de formulaire.",
    },
    {
      id: "discriminated-union",
      question: "Pourquoi préférer `z.discriminatedUnion()` à `z.union()` pour des objets avec un champ `type` ?",
      options: [
        "`z.discriminatedUnion()` est plus court à écrire",
        "`z.discriminatedUnion()` regarde d'abord le champ discriminant pour choisir le schéma — plus performant et meilleurs messages d'erreur",
        "`z.union()` ne supporte pas les objets",
        "`z.discriminatedUnion()` supporte TypeScript strict, `z.union()` non",
      ],
      correctOptionIndex: 1,
      explanation:
        "`z.union()` essaie chaque variant dans l'ordre — si aucun ne correspond, l'erreur liste tous les variants. `z.discriminatedUnion()` lit d'abord le champ discriminant (ex: `type: 'email'`), va directement au bon schéma, et retourne un message d'erreur précis. Beaucoup plus performant sur des unions larges.",
    },
    {
      id: "partial-usage",
      question: "On a un schéma `userSchema` pour la création. Comment créer un schéma pour la mise à jour (PATCH) où tous les champs sont optionnels ?",
      options: [
        "`userSchema.optional()`",
        "`userSchema.partial()` — rend chaque champ optionnel",
        "`z.partial(userSchema)`",
        "Redéclarer le schéma avec tous les champs en `.optional()`",
      ],
      correctOptionIndex: 1,
      explanation:
        "`.partial()` appliqué à un schéma objet rend tous ses champs optionnels — équivalent à mettre `.optional()` sur chaque champ individuellement. C'est le pattern idiomatique pour les endpoints PATCH. On peut aussi faire `.partial({ name: true })` pour ne rendre optionnels que certains champs.",
    },
  ],
  checklist: [
    {
      id: "know-infer-vs-input",
      text: "Je sais que `z.infer` donne le type après parsing et `z.input` le type avant — utile quand le schéma a des coercions.",
    },
    {
      id: "know-composition",
      text: "Je dérive mes schémas avec `.omit()`, `.pick()`, `.partial()`, `.extend()` plutôt que de les réécrire.",
    },
    {
      id: "know-discriminated-union",
      text: "J'utilise `z.discriminatedUnion()` pour les objets polymorphes avec un champ discriminant.",
    },
    {
      id: "know-error-messages",
      text: "Je personnalise les messages d'erreur directement dans le schéma, pas dans les composants.",
    },
  ],
};
