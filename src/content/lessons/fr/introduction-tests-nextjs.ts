import type { LessonContent } from "../types";

export const introductionTestsNextjs: LessonContent = {
  slug: "introduction-tests-nextjs",
  mentalModel:
    "Une application Next.js se teste à trois niveaux : **unitaire** (une fonction pure, sans dépendances, < 10 ms), **intégration** (une Server Action avec ses mocks de Prisma et d'auth), et **E2E** (un vrai navigateur sur un vrai serveur). Outil par niveau : Vitest pour unitaire/intégration, Playwright pour E2E. Plus un test est bas dans la pyramide, plus il est rapide, stable, et doit être nombreux.",
  sections: [
    {
      title: "Pourquoi tester une application Next.js",
      body: [
        "Next.js mêle du code serveur (Server Components, Server Actions) et du code client (Client Components). Sans tests, une modification dans une Server Action peut casser l'interface en silence — TypeScript ne l'attrapera pas à la compilation.",
        "Les tests permettent de détecter les régressions avant le déploiement, de documenter le comportement attendu, et de refactoriser avec confiance.",
        "L'objectif n'est pas une couverture à 100 % — c'est de tester ce qui compte : les chemins critiques, les cas limites, les règles métier.",
      ],
    },
    {
      title: "La pyramide des tests",
      body: [
        "**Tests unitaires** — testent une seule unité (fonction, schéma Zod, composant) de façon isolée. Rapides (< 10 ms), nombreux, sans effets de bord. Exemple : valider un schéma Zod.",
        "**Tests d'intégration** — testent plusieurs unités ensemble avec des mocks : une Server Action, ses appels Prisma mockés, sa vérification d'auth mockée. Toujours rapides, mais couvrent plus de logique.",
        "**Tests E2E** — simulent un vrai utilisateur dans un vrai navigateur sur un vrai serveur. Lents (plusieurs secondes), fragiles si mal écrits, mais donnent la meilleure confiance sur l'ensemble du parcours.",
        "La règle : beaucoup d'unitaires, quelques intégrations, peu d'E2E. Un bug dans la validation Zod se détecte en 5 ms — pas besoin de Playwright pour ça.",
      ],
    },
    {
      title: "Vitest — tests unitaires et d'intégration",
      body: [
        "Vitest est compatible avec la syntaxe Jest (`describe`, `it`, `expect`, `vi.mock`) mais bien plus rapide. Il est le choix naturel pour les projets Next.js / Vite.",
        "Il tourne dans Node.js. Pour les composants React, on configure l'environnement `jsdom` dans `vitest.config.ts`.",
        "Le fichier `setupFiles` initialise `@testing-library/jest-dom` pour accéder aux matchers DOM (`toBeInTheDocument`, `toBeDisabled`, etc.).",
      ],
      codeExample: {
        language: "ts",
        code: `// vitest.config.ts
import { defineConfig } from "vitest/config"
import react from "@vitejs/plugin-react"
import path from "path"

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["src/test/setup.ts"],
    exclude: ["node_modules", "e2e"],
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
})`,
      },
    },
    {
      title: "React Testing Library — tester les composants",
      body: [
        "React Testing Library (RTL) rend des composants React dans jsdom et permet d'interagir avec eux comme un utilisateur le ferait.",
        "La philosophie : tester le **comportement visible**, pas l'implémentation. On cherche des éléments par leur rôle (`getByRole`), leur texte (`getByText`), ou leur label (`getByLabelText`) — jamais par `className` ou structure interne.",
        "`@testing-library/user-event` simule les interactions clavier et souris dans le bon ordre, avec les bons événements.",
      ],
    },
    {
      title: "Playwright — tests E2E",
      body: [
        "Playwright lance un vrai navigateur (Chromium, Firefox, WebKit) et pilote l'application exactement comme un utilisateur humain : navigation, clics, saisie, vérification visuelle.",
        "Contrairement à Vitest, Playwright démarre réellement le serveur Next.js (ou s'y connecte s'il tourne déjà). Les tests sont lents mais testent l'intégration complète.",
        "La configuration `playwright.config.ts` définit le `baseURL`, les navigateurs cibles, et la commande `webServer` pour démarrer le serveur de dev automatiquement.",
      ],
      codeExample: {
        language: "ts",
        code: `// playwright.config.ts
import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: "http://localhost:3000" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
  },
})`,
      },
    },
    {
      title: "Organisation dans ce projet",
      body: [
        "Tests Vitest : dans des dossiers `__tests__/` à côté du code — `src/actions/__tests__/`, `src/components/__tests__/`. Extension `.test.ts` ou `.test.tsx`.",
        "Tests Playwright : dans `e2e/` à la racine. Extension `.spec.ts`.",
        "Commandes : `npx vitest run` pour lancer les tests unitaires/intégration en une fois, `npx playwright test` pour les E2E.",
      ],
      codeExample: {
        language: "bash",
        code: `# Tests unitaires / intégration (Vitest)
npx vitest run

# Mode watch pendant le développement
npx vitest

# Tests E2E — démarre le serveur automatiquement si besoin
npx playwright test`,
      },
    },
  ],
  commonMistakes: [
    "Utiliser Playwright pour tester la logique d'une Server Action — Vitest avec des mocks est 100× plus rapide et donne un meilleur contrôle sur les cas d'erreur.",
    "Tester l'implémentation plutôt que le comportement : vérifier qu'une méthode privée a été appelée plutôt que ce que l'utilisateur reçoit.",
    "Oublier `vi.clearAllMocks()` dans `beforeEach` — un mock configuré dans un test peut affecter les suivants.",
  ],
  bestPractices: [
    "Commencer par les tests unitaires sur les schémas Zod — zéro config spéciale, retour immédiat.",
    "Placer les tests à côté du code testé (`__tests__/`), pas dans un dossier global `tests/`.",
    "Nommer les tests comme des spécifications : `it('retourne UNAUTHENTICATED si aucune session', ...)`.",
    "Réserver les tests E2E aux parcours critiques : login, formulaire principal, navigation clé.",
  ],
  whenToUse: [
    "Test unitaire : pour toute logique pure (schéma Zod, fonction utilitaire, calcul).",
    "Test d'intégration Vitest : pour les Server Actions avec leurs dépendances mockées.",
    "Test E2E Playwright : pour les parcours utilisateurs critiques de bout en bout.",
  ],
  whenToAvoid: [
    "E2E pour tester la validation côté serveur — trop lent, trop fragile. Préférer un test d'intégration Vitest.",
    "Tester des détails d'implémentation qui changeront lors d'un refacto sans changer le comportement observable.",
  ],
  exercise: {
    prompt:
      "Regarde la configuration Vitest dans `vitest.config.ts` et le fichier de setup dans `src/test/setup.ts`. Ensuite, lance `npx vitest run` et observe les résultats. Combien de tests passent ? Quelle est leur durée totale ?",
    correction: [
      "Ouvrir un terminal et lancer `npx vitest run`.",
      "Observer le résumé : nombre de fichiers de test, nombre de tests, durée.",
      "Identifier les suites : `checklist.test.ts`, `favorites.test.ts`, `progress.test.ts`, `lesson-quiz.test.tsx`.",
      "Tous les tests devraient passer. Si un test échoue, lire le message d'erreur attentivement.",
    ],
  },
  quiz: [
    {
      id: "pyramid-level",
      question: "Quelle est la principale caractéristique des tests unitaires par rapport aux tests E2E ?",
      options: [
        "Ils sont plus proches de l'expérience utilisateur réelle",
        "Ils sont rapides, nombreux et testent une unité isolée",
        "Ils utilisent un vrai navigateur",
        "Ils testent l'intégration complète de l'application",
      ],
      correctOptionIndex: 1,
      explanation:
        "Les tests unitaires sont rapides (< 10 ms) et isolent une seule unité. Ils constituent la base de la pyramide : nombreux, stables, fiables. Les tests E2E sont à l'opposé — précieux pour les parcours critiques, mais trop coûteux pour chaque cas d'usage.",
    },
    {
      id: "tool-choice",
      question: "Quel outil utiliser pour tester le comportement d'une Server Action ?",
      options: [
        "Playwright — car les Server Actions tournent côté serveur",
        "Vitest avec vi.mock — pour isoler la logique sans démarrer le serveur",
        "Cypress — car il gère mieux les requêtes réseau",
        "Jest — car Vitest n'est pas compatible avec Next.js",
      ],
      correctOptionIndex: 1,
      explanation:
        "Vitest avec `vi.mock` est le bon choix : on mock Prisma et auth, et on teste chaque cas en quelques millisecondes. Playwright démarrerait tout le serveur, serait 100× plus lent, et rendrait difficile de tester les cas d'erreur (session nulle, donnée invalide).",
    },
    {
      id: "rtl-philosophy",
      question: "Selon la philosophie de React Testing Library, comment trouver un bouton dans un test ?",
      options: [
        "`document.querySelector('.btn-submit')`",
        "`wrapper.find(Button)` — par le composant React",
        "`screen.getByRole('button', { name: 'Soumettre' })`",
        "`screen.getByTestId('submit-button')`",
      ],
      correctOptionIndex: 2,
      explanation:
        "`getByRole` avec un nom accessible est la méthode recommandée — elle teste ce qu'un utilisateur (ou un lecteur d'écran) voit. `getByTestId` est à éviter car il ne correspond à rien de visible pour l'utilisateur. `querySelector` par classe est fragile au refacto CSS.",
    },
    {
      id: "playwright-vs-vitest",
      question: "Quelle est la principale différence entre un test Playwright et un test Vitest ?",
      options: [
        "Playwright utilise TypeScript, Vitest utilise JavaScript",
        "Playwright lance un vrai navigateur avec un vrai serveur Next.js ; Vitest tourne dans Node.js",
        "Playwright ne peut pas tester l'authentification",
        "Vitest est plus précis pour les assertions visuelles",
      ],
      correctOptionIndex: 1,
      explanation:
        "Playwright lance un vrai navigateur et s'appuie sur le serveur Next.js qui tourne. Vitest tourne dans Node.js avec jsdom pour simuler le DOM — sans serveur, sans base de données, beaucoup plus rapide. Les deux se complètent : Vitest pour la logique, Playwright pour les parcours.",
    },
  ],
  checklist: [
    {
      id: "understand-pyramid",
      text: "Je comprends les trois niveaux de tests et quand utiliser chacun (unitaire, intégration, E2E).",
    },
    {
      id: "know-vitest",
      text: "Je sais que Vitest remplace Jest dans ce projet et est compatible avec sa syntaxe (`describe`, `it`, `expect`, `vi.mock`).",
    },
    {
      id: "know-rtl",
      text: "Je comprends la philosophie de React Testing Library : tester le comportement visible, pas l'implémentation.",
    },
    {
      id: "know-playwright",
      text: "Je sais que Playwright lance un vrai navigateur et est réservé aux parcours utilisateurs critiques.",
    },
    {
      id: "know-structure",
      text: "Je sais où placer les tests : `__tests__/` à côté du code pour Vitest, `e2e/` à la racine pour Playwright.",
    },
  ],
  resources: [
    "Documentation Vitest",
    "Documentation React Testing Library",
    "Documentation Playwright",
    "The Testing Trophy — Kent C. Dodds",
  ],
};
