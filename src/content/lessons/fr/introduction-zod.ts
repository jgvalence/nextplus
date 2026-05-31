import type { LessonContent } from "../types";

export const introductionZod: LessonContent = {
  slug: "introduction-zod",
  mentalModel:
    "Un schéma Zod est à la fois une description de la forme d'une donnée ET le code qui la valide. `z.parse()` lève une erreur si la donnée est invalide ; `z.safeParse()` retourne un objet `{ success, data, error }` sans jamais lever. L'inférence de type avec `z.infer<typeof schema>` évite de déclarer le même type deux fois.",
  sections: [
    {
      title: "Pourquoi Zod",
      body: [
        "TypeScript garantit la cohérence des types à la compilation — mais pas à l'exécution. Une donnée venant d'un formulaire, d'une API ou d'une URL est d'abord `unknown` ou `string` : TypeScript ne peut pas la valider sans aide.",
        "Zod comble cet écart : on définit un schéma une seule fois, il valide la donnée à l'exécution, et TypeScript infère automatiquement le type de la donnée validée.",
        "Le résultat : moins de `as`, pas de cast manuel, et des erreurs de validation structurées et exploitables.",
      ],
    },
    {
      title: "Les types de base",
      body: [
        "Zod expose un objet `z` avec des constructeurs pour chaque type primitif. Ces constructeurs retournent des schémas qu'on peut chaîner avec des modificateurs.",
        "`z.string()` valide une chaîne. On peut y ajouter `.min()`, `.max()`, `.email()`, `.url()`, `.regex()`, `.trim()`, `.toLowerCase()`.",
        "`z.number()` valide un nombre. Modificateurs : `.int()`, `.min()`, `.max()`, `.positive()`, `.nonnegative()`.",
        "`z.boolean()`, `z.date()`, `z.undefined()`, `z.null()`, `z.literal('valeur')` couvrent les cas courants.",
        "`z.enum(['a', 'b', 'c'])` valide une valeur parmi un ensemble fixe.",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

const emailSchema = z.string().email()
const ageSchema = z.number().int().min(0).max(120)
const roleSchema = z.enum(["admin", "user", "guest"])

// Chaque schéma peut valider directement
emailSchema.parse("alice@example.com") // OK
emailSchema.parse("pas-un-email")      // ZodError`,
      },
    },
    {
      title: "parse vs safeParse",
      body: [
        "`parse(data)` retourne la donnée validée si le schéma est respecté, ou **lève une `ZodError`** sinon. À utiliser quand un échec est vraiment exceptionnel.",
        "`safeParse(data)` ne lève jamais. Il retourne `{ success: true, data }` en cas de succès, ou `{ success: false, error }` en cas d'échec. C'est le choix recommandé dans les Server Actions.",
        "`error.flatten()` transforme l'erreur Zod en un objet `{ fieldErrors, formErrors }` directement exploitable dans un formulaire.",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

const schema = z.object({
  email: z.string().email(),
  age: z.number().int().min(18),
})

// safeParse — usage typique dans une Server Action
const result = schema.safeParse(formData)

if (!result.success) {
  const errors = result.error.flatten().fieldErrors
  // errors.email : string[] | undefined
  // errors.age   : string[] | undefined
  return { errors }
}

// result.data est typé { email: string; age: number }
const { email, age } = result.data`,
      },
    },
    {
      title: "Objets et schémas imbriqués",
      body: [
        "`z.object({})` valide un objet en décrivant chaque champ. Les champs sont requis par défaut — `.optional()` les rend facultatifs, `.nullable()` autorise `null`.",
        "Les schémas s'imbriquent librement : un champ peut être lui-même un `z.object()`, un `z.array()`, ou un `z.union()`.",
        "`z.array(schema)` valide un tableau dont chaque élément respecte le schéma. On peut chaîner `.min()`, `.max()`, `.nonempty()`.",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

const addressSchema = z.object({
  street: z.string().min(1),
  city: z.string().min(1),
  zip: z.string().regex(/^\d{5}$/),
})

const userSchema = z.object({
  name: z.string().min(2).max(50),
  email: z.string().email(),
  age: z.number().int().min(0).optional(),
  address: addressSchema,
  tags: z.array(z.string()).max(10),
})

type User = z.infer<typeof userSchema>
// { name: string; email: string; age?: number; address: {...}; tags: string[] }`,
      },
    },
    {
      title: "Inférer les types avec z.infer",
      body: [
        "`z.infer<typeof schema>` extrait le type TypeScript correspondant au schéma. C'est l'outil central pour éviter la duplication entre schéma de validation et type TypeScript.",
        "La convention : déclarer le schéma avec `const`, puis exporter le type inféré séparément. Les deux restent toujours synchronisés.",
        "Dans une Server Action, on partage le même schéma entre le formulaire React Hook Form (validation côté client) et l'action (validation côté serveur).",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

// src/lib/validations/contact.ts
export const contactSchema = z.object({
  name: z.string().min(2, "Nom trop court"),
  email: z.string().email("Email invalide"),
  message: z.string().min(10, "Message trop court").max(500),
})

export type ContactData = z.infer<typeof contactSchema>
// { name: string; email: string; message: string }

// Réutilisation côté serveur (Server Action)
export async function submitContact(raw: unknown) {
  "use server"
  const result = contactSchema.safeParse(raw)
  if (!result.success) return { errors: result.error.flatten().fieldErrors }
  // result.data est un ContactData typé
}`,
      },
    },
    {
      title: "Messages d'erreur personnalisés",
      body: [
        "Chaque méthode de validation accepte un message d'erreur en dernier argument : `z.string().min(2, 'Trop court')` ou `z.string().email({ message: 'Email invalide' })`.",
        "Pour un message par type d'erreur, certains modificateurs acceptent un objet `{ message }` ou un objet avec plusieurs clés (`required_error`, `invalid_type_error`).",
        "Les messages se retrouvent dans `error.flatten().fieldErrors[field]` — un tableau de strings, une par règle violée.",
      ],
      codeExample: {
        language: "ts",
        code: `import { z } from "zod"

const passwordSchema = z.object({
  password: z
    .string({ required_error: "Mot de passe requis" })
    .min(8, "8 caractères minimum")
    .regex(/[A-Z]/, "Doit contenir une majuscule")
    .regex(/[0-9]/, "Doit contenir un chiffre"),
})

const result = passwordSchema.safeParse({ password: "abc" })
if (!result.success) {
  console.log(result.error.flatten().fieldErrors.password)
  // ["8 caractères minimum", "Doit contenir une majuscule", "Doit contenir un chiffre"]
}`,
      },
    },
  ],
  commonMistakes: [
    "Utiliser `parse()` dans une Server Action — une `ZodError` non attrapée renvoie une 500. Préférer `safeParse()`.",
    "Oublier d'exporter le type inféré et redéclarer le même type à la main — les deux dérivent alors indépendamment.",
    "Valider `FormData` directement avec Zod — `FormData.get()` retourne `string | File`, pas un number. Transformer d'abord avec `Object.fromEntries()` ou des coercions Zod (`z.coerce.number()`).",
    "Ne pas lire `error.flatten()` et afficher l'objet `ZodError` brut dans l'UI — illisible pour l'utilisateur.",
  ],
  bestPractices: [
    "Définir les schémas dans `src/lib/validations/` et les importer dans les formulaires (RHF) et les Server Actions.",
    "Toujours exporter le type inféré avec `z.infer<typeof schema>` juste après la déclaration du schéma.",
    "Utiliser `z.coerce.number()` / `z.coerce.date()` pour convertir les valeurs de formulaire qui arrivent comme strings.",
    "Préférer `safeParse` partout — réserver `parse` aux cas où une erreur est véritablement inattendue.",
    "Nommer les schémas avec le suffixe `Schema` pour les distinguer des types (`userSchema` → `User`).",
  ],
  whenToUse: [
    "Pour valider toute donnée externe : formulaires, params d'URL, corps de requête API, variables d'environnement.",
    "Pour partager un contrat de validation entre le client (RHF) et le serveur (Server Action).",
    "Pour remplacer des types déclarés manuellement qui dupliquent la logique de validation.",
  ],
  whenToAvoid: [
    "Pour valider des structures de données internes purement TypeScript où la compilation suffit.",
    "Pour des transformations complexes de données — préférer une fonction dédiée après validation.",
  ],
  exercise: {
    prompt:
      "Dans `src/lib/validations/`, crée un fichier `register.ts` avec un schéma `registerSchema` pour un formulaire d'inscription : `username` (string, 3–20 caractères), `email` (string, format email), `password` (string, min 8 caractères), `confirmPassword` (string). Ajoute un raffinement `.refine()` qui vérifie que `password === confirmPassword` avec le message \"Les mots de passe ne correspondent pas\". Exporte le type inféré `RegisterData`.",
    correction: [
      "Importer `z` depuis `\"zod\"`.",
      "Définir `registerSchema = z.object({ username: z.string().min(3).max(20), email: z.string().email(), password: z.string().min(8), confirmPassword: z.string() })`.",
      "Chaîner `.refine(data => data.password === data.confirmPassword, { message: 'Les mots de passe ne correspondent pas', path: ['confirmPassword'] })`.",
      "Exporter `type RegisterData = z.infer<typeof registerSchema>`.",
    ],
  },
  quiz: [
    {
      id: "parse-vs-safeParse",
      question:
        "Quelle est la différence principale entre `z.parse()` et `z.safeParse()` ?",
      options: [
        "`parse` est plus rapide, `safeParse` est plus sûr",
        "`parse` lève une `ZodError` si invalide ; `safeParse` retourne `{ success, data, error }` sans jamais lever",
        "`safeParse` valide côté client, `parse` valide côté serveur",
        "Il n'y a pas de différence — ce sont des alias",
      ],
      correctOptionIndex: 1,
      explanation:
        "`parse` lève une erreur en cas d'échec, ce qui peut faire planter une Server Action si elle n'est pas attrapée. `safeParse` retourne toujours un objet structuré — c'est le choix recommandé dans les Server Actions pour renvoyer des erreurs propres à l'UI.",
    },
    {
      id: "zinfer",
      question: "À quoi sert `z.infer<typeof monSchema>` ?",
      options: [
        "À exécuter la validation au runtime",
        "À extraire le type TypeScript correspondant au schéma, sans dupliquer la déclaration",
        "À générer automatiquement un formulaire React",
        "À transformer les données invalides en valeurs par défaut",
      ],
      correctOptionIndex: 1,
      explanation:
        "`z.infer<typeof schema>` est un utilitaire TypeScript pur (pas de code généré) qui extrait le type de la donnée validée. On déclare le schéma une seule fois et TypeScript infère le type — plus de déclaration de type manuelle qui peut diverger.",
    },
    {
      id: "coerce-number",
      question:
        "Un formulaire HTML envoie toujours des strings. Comment valider qu'un champ `age` est un entier positif avec Zod ?",
      options: [
        "`z.number().int().positive()` — Zod convertit automatiquement",
        "`z.string().transform(Number).pipe(z.number().int().positive())` ou `z.coerce.number().int().positive()`",
        "`z.number().parse(String(age))` — Zod parse les strings en nombres",
        "Il faut convertir manuellement avant de passer à Zod",
      ],
      correctOptionIndex: 1,
      explanation:
        "`z.number()` seul rejette une string même si elle représente un nombre. `z.coerce.number()` applique `Number()` avant de valider — c'est la solution idiomatique pour les champs de formulaire. `z.string().transform(Number).pipe(...)` est l'alternative explicite.",
    },
    {
      id: "error-flatten",
      question:
        "Après un `safeParse` en échec, comment obtenir les messages d'erreur par champ ?",
      options: [
        "`result.error.message`",
        "`result.error.issues[0]`",
        "`result.error.flatten().fieldErrors`",
        "`result.errors`",
      ],
      correctOptionIndex: 2,
      explanation:
        "`flatten()` transforme la `ZodError` en `{ fieldErrors: Record<string, string[]>, formErrors: string[] }`. `fieldErrors` est un objet dont les clés sont les noms de champs et les valeurs sont des tableaux de messages d'erreur — directement exploitable dans un formulaire.",
    },
  ],
  checklist: [
    {
      id: "understand-schema",
      text: "Je comprends qu'un schéma Zod est à la fois une description de type et un validateur runtime.",
    },
    {
      id: "know-safeParse",
      text: "J'utilise `safeParse` dans les Server Actions et je lis `error.flatten().fieldErrors` pour les erreurs par champ.",
    },
    {
      id: "know-zinfer",
      text: "J'utilise `z.infer<typeof schema>` pour éviter de déclarer le même type deux fois.",
    },
    {
      id: "know-coerce",
      text: "Je sais utiliser `z.coerce.number()` pour valider des champs numériques venant d'un formulaire HTML.",
    },
    {
      id: "know-custom-messages",
      text: "Je sais personnaliser les messages d'erreur directement dans le schéma.",
    },
    {
      id: "know-validations-folder",
      text: "Je place mes schémas dans `src/lib/validations/` et les réutilise côté client et serveur.",
    },
  ],
  resources: [
    "Documentation Zod — Primitives",
    "Documentation Zod — Objects",
    "Documentation Zod — Error handling",
    "Documentation Zod — TypeScript integration",
  ],
};
