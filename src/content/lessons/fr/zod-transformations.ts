import type { LessonContent } from "../types";

export const zodTransformations: LessonContent = {
  slug: "zod-transformations",
  mentalModel:
    "`.transform(fn)` convertit la valeur **après** validation — le type de sortie peut être différent du type d'entrée. `.refine(fn, msg)` ajoute une règle de validation **sur la valeur déjà validée** — la condition doit retourner `true`. `.superRefine(fn)` donne accès au contexte d'erreur complet pour des validations croisées entre champs.",
  sections: [
    {
      title: "transform — convertir après validation",
      body: [
        "`.transform(fn)` prend la valeur validée et retourne une nouvelle valeur, potentiellement d'un type différent. La transformation s'exécute **après** que Zod a vérifié le type de base.",
        "Cas d'usage typique : convertir une string en nombre, normaliser une date, trim une chaîne, construire un objet enrichi à partir d'une valeur brute.",
        "Après `.transform()`, le type inféré par `z.infer` est celui de la valeur **transformée** — TypeScript sait que la string est devenue un number.",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

// String → number
const ageSchema = z.string().transform(val => parseInt(val, 10))
type Age = z.infer<typeof ageSchema> // number

// Trim + lowercase automatique
const emailSchema = z.string().email().transform(val => val.trim().toLowerCase())

// Construction d'un objet enrichi
const dateStringSchema = z.string().transform(val => new Date(val))
type ParsedDate = z.infer<typeof dateStringSchema> // Date

// Pipeline transform → validate : pipe()
const positiveIntSchema = z
  .string()
  .transform(Number)
  .pipe(z.number().int().positive())

positiveIntSchema.parse("42")  // 42 (number)
positiveIntSchema.parse("-1")  // ZodError : not positive
positiveIntSchema.parse("abc") // ZodError : NaN n'est pas un nombre valide`,
      },
    },
    {
      title: "coerce — conversion automatique depuis les formulaires",
      body: [
        "`z.coerce.number()`, `z.coerce.boolean()`, `z.coerce.date()` appliquent une conversion JavaScript standard avant de valider. C'est le raccourci recommandé pour les champs de formulaire qui arrivent toujours comme strings.",
        "`z.coerce.number()` applique `Number()` — `'42'` devient `42`, `''` devient `0`, `'abc'` devient `NaN` (rejeté par Zod).",
        "Différence avec `.transform(Number)` : `coerce` s'exécute avant la validation de type, donc les messages d'erreur sont plus clairs.",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

// Formulaire HTML — tous les champs arrivent en string
const productSchema = z.object({
  name: z.string().min(1),
  price: z.coerce.number().positive(),     // "9.99" → 9.99
  quantity: z.coerce.number().int().min(0), // "10" → 10
  available: z.coerce.boolean(),            // "true" → true
  releaseDate: z.coerce.date(),             // "2024-01-15" → Date
})

// Depuis un FormData
const formData = new FormData()
formData.set("name", "T-shirt")
formData.set("price", "29.99")
formData.set("quantity", "5")

const result = productSchema.safeParse(Object.fromEntries(formData))
// result.data.price est un number, pas une string`,
      },
    },
    {
      title: "refine — règles de validation personnalisées",
      body: [
        "`.refine(fn, message)` ajoute une règle de validation custom sur une valeur déjà validée par Zod. La fonction retourne `true` si la valeur est valide, `false` sinon.",
        "Le message peut être une chaîne simple ou un objet `{ message, path }`. `path` permet d'attacher l'erreur à un champ spécifique dans un objet.",
        "`.refine()` s'exécute **après** la validation de type — si le type de base est invalide, le refine n'est pas appelé.",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

// Validation custom sur une valeur simple
const oddNumber = z.number().refine(n => n % 2 !== 0, "Doit être impair")

// Validation d'un mot de passe fort
const passwordSchema = z
  .string()
  .min(8, "8 caractères minimum")
  .refine(p => /[A-Z]/.test(p), "Doit contenir une majuscule")
  .refine(p => /[0-9]/.test(p), "Doit contenir un chiffre")
  .refine(p => /[^A-Za-z0-9]/.test(p), "Doit contenir un caractère spécial")

// Refine sur un objet — path pour attacher l'erreur au bon champ
const dateRangeSchema = z.object({
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
}).refine(
  data => data.endDate > data.startDate,
  {
    message: "La date de fin doit être après la date de début",
    path: ["endDate"], // L'erreur s'affichera sur errors.endDate
  }
)`,
      },
    },
    {
      title: "superRefine — validations croisées avancées",
      body: [
        "`.superRefine((val, ctx) => {})` donne accès à `ctx.addIssue()` pour ajouter plusieurs erreurs indépendantes en un seul passage, avec un contrôle total sur le code d'erreur et le chemin.",
        "Quand utiliser `.superRefine` plutôt que `.refine` : quand on veut ajouter plusieurs erreurs sur des champs différents, ou quand on a besoin d'un code d'erreur Zod personnalisé (`ZodIssueCode`).",
        "`.superRefine` ne retourne rien — les erreurs sont ajoutées via `ctx.addIssue()`.",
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
  // Vérification 1 : passwords identiques
  if (data.password !== data.confirmPassword) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Les mots de passe ne correspondent pas",
      path: ["confirmPassword"],
    })
  }

  // Vérification 2 : âge minimum (indépendante de la première)
  if (data.age < 18) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Vous devez avoir au moins 18 ans",
      path: ["age"],
    })
  }
  // Les deux erreurs sont retournées simultanément si les deux conditions échouent
})`,
      },
    },
    {
      title: "preprocess — normaliser avant validation",
      body: [
        "`z.preprocess(fn, schema)` applique une transformation **avant** la validation de type. Utile pour normaliser des données avant de les passer au schéma.",
        "Différence avec `.transform()` : `preprocess` s'exécute avant la validation, `.transform()` après. `preprocess` est utile quand on ne connaît pas encore le type de l'entrée.",
        "Cas d'usage : nettoyer des valeurs `null` / `undefined` venant d'une source externe, normaliser des formats de date, convertir des strings en arrays.",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

// Normaliser une string en array
const tagsSchema = z.preprocess(
  val => (typeof val === "string" ? val.split(",").map(s => s.trim()) : val),
  z.array(z.string())
)

tagsSchema.parse("react, nextjs, typescript")
// ["react", "nextjs", "typescript"]

// Convertir null → undefined pour les champs optionnels
const nullToUndefined = <T extends z.ZodType>(schema: T) =>
  z.preprocess(val => (val === null ? undefined : val), schema)

const optionalName = nullToUndefined(z.string().optional())
optionalName.parse(null)      // undefined
optionalName.parse("Alice")   // "Alice"`,
      },
    },
  ],
  commonMistakes: [
    "Chaîner `.transform()` avant les méthodes de validation comme `.min()` — `.transform()` change le type et les méthodes suivantes s'appliquent sur le type transformé, pas l'original.",
    "Utiliser `.refine()` pour des validations croisées entre champs avec plusieurs erreurs — préférer `.superRefine()` qui permet d'ajouter plusieurs issues en un passage.",
    "Oublier de spécifier `path` dans `.refine()` sur un objet — l'erreur est attachée à la racine de l'objet, pas au champ concerné.",
    "Utiliser `.transform(Number)` sans `.pipe(z.number())` — si la conversion produit `NaN`, aucune erreur n'est levée sans validation supplémentaire.",
  ],
  bestPractices: [
    "Préférer `z.coerce.number()` à `.transform(Number)` pour les champs de formulaire — le message d'erreur est plus clair.",
    "Pour les transformations complexes avec risque d'erreur, utiliser `.transform()` dans un `try/catch` et appeler `ctx.addIssue()` si la transformation échoue.",
    "Utiliser `.pipe()` pour chaîner une transformation et une validation : `z.string().transform(Number).pipe(z.number().positive())`.",
    "Nommer les schémas transformés pour que le type inféré soit lisible : `const ParsedProduct = z.infer<typeof productSchema>`.",
  ],
  exercise: {
    prompt:
      "Crée un schéma `searchSchema` dans `src/lib/validations/search.ts` pour valider les paramètres d'une URL de recherche : `query` (string, trim, min 1 après trim), `page` (coerce number, int, min 1, défaut 1 si absent), `limit` (coerce number, int, enum [10, 25, 50], défaut 10), `tags` (preprocess string → array de strings sur `,`, optionnel). Teste avec `safeParse({ query: '  react  ', page: '2', limit: '25', tags: 'hooks,state' })`.",
    correction: [
      "Pour `query` : `z.string().trim().min(1, 'Recherche requise')`.",
      "Pour `page` : `z.coerce.number().int().min(1).default(1)`.",
      "Pour `limit` : `z.coerce.number().int().pipe(z.union([z.literal(10), z.literal(25), z.literal(50)])).default(10)`.",
      "Pour `tags` : `z.preprocess(v => typeof v === 'string' ? v.split(',').map(s => s.trim()).filter(Boolean) : v, z.array(z.string())).optional()`.",
      "Le résultat de `safeParse` doit avoir `query: 'react'`, `page: 2`, `limit: 25`, `tags: ['hooks', 'state']`.",
    ],
  },
  quiz: [
    {
      id: "transform-timing",
      question: "À quel moment `.transform()` s'exécute-t-il dans le pipeline Zod ?",
      options: [
        "Avant la validation de type — pour préparer la donnée",
        "Après la validation de type — uniquement si la valeur est valide",
        "En parallèle avec la validation",
        "Uniquement lors de l'appel à `safeParse`, pas avec `parse`",
      ],
      correctOptionIndex: 1,
      explanation:
        "`.transform()` s'exécute après que Zod a validé que la valeur respecte le type de base. Si la validation échoue, la transformation n'est jamais appelée. C'est pour ça que `z.string().transform(Number)` ne risque pas de recevoir une non-string.",
    },
    {
      id: "refine-vs-superrefine",
      question: "Quelle est la principale différence entre `.refine()` et `.superRefine()` ?",
      options: [
        "`.refine()` est pour les strings, `.superRefine()` pour les objets",
        "`.superRefine()` permet d'ajouter plusieurs erreurs sur des champs différents en un seul passage, via `ctx.addIssue()`",
        "`.refine()` s'exécute avant la validation, `.superRefine()` après",
        "`.superRefine()` est plus rapide que `.refine()`",
      ],
      correctOptionIndex: 1,
      explanation:
        "`.refine()` ajoute une seule erreur et s'arrête. `.superRefine()` reçoit le contexte `ctx` complet et peut appeler `ctx.addIssue()` plusieurs fois pour ajouter plusieurs erreurs indépendantes en un seul passage — idéal pour les validations croisées entre champs d'un objet.",
    },
    {
      id: "coerce-number",
      question: "Quelle est la différence entre `z.coerce.number()` et `z.string().transform(Number)` ?",
      options: [
        "Aucune différence — ils produisent le même résultat",
        "`z.coerce.number()` s'exécute avant la validation de type (accepte n'importe quelle entrée), `.transform(Number)` s'exécute après (requiert d'abord une string valide)",
        "`z.coerce.number()` est plus stricte — elle rejette les strings",
        "`.transform(Number)` gère les valeurs `null`, `z.coerce.number()` non",
      ],
      correctOptionIndex: 1,
      explanation:
        "`z.coerce.number()` applique `Number()` sur l'entrée quelle que soit sa valeur initiale, avant toute vérification de type. `z.string().transform(Number)` requiert d'abord une string valide, puis la convertit. Pour les formulaires, `z.coerce.number()` est plus direct et produit des messages d'erreur plus lisibles.",
    },
  ],
  checklist: [
    {
      id: "know-transform",
      text: "Je sais utiliser `.transform()` pour convertir la valeur validée en un autre type.",
    },
    {
      id: "know-coerce",
      text: "J'utilise `z.coerce.number()` / `z.coerce.date()` pour les champs de formulaire qui arrivent comme strings.",
    },
    {
      id: "know-refine",
      text: "Je sais ajouter des règles custom avec `.refine()` et attacher l'erreur au bon champ avec `path`.",
    },
    {
      id: "know-superrefine",
      text: "J'utilise `.superRefine()` quand je dois valider plusieurs champs croisés et retourner plusieurs erreurs indépendantes.",
    },
    {
      id: "know-pipe",
      text: "Je sais chaîner `.transform().pipe(schema)` pour transformer puis re-valider.",
    },
  ],
};
