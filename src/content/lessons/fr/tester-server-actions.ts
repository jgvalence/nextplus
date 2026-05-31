import type { LessonContent } from "../types";

export const testerServerActions: LessonContent = {
  slug: "tester-server-actions",
  mentalModel:
    "Une Server Action bien structurée comporte trois couches : validation de l'entrée (Zod), vérification de l'auth, opération en base. Avec `vi.mock`, on remplace Prisma et auth par des fonctions contrôlables. On teste alors chaque couche indépendamment — sans démarrer le serveur, sans base de données réelle.",
  sections: [
    {
      title: "L'architecture d'une Server Action testable",
      body: [
        "Pour être testable, une Server Action doit séparer clairement ses responsabilités : d'abord valider l'entrée avec Zod, ensuite vérifier la session, puis accéder à la base de données.",
        "Si Prisma et auth sont importés depuis des modules dédiés (`@/lib/prisma`, `@/lib/auth`), Vitest peut les remplacer par des mocks module par module.",
        "Le retour de l'action doit être un objet structuré (`{ success: true }` ou `{ success: false, error: 'CODE' }`) — jamais `throw`. Ça rend les tests directs : on vérifie l'objet retourné.",
      ],
    },
    {
      title: "vi.mock — remplacer les modules",
      body: [
        "`vi.mock('chemin/module', factory)` remplace un module entier par un objet de mocks. **Important** : les appels `vi.mock` doivent être placés avant les `import` du module testé — Vitest les hisse (hoist) automatiquement en haut du fichier.",
        "La factory passée à `vi.mock` doit retourner un objet qui reproduit la forme du module réel. Pour Prisma : `{ prisma: { lesson: { findUnique: vi.fn() }, ... } }`.",
        "`vi.mocked(fn)` retourne le mock typé pour accéder à `.mockResolvedValue()`, `.mockReturnValue()`, etc. sans perdre le typage.",
      ],
      codeExample: {
        language: "ts",
        code: `import { describe, it, expect, vi, beforeEach } from "vitest"

// Les vi.mock sont hoistés avant les imports — les placer en premier
vi.mock("@/lib/prisma", () => ({
  prisma: {
    lesson: { findUnique: vi.fn() },
    userProgress: { upsert: vi.fn() },
  },
}))

vi.mock("@/lib/auth", () => ({ auth: vi.fn() }))
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }))

// Les imports de l'action et des mocks viennent après
import { updateLessonCompletion } from "@/actions/progress"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"`,
      },
    },
    {
      title: "Tester la validation des entrées",
      body: [
        "La première couche à tester : la validation Zod. Passer des données invalides à l'action — elle doit retourner `{ success: false, error: 'INVALID_INPUT' }` sans toucher à la base de données.",
        "Tester les variantes : champ manquant, champ vide, champ du mauvais type. Chaque variante confirme que Zod fait son travail avant que la logique métier ne soit exécutée.",
      ],
      codeExample: {
        language: "ts",
        code: `describe("updateLessonCompletion — validation", () => {
  it("retourne INVALID_INPUT si lessonSlug est vide", async () => {
    const result = await updateLessonCompletion({ lessonSlug: "", completed: true })
    expect(result).toEqual({ success: false, error: "INVALID_INPUT" })
  })

  it("retourne INVALID_INPUT si completed n'est pas un booléen", async () => {
    const result = await updateLessonCompletion({
      lessonSlug: "some-lesson",
      completed: "yes",  // string au lieu de boolean
    })
    expect(result).toEqual({ success: false, error: "INVALID_INPUT" })
  })
})`,
      },
    },
    {
      title: "Tester la vérification d'authentification",
      body: [
        "Configurer `vi.mocked(auth).mockResolvedValue(null)` pour simuler une session absente. L'action doit retourner `{ success: false, error: 'UNAUTHENTICATED' }` sans appeler Prisma.",
        "Utiliser `expect(prisma.lesson.findUnique).not.toHaveBeenCalled()` pour confirmer que la base de données n'a pas été touchée quand la session est invalide.",
      ],
      codeExample: {
        language: "ts",
        code: `describe("updateLessonCompletion — authentification", () => {
  it("retourne UNAUTHENTICATED si aucune session", async () => {
    vi.mocked(auth).mockResolvedValue(null as never)

    const result = await updateLessonCompletion({
      lessonSlug: "some-lesson",
      completed: true,
    })

    expect(result).toEqual({ success: false, error: "UNAUTHENTICATED" })
    // Prisma ne doit pas être appelé
    expect(prisma.lesson.findUnique).not.toHaveBeenCalled()
  })
})`,
      },
    },
    {
      title: "Tester la logique métier",
      body: [
        "Pour les tests du chemin nominal, configurer tous les mocks nécessaires : une session valide, une leçon trouvée, une opération Prisma qui réussit.",
        "Vérifier non seulement la valeur retournée, mais aussi que Prisma a été appelé avec les bons arguments. `toHaveBeenCalledWith(expect.objectContaining({...}))` est idéal pour ne tester que les champs pertinents.",
        "Tester aussi les chemins d'erreur internes : leçon introuvable (`LESSON_NOT_FOUND`), toggle on vs off pour les favoris.",
      ],
      codeExample: {
        language: "ts",
        code: `const mockSession = { user: { id: "user-1" } }
const mockLesson = { id: "lesson-1" }

describe("updateLessonCompletion — logique", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("retourne LESSON_NOT_FOUND si la leçon n'existe pas", async () => {
    vi.mocked(auth).mockResolvedValue(mockSession as never)
    vi.mocked(prisma.lesson.findUnique).mockResolvedValue(null)

    const result = await updateLessonCompletion({
      lessonSlug: "missing-lesson",
      completed: true,
    })
    expect(result).toEqual({ success: false, error: "LESSON_NOT_FOUND" })
  })

  it("marque la leçon comme terminée et appelle upsert", async () => {
    vi.mocked(auth).mockResolvedValue(mockSession as never)
    vi.mocked(prisma.lesson.findUnique).mockResolvedValue(mockLesson as never)
    vi.mocked(prisma.userProgress.upsert).mockResolvedValue({} as never)

    const result = await updateLessonCompletion({
      lessonSlug: "some-lesson",
      completed: true,
    })

    expect(result).toEqual({ success: true })
    expect(prisma.userProgress.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        update: expect.objectContaining({ completedAt: expect.any(Date) }),
      })
    )
  })
})`,
      },
    },
  ],
  commonMistakes: [
    "Placer les `vi.mock` après les `import` — ils doivent être en premier car Vitest les hisse avant l'exécution. Sinon le mock ne prend pas effet.",
    "Oublier `vi.clearAllMocks()` dans `beforeEach` — un mock configuré dans un test (`mockResolvedValue`) peut contaminer les tests suivants.",
    "Ne pas tester les chemins d'erreur (entrée invalide, session nulle, ressource introuvable) — ce sont souvent là que se cachent les bugs de production.",
    "Utiliser `as any` pour les mocks — préférer `as never` ou définir un type minimal pour conserver la sécurité de type.",
  ],
  bestPractices: [
    "Ordonner les tests selon les couches : d'abord la validation, ensuite l'auth, enfin la logique métier.",
    "Nommer chaque test pour qu'il lise comme une spécification : `it('retourne UNAUTHENTICATED si aucune session', ...)`.",
    "Vérifier aussi ce qui *ne* doit *pas* être appelé : `expect(prisma.upsert).not.toHaveBeenCalled()` quand l'auth échoue.",
    "Garder les mocks minimaux : ne mocker que les méthodes réellement appelées par l'action testée.",
  ],
  whenToUse: [
    "Pour toutes les Server Actions qui touchent à la base de données ou à la session.",
    "Pour tester les cas d'erreur difficiles à reproduire manuellement (session expirée, ressource manquante).",
    "Pour documenter le contrat de l'action : quelles entrées produisent quelles sorties.",
  ],
  whenToAvoid: [
    "Pour tester l'effet visible dans l'UI d'une Server Action — utiliser un test E2E Playwright à la place.",
    "Pour tester la logique Zod du schéma — écrire un test de schéma dédié, plus direct.",
  ],
  exercise: {
    prompt:
      "Écris un test pour l'action `toggleFavorite` dans `src/actions/__tests__/favorites.test.ts`. Ajoute un test qui vérifie le cas où la leçon existe et qu'il n'y a pas encore de favori : l'action doit retourner `{ success: true, isFavorite: true }` et `prisma.favoriteLesson.create` doit avoir été appelé une fois. Configure les mocks : `auth` retourne une session valide, `prisma.lesson.findUnique` retourne un objet `{ id: 'lesson-1' }`, `prisma.favoriteLesson.findUnique` retourne `null`.",
    correction: [
      "Vérifier que les `vi.mock` pour `@/lib/prisma`, `@/lib/auth`, et `next/cache` sont déjà en place.",
      "Dans le `describe`, ajouter un test `it('crée un favori quand il n\\'en existe pas', async () => {...})`.",
      "Configurer : `vi.mocked(auth).mockResolvedValue(mockSession as never)`.",
      "Configurer : `vi.mocked(prisma.lesson.findUnique).mockResolvedValue({ id: 'lesson-1' } as never)`.",
      "Configurer : `vi.mocked(prisma.favoriteLesson.findUnique).mockResolvedValue(null)`.",
      "Configurer : `vi.mocked(prisma.favoriteLesson.create).mockResolvedValue({} as never)`.",
      "Appeler `const result = await toggleFavorite({ lessonSlug: 'some-lesson' })`.",
      "Vérifier `expect(result).toEqual({ success: true, isFavorite: true })`.",
      "Vérifier `expect(prisma.favoriteLesson.create).toHaveBeenCalledOnce()`.",
    ],
  },
  quiz: [
    {
      id: "mock-order",
      question: "Où placer les appels `vi.mock` dans un fichier de test ?",
      options: [
        "N'importe où — Vitest les exécute dans l'ordre des imports",
        "Après tous les imports du module testé",
        "Avant les imports — Vitest les hisse (hoist) automatiquement en haut du fichier",
        "Dans le bloc `beforeEach`",
      ],
      correctOptionIndex: 2,
      explanation:
        "Vitest hisse (`hoist`) les `vi.mock` avant les `import` lors de la compilation. En pratique, il faut les écrire en premier dans le fichier pour que leur ordre soit clair. Si un `vi.mock` est placé après l'import du module testé, le module réel sera chargé avant que le mock ne prenne effet.",
    },
    {
      id: "clear-mocks",
      question: "Pourquoi appeler `vi.clearAllMocks()` dans `beforeEach` ?",
      options: [
        "Pour réinitialiser les imports mockés entre les fichiers de test",
        "Pour éviter qu'un `mockResolvedValue` configuré dans un test ne pollue le test suivant",
        "Pour effacer les erreurs capturées par `vi.spyOn`",
        "Pour forcer Vitest à recharger les modules",
      ],
      correctOptionIndex: 1,
      explanation:
        "Les mocks Vitest conservent leur configuration (`mockResolvedValue`, `mockReturnValue`) entre les tests du même fichier. Sans `clearAllMocks()` dans `beforeEach`, un test qui configure un mock affecte tous les tests suivants. C'est la cause la plus fréquente de tests qui passent isolément mais échouent en suite.",
    },
    {
      id: "objectContaining",
      question: "Pourquoi utiliser `expect.objectContaining({...})` dans `toHaveBeenCalledWith` ?",
      options: [
        "Pour vérifier que l'objet est strictement égal, avec toutes ses propriétés",
        "Pour vérifier seulement les propriétés spécifiées, sans s'occuper des autres",
        "Pour ignorer complètement les arguments de l'appel",
        "Pour comparer des objets imbriqués avec `toEqual`",
      ],
      correctOptionIndex: 1,
      explanation:
        "`expect.objectContaining({ update: { completedAt: expect.any(Date) } })` vérifie que l'objet passé à Prisma contient au minimum ces propriétés. C'est plus robuste qu'une égalité stricte : si Prisma reçoit d'autres champs (comme `where`, `create`), le test ne cassera pas.",
    },
    {
      id: "test-layers",
      question: "Dans quel ordre tester les couches d'une Server Action ?",
      options: [
        "Logique métier → auth → validation",
        "Validation → auth → logique métier",
        "Auth → logique métier → validation",
        "L'ordre n'a pas d'importance",
      ],
      correctOptionIndex: 1,
      explanation:
        "Tester dans l'ordre d'exécution de l'action : d'abord la validation Zod (cas les plus rapides, sans mocks), ensuite l'auth (mock de session nulle), enfin la logique métier (mocks de Prisma complets). Cet ordre correspond à la structure du code et facilite la lecture des tests comme une spécification.",
    },
  ],
  checklist: [
    {
      id: "vi-mock-order",
      text: "Je place les `vi.mock` avant les `import` du module testé.",
    },
    {
      id: "clear-all-mocks",
      text: "J'appelle `vi.clearAllMocks()` dans `beforeEach` pour isoler chaque test.",
    },
    {
      id: "test-invalid-input",
      text: "Je teste les cas d'entrée invalide — ils doivent retourner `INVALID_INPUT` sans toucher à Prisma.",
    },
    {
      id: "test-unauthenticated",
      text: "Je teste le cas où `auth()` retourne `null` — l'action doit retourner `UNAUTHENTICATED`.",
    },
    {
      id: "test-not-found",
      text: "Je teste le cas où la ressource en base n'existe pas — l'action doit retourner le bon code d'erreur.",
    },
    {
      id: "verify-prisma-call",
      text: "Je vérifie que Prisma a été appelé avec les bons arguments dans les cas nominaux.",
    },
  ],
  resources: [
    "Documentation Vitest — vi.mock et vi.mocked",
    "Documentation Vitest — beforeEach et clearAllMocks",
    "Testing Server Actions in Next.js",
  ],
};
