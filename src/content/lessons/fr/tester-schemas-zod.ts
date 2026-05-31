import type { LessonContent } from "../types";

export const testerSchemasZod: LessonContent = {
  slug: "tester-schemas-zod",
  mentalModel:
    "Un schéma Zod est une fonction pure : donner une entrée, recevoir une sortie (données validées ou erreur). Les fonctions pures sont les plus faciles à tester : pas de mocks, pas de base de données, pas de réseau. Ce sont les tests les plus rapides de la suite — et les premiers à écrire.",
  sections: [
    {
      title: "Pourquoi tester les schémas en premier",
      body: [
        "Les schémas Zod définis dans `src/lib/validations/` sont réutilisés côté client (React Hook Form) et côté serveur (Server Actions). Un bug dans un schéma se propage partout — c'est le point le plus critique à tester.",
        "Tester un schéma ne requiert aucune infrastructure : pas de mock de Prisma, pas de session, pas de serveur. Un seul import suffit.",
        "La rapidité est un avantage direct : une suite de tests Zod complète tourne en moins d'une seconde. On peut lancer `vitest` en mode watch et avoir un retour instantané à chaque modification.",
      ],
    },
    {
      title: "Structure d'un test de schéma",
      body: [
        "Chaque test suit le même pattern : appeler `safeParse` avec une valeur donnée, puis vérifier `result.success` et soit `result.data`, soit `result.error.flatten().fieldErrors`.",
        "Utiliser `describe` pour regrouper les tests par schéma, puis des blocs imbriqués pour les cas valides et invalides.",
        "Toujours tester au minimum : un cas valide complet, un cas invalide par règle critique, et les messages d'erreur quand ils sont personnalisés.",
      ],
      codeExample: {
        language: "ts",
        code: `import { describe, it, expect } from "vitest"
import { loginSchema } from "@/lib/validations/auth"

describe("loginSchema", () => {
  describe("cas valides", () => {
    it("accepte un email et un mot de passe valides", () => {
      const result = loginSchema.safeParse({
        email: "alice@example.com",
        password: "secret123",
      })
      expect(result.success).toBe(true)
    })
  })

  describe("cas invalides", () => {
    it("rejette un email mal formé", () => {
      const result = loginSchema.safeParse({
        email: "pas-un-email",
        password: "secret123",
      })
      expect(result.success).toBe(false)
    })
  })
})`,
      },
    },
    {
      title: "Tester les cas invalides et les messages d'erreur",
      body: [
        "Pour vérifier qu'un champ produit le bon message d'erreur, lire `result.error.flatten().fieldErrors[nomDuChamp]` — c'est un tableau de strings.",
        "Tester les cas limites : valeur vide, valeur trop courte, valeur du mauvais type (number à la place d'une string).",
        "Ne pas tester tous les messages d'erreur par défaut de Zod — ils sont déjà testés par la librairie. Tester uniquement les messages **personnalisés** définis dans le schéma.",
      ],
      codeExample: {
        language: "ts",
        code: `import { describe, it, expect } from "vitest"
import { registerSchema } from "@/lib/validations/register"

describe("registerSchema — messages d'erreur", () => {
  it("affiche le message personnalisé si le username est trop court", () => {
    const result = registerSchema.safeParse({
      username: "ab",          // trop court (min 3)
      email: "alice@example.com",
      password: "secret123",
    })

    expect(result.success).toBe(false)
    const errors = result.error!.flatten().fieldErrors
    expect(errors.username).toContain("Nom d'utilisateur trop court")
  })

  it("rejette un email vide", () => {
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
      title: "Tester les raffinements (.refine)",
      body: [
        "Les raffinements ajoutent des règles de validation cross-champs : vérifier que `password === confirmPassword`, par exemple. Ils produisent des erreurs dans `formErrors` (pas dans `fieldErrors`) si le chemin `path` n'est pas précisé.",
        "Toujours tester les deux cas d'un raffinement : le cas où il passe et le cas où il échoue.",
        "Si le raffinement utilise `path: ['confirmPassword']`, l'erreur sera dans `fieldErrors.confirmPassword`.",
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
  { message: "Les mots de passe ne correspondent pas", path: ["confirmPassword"] }
)

describe("passwordSchema — raffinement", () => {
  it("accepte deux mots de passe identiques", () => {
    const result = passwordSchema.safeParse({
      password: "secret123",
      confirmPassword: "secret123",
    })
    expect(result.success).toBe(true)
  })

  it("rejette deux mots de passe différents", () => {
    const result = passwordSchema.safeParse({
      password: "secret123",
      confirmPassword: "autrechose",
    })
    expect(result.success).toBe(false)
    const errors = result.error!.flatten().fieldErrors
    expect(errors.confirmPassword).toContain("Les mots de passe ne correspondent pas")
  })
})`,
      },
    },
    {
      title: "Tester les types inférés",
      body: [
        "Le type inféré par `z.infer<typeof schema>` est une garantie de compilation — il n'y a rien à tester au runtime. Ce que l'on teste, c'est que `result.data` a bien la forme attendue après parsing.",
        "Pour vérifier la forme des données, accéder directement aux propriétés de `result.data` — TypeScript garantit que le type est correct dans le bloc `if (result.success)`.",
      ],
      codeExample: {
        language: "ts",
        code: `import { describe, it, expect } from "vitest"
import { profileSchema } from "@/lib/validations/profile"

describe("profileSchema — données parsées", () => {
  it("retourne les données normalisées", () => {
    const result = profileSchema.safeParse({
      name: "  Alice  ",   // trim attendu
      age: "28",           // coerce.number() attendu
    })

    expect(result.success).toBe(true)
    // TypeScript sait que result.data est { name: string, age: number }
    expect(result.data!.name).toBe("Alice")
    expect(result.data!.age).toBe(28)
  })
})`,
      },
    },
  ],
  commonMistakes: [
    "Tester uniquement les cas valides — les bugs sont dans les cas invalides et les cas limites.",
    "Utiliser `parse()` dans les tests au lieu de `safeParse()` — si la validation échoue, le test lève une exception au lieu d'échouer proprement.",
    "Tester tous les messages d'erreur par défaut de Zod — ils sont déjà couverts par les tests de Zod lui-même. Tester seulement les messages personnalisés.",
    "Oublier de tester les transformations (`.trim()`, `z.coerce.number()`) — elles font partie du contrat du schéma.",
  ],
  bestPractices: [
    "Commencer par les schémas : ce sont les tests les plus rapides à écrire et à lancer.",
    "Grouper les tests par schéma et par cas (valides / invalides) avec `describe` imbriqués.",
    "Tester les cas limites : chaîne vide, longueur min/max, valeur `null`, valeur `undefined`.",
    "Lancer `npx vitest` en mode watch pendant la définition d'un schéma — retour instantané.",
  ],
  whenToUse: [
    "Dès qu'un nouveau schéma est créé dans `src/lib/validations/`.",
    "Quand on ajoute une règle de validation complexe (raffinement, transformation).",
    "Pour documenter les contrats d'entrée d'une Server Action sous forme de tests.",
  ],
  whenToAvoid: [
    "Pour tester les messages d'erreur génériques de Zod (`Invalid type`, `Required`) — c'est déjà testé par Zod.",
    "Pour tester la logique d'une Server Action — utiliser les tests d'intégration à la place.",
  ],
  exercise: {
    prompt:
      "Dans `src/lib/validations/`, crée un schéma `noteSchema` avec un champ `content` (string, min 1 caractère, max 500) et un champ `lessonSlug` (string, min 1 caractère). Crée ensuite le fichier de test `src/lib/validations/__tests__/note.test.ts` qui vérifie : (1) un cas valide passe, (2) un `content` vide est rejeté, (3) un `lessonSlug` vide est rejeté, (4) un `content` de 501 caractères est rejeté.",
    correction: [
      "Créer `noteSchema = z.object({ content: z.string().min(1).max(500), lessonSlug: z.string().min(1) })`.",
      "Dans le fichier de test, importer `noteSchema` et écrire 4 tests avec `safeParse`.",
      "Cas valide : `{ content: 'Ma note', lessonSlug: 'introduction-zod' }` → `result.success` doit être `true`.",
      "Cas invalide content vide : `{ content: '', lessonSlug: 'slug' }` → `result.success` doit être `false`.",
      "Cas invalide lessonSlug vide : `{ content: 'note', lessonSlug: '' }` → `result.success` doit être `false`.",
      "Cas content trop long : `{ content: 'a'.repeat(501), lessonSlug: 'slug' }` → `result.success` doit être `false`.",
    ],
  },
  quiz: [
    {
      id: "why-safeParse",
      question: "Pourquoi utiliser `safeParse` plutôt que `parse` dans les tests de schéma Zod ?",
      options: [
        "`safeParse` est plus rapide que `parse`",
        "`parse` lève une exception si invalide, ce qui fait échouer le test avec une erreur non contrôlée ; `safeParse` retourne un objet structuré",
        "`parse` ne fonctionne pas avec Vitest",
        "`safeParse` valide côté client, `parse` côté serveur",
      ],
      correctOptionIndex: 1,
      explanation:
        "`parse` lève une `ZodError` si la donnée est invalide. Dans un test, ça crée une exception non attrapée et le message d'erreur est peu clair. `safeParse` retourne `{ success: false, error }` — on peut alors faire des assertions claires sur `result.success` et `result.error`.",
    },
    {
      id: "field-errors",
      question: "Comment accéder aux messages d'erreur d'un champ `email` après un `safeParse` échoué ?",
      options: [
        "`result.errors.email`",
        "`result.error.message`",
        "`result.error.flatten().fieldErrors.email`",
        "`result.error.issues[0].message`",
      ],
      correctOptionIndex: 2,
      explanation:
        "`flatten()` transforme la `ZodError` en `{ fieldErrors, formErrors }`. `fieldErrors.email` est un tableau de strings — un message par règle violée. C'est la méthode standard pour accéder aux erreurs par champ dans un test ou une Server Action.",
    },
    {
      id: "refine-path",
      question:
        "Un `.refine()` est ajouté sur un objet avec `path: ['confirmPassword']`. Dans quel objet sera l'erreur si le raffinement échoue ?",
      options: [
        "`result.error.flatten().formErrors`",
        "`result.error.flatten().fieldErrors.confirmPassword`",
        "`result.error.issues[0].path`",
        "`result.error.message`",
      ],
      correctOptionIndex: 1,
      explanation:
        "Quand un `.refine()` précise un `path`, Zod place l'erreur dans `fieldErrors[path[0]]`. Sans `path`, l'erreur irait dans `formErrors`. Toujours préciser `path` pour que l'erreur soit exploitable par champ dans le formulaire.",
    },
    {
      id: "what-to-test",
      question: "Que faut-il tester en priorité dans un schéma Zod ?",
      options: [
        "Tous les messages d'erreur par défaut de Zod (`Invalid type`, `Required`)",
        "Les messages personnalisés, les cas limites, et les transformations définies dans le schéma",
        "Uniquement les cas valides pour s'assurer que le schéma ne bloque pas",
        "La compatibilité entre le schéma et le composant React Hook Form",
      ],
      correctOptionIndex: 1,
      explanation:
        "Les messages d'erreur par défaut de Zod sont déjà testés par Zod lui-même. On teste ce qu'on a ajouté : les messages personnalisés, les longueurs min/max, les raffinements, et les transformations comme `.trim()` ou `z.coerce.number()`.",
    },
  ],
  checklist: [
    {
      id: "use-safeParse",
      text: "J'utilise `safeParse` dans mes tests de schéma et je lis `result.success` avant d'accéder à `result.data` ou `result.error`.",
    },
    {
      id: "test-invalid",
      text: "Je teste les cas invalides et les cas limites, pas seulement les cas valides.",
    },
    {
      id: "test-custom-messages",
      text: "Je vérifie les messages d'erreur personnalisés avec `result.error.flatten().fieldErrors`.",
    },
    {
      id: "test-refinements",
      text: "Je teste les deux cas d'un raffinement (passe et échoue) et je vérifie que l'erreur est dans le bon champ.",
    },
    {
      id: "test-transforms",
      text: "Je teste les transformations (`.trim()`, `z.coerce.number()`) en vérifiant la valeur de `result.data`.",
    },
  ],
  resources: [
    "Documentation Zod — safeParse et flatten",
    "Documentation Vitest — describe / it / expect",
    "Testing Zod schemas — patterns communs",
  ],
};
