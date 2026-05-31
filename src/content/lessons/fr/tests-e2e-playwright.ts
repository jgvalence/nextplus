import type { LessonContent } from "../types";

export const testsE2ePlaywright: LessonContent = {
  slug: "tests-e2e-playwright",
  mentalModel:
    "Un test Playwright simule un utilisateur réel dans un vrai navigateur : il navigue, clique, lit, et vérifie ce qui est visible à l'écran. Il ne connait pas l'implémentation — seulement ce que le navigateur affiche. C'est la meilleure couverture possible, mais aussi la plus lente et la plus fragile si les sélecteurs sont mal choisis.",
  sections: [
    {
      title: "Quand utiliser Playwright",
      body: [
        "Playwright est coûteux (plusieurs secondes par test) — il ne remplace pas les tests Vitest. Il comble ce qu'ils ne couvrent pas : le rendu réel dans le navigateur, la navigation entre pages, les interactions avec le serveur Next.js en conditions réelles.",
        "Cas idéaux : tester que la page d'accueil se charge, que la navigation fonctionne, qu'un formulaire critique soumet et affiche le bon résultat, que le mode sombre s'applique.",
        "Cas à éviter : tester la logique de validation, les cas d'erreur serveur, ou des états difficiles à provoquer manuellement — ces cas sont bien mieux couverts par Vitest.",
      ],
    },
    {
      title: "Configuration Playwright",
      body: [
        "La configuration est dans `playwright.config.ts`. L'option `webServer` démarre automatiquement `npm run dev` avant les tests si le serveur ne tourne pas déjà (`reuseExistingServer: true` en local).",
        "`baseURL` définit l'URL de base. Dans les tests, `page.goto('/fr/modules')` est équivalent à `page.goto('http://localhost:3000/fr/modules')`.",
        "L'option `testDir: './e2e'` limite Playwright aux fichiers `.spec.ts` dans le dossier `e2e/`. Vitest exclut ce dossier via `exclude: ['e2e']` dans sa config.",
      ],
      codeExample: {
        language: "ts",
        code: `// playwright.config.ts
import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: "http://localhost:3000", trace: "on-first-retry" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,  // réutilise le serveur en local
    timeout: 120000,
  },
})`,
      },
    },
    {
      title: "Structure d'un test Playwright",
      body: [
        "Les tests utilisent `test` (alias de `it`) et `test.describe` pour grouper. La fonction de test reçoit un objet `{ page }` — l'instance du navigateur pour ce test.",
        "`page.goto(url)` navigue vers une URL. `expect(page).toHaveTitle(/regex/)` vérifie le titre de la page.",
        "Playwright attend automatiquement que les éléments soient prêts avant d'interagir — pas besoin de `sleep` ou de délais explicites.",
      ],
      codeExample: {
        language: "ts",
        code: `// e2e/navigation.spec.ts
import { test, expect } from "@playwright/test"

test.describe("Navigation de base", () => {
  test("la page d'accueil se charge", async ({ page }) => {
    await page.goto("/")
    await expect(page).toHaveTitle(/Next/i)
  })

  test("la liste des modules en français se charge", async ({ page }) => {
    await page.goto("/fr/modules")
    await expect(
      page.getByRole("heading", { name: /App Router/i })
    ).toBeVisible()
  })
})`,
      },
    },
    {
      title: "Trouver des éléments et faire des assertions",
      body: [
        "Playwright utilise des `Locator` — des sélecteurs lazy évalués. `page.getByRole('heading', { name: /App Router/i })` trouve un heading dont le texte correspond au regex.",
        "Les mêmes principes que React Testing Library s'appliquent : préférer les rôles accessibles et les textes visibles aux sélecteurs CSS.",
        "`expect(locator).toBeVisible()` vérifie que l'élément est visible à l'écran. `expect(page).toHaveURL('/fr/modules')` vérifie l'URL courante. `expect(locator).toHaveText('contenu')` vérifie le texte.",
      ],
      codeExample: {
        language: "ts",
        code: `test("une page de leçon se charge", async ({ page }) => {
  await page.goto("/en/modules/app-router/app-router-introduction")

  // Vérifier un heading de niveau 1
  await expect(
    page.getByRole("heading", { name: /App Router/i, level: 1 })
  ).toBeVisible()
})

test("le dashboard affiche le texte Dashboard", async ({ page }) => {
  await page.goto("/en/dashboard")
  await expect(page.getByText("Dashboard")).toBeVisible()
})`,
      },
    },
    {
      title: "Bonnes pratiques pour des tests E2E fiables",
      body: [
        "**Éviter les sélecteurs fragiles** : pas de `page.locator('.sidebar-item:nth-child(3)')`. Préférer des textes stables ou des attributs `data-testid` si nécessaire.",
        "**Ne pas tester les détails visuels** : Playwright n'est pas fait pour les tests de snapshot pixel-perfect. Il vérifie la présence, la visibilité, et le texte.",
        "**Utiliser `reuseExistingServer`** en local pour ne pas démarrer un nouveau serveur à chaque run — ça accélère considérablement le développement.",
        "**Les tests E2E doivent être peu nombreux** : 5 à 20 tests couvrant les parcours critiques. Une couverture exhaustive appartient aux tests Vitest.",
      ],
    },
    {
      title: "Lancer et déboguer les tests",
      body: [
        "`npx playwright test` lance tous les tests E2E. `npx playwright test --ui` ouvre une interface graphique pour inspecter chaque étape.",
        "`npx playwright show-report` affiche le rapport HTML après l'exécution.",
        "En cas d'échec, activer `trace: 'on'` dans `playwright.config.ts` pour enregistrer une trace complète (screenshots, réseau, console) rejouable dans l'UI Playwright.",
      ],
      codeExample: {
        language: "bash",
        code: `# Lancer tous les tests E2E
npx playwright test

# Mode UI (interface graphique, rejoueur de tests)
npx playwright test --ui

# Lancer un fichier spécifique
npx playwright test e2e/navigation.spec.ts

# Afficher le rapport HTML du dernier run
npx playwright show-report`,
      },
    },
  ],
  commonMistakes: [
    "Écrire des tests E2E pour des cas que Vitest peut couvrir — chaque test Playwright prend 2-5 secondes ; réserver à ce qui ne peut pas être testé autrement.",
    "Utiliser des sélecteurs CSS ou des positions (`nth-child`) au lieu de rôles et de textes — ils cassent dès qu'on refactore le HTML.",
    "Attendre avec `page.waitForTimeout(2000)` — Playwright a des mécanismes d'attente automatiques. `waitForTimeout` est un symptôme de test fragile.",
    "Laisser les tests E2E dépendre d'un état de base de données spécifique sans le réinitialiser — les tests deviennent non reproductibles.",
  ],
  bestPractices: [
    "Grouper les tests par parcours utilisateur dans des `test.describe` clairs.",
    "Nommer les tests comme des scénarios : `test('la liste des modules se charge', ...)`.",
    "Utiliser `page.getByRole` et `page.getByText` — les mêmes règles que React Testing Library.",
    "Couvrir les parcours publics en priorité (pages sans auth) pour éviter la complexité de la gestion de session dans les tests.",
  ],
  whenToUse: [
    "Pour vérifier que les pages se chargent correctement avec un vrai serveur.",
    "Pour tester la navigation entre pages.",
    "Pour les formulaires critiques dont le résultat dépend de l'intégration complète (frontend + backend + DB).",
  ],
  whenToAvoid: [
    "Pour tester la validation d'un formulaire — trop lent, utiliser un test Vitest ou un test RTL.",
    "Pour tester des cas d'erreur serveur — difficile à provoquer dans un vrai navigateur, préférer les tests d'intégration Vitest.",
    "Pour tester chaque composant UI — c'est le rôle de React Testing Library.",
  ],
  exercise: {
    prompt:
      "Ouvre `e2e/navigation.spec.ts` et ajoute un test qui vérifie que la page d'une leçon (`/fr/modules/app-router/app-router-introduction`) affiche un heading de niveau 1 contenant « App Router ». Lance ensuite `npx playwright test` pour vérifier que le test passe (le serveur de dev doit être démarré ou `reuseExistingServer` doit être `true`).",
    correction: [
      "Ajouter dans le `test.describe` existant : `test('une page de leçon FR se charge', async ({ page }) => {...})`.",
      "Dans le test : `await page.goto('/fr/modules/app-router/app-router-introduction')`.",
      "Vérifier le heading : `await expect(page.getByRole('heading', { name: /App Router/i, level: 1 })).toBeVisible()`.",
      "Lancer `npx playwright test` — le test doit passer.",
    ],
  },
  quiz: [
    {
      id: "when-playwright",
      question: "Dans quel cas Playwright est-il le meilleur outil ?",
      options: [
        "Pour tester la logique de validation d'une Server Action",
        "Pour vérifier qu'une page se charge correctement avec un vrai navigateur",
        "Pour tester l'état interne d'un composant React",
        "Pour tester les transformations Zod",
      ],
      correctOptionIndex: 1,
      explanation:
        "Playwright excelle pour tester ce qui nécessite un vrai navigateur et un vrai serveur : navigation, chargement de pages, intégration complète. La logique de validation, l'état d'un composant, et les schémas Zod sont testés bien plus efficacement avec Vitest.",
    },
    {
      id: "locator-best",
      question: "Quel est le sélecteur Playwright le plus robuste pour trouver un bouton « Connexion » ?",
      options: [
        "`page.locator('.login-btn')`",
        "`page.locator('button:nth-child(2)')`",
        "`page.getByRole('button', { name: 'Connexion' })`",
        "`page.locator('[data-id=\"login\"]')`",
      ],
      correctOptionIndex: 2,
      explanation:
        "`getByRole` est le sélecteur recommandé — il teste l'accessibilité et est stable au refacto. La classe CSS et la position `nth-child` cassent dès qu'on modifie le HTML ou le CSS. `data-id` personnalisé est acceptable mais moins préférable car il nécessite de modifier le composant pour le tester.",
    },
    {
      id: "auto-wait",
      question: "Pourquoi ne faut-il pas utiliser `page.waitForTimeout(2000)` dans les tests Playwright ?",
      options: [
        "Parce que Playwright ne supporte pas `waitForTimeout`",
        "Parce que ça rend les tests lents et fragiles — Playwright attend automatiquement que les éléments soient prêts",
        "Parce que 2000 ms n'est pas suffisant dans les tests CI",
        "Parce que ça entre en conflit avec `reuseExistingServer`",
      ],
      correctOptionIndex: 1,
      explanation:
        "Playwright a des mécanismes d'attente automatiques : `expect(locator).toBeVisible()` attend jusqu'à ce que l'élément soit visible (timeout configurable). `waitForTimeout` est un délai fixe aveugle — trop court parfois, trop long d'autres fois. C'est toujours le symptôme d'un test fragile.",
    },
    {
      id: "reuseExistingServer",
      question: "À quoi sert `reuseExistingServer: !process.env.CI` dans `playwright.config.ts` ?",
      options: [
        "À désactiver les tests E2E en CI",
        "À réutiliser le serveur de dev déjà démarré en local, et à toujours démarrer un nouveau serveur en CI",
        "À réutiliser le serveur entre les fichiers de test dans le même run",
        "À activer le mode headless uniquement en CI",
      ],
      correctOptionIndex: 1,
      explanation:
        "En local (`CI` non défini), `!process.env.CI` vaut `true` : Playwright réutilise le serveur `npm run dev` s'il tourne déjà, ce qui accélère le lancement des tests. En CI (`CI=true`), il vaut `false` : Playwright démarre toujours un serveur frais, garantissant un environnement propre.",
    },
  ],
  checklist: [
    {
      id: "know-scope",
      text: "Je sais que Playwright est réservé aux parcours critiques — pas à chaque cas de test.",
    },
    {
      id: "use-role-playwright",
      text: "J'utilise `page.getByRole` et `page.getByText` plutôt que des sélecteurs CSS ou des positions `nth-child`.",
    },
    {
      id: "no-wait-timeout",
      text: "Je n'utilise pas `page.waitForTimeout` — je laisse Playwright attendre automatiquement avec `expect(...).toBeVisible()`.",
    },
    {
      id: "know-commands",
      text: "Je sais lancer `npx playwright test` et `npx playwright test --ui` pour déboguer.",
    },
    {
      id: "know-reuse-server",
      text: "Je comprends le rôle de `reuseExistingServer` : réutiliser le serveur de dev en local pour accélérer les tests.",
    },
  ],
  resources: [
    "Documentation Playwright",
    "Playwright — Locators",
    "Playwright — Best Practices",
    "Playwright Test UI Mode",
  ],
};
