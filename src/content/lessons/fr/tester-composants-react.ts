import type { LessonContent } from "../types";

export const testerComposantsReact: LessonContent = {
  slug: "tester-composants-react",
  mentalModel:
    "React Testing Library part d'un principe : tester ce que l'utilisateur voit et fait, pas comment le composant est implémenté. On cherche des éléments par leur rôle accessible (`getByRole`), leur texte visible (`getByText`), ou leur label de formulaire (`getByLabelText`). Les interactions passent par `userEvent`, qui simule de vrais événements dans l'ordre correct.",
  sections: [
    {
      title: "Principes de React Testing Library",
      body: [
        "React Testing Library (RTL) rend un composant dans un environnement jsdom et expose une API pour trouver des éléments dans le DOM comme un utilisateur les percevrait.",
        "La règle fondamentale : ne jamais chercher un élément par sa classe CSS ou son `id` interne — ces détails d'implémentation changent sans affecter le comportement. Chercher par rôle accessible, texte visible, ou label de formulaire.",
        "Le module `@testing-library/jest-dom` ajoute des matchers expressifs : `toBeInTheDocument()`, `toBeDisabled()`, `toHaveTextContent()`. Il est chargé via `setupFiles` dans `vitest.config.ts`.",
      ],
    },
    {
      title: "Rendre un composant et trouver des éléments",
      body: [
        "`render(<MonComposant prop=\"valeur\" />)` monte le composant dans un conteneur jsdom. La fonction retourne des utilitaires (`getBy*`, `queryBy*`, `findBy*`) mais on utilise généralement `screen` — qui cherche dans l'ensemble du DOM.",
        "`screen.getByRole('button', { name: 'Soumettre' })` trouve un bouton accessible dont le nom est « Soumettre ». Le nom accessible correspond au texte du bouton, à son `aria-label`, ou à l'attribut `aria-labelledby`.",
        "Différence entre `getBy*`, `queryBy*` et `findBy*` : `getBy` lève une erreur si introuvable (bon pour les assertions positives), `queryBy` retourne `null` (bon pour vérifier l'absence), `findBy` est asynchrone et attend que l'élément apparaisse.",
      ],
      codeExample: {
        language: "tsx",
        code: `import { render, screen } from "@testing-library/react"
import { LessonQuiz } from "@/components/lesson-quiz"

it("affiche le titre et les questions", () => {
  render(<LessonQuiz questions={questions} labels={labels} />)

  // Trouver par texte visible
  expect(screen.getByText("Quiz")).toBeInTheDocument()

  // Trouver par rôle + nom accessible
  expect(screen.getByRole("button", { name: "Soumettre" })).toBeInTheDocument()

  // Vérifier qu'un élément est absent (queryBy retourne null si introuvable)
  expect(screen.queryByText("Score")).not.toBeInTheDocument()
})`,
      },
    },
    {
      title: "Simuler des interactions avec userEvent",
      body: [
        "`userEvent.setup()` crée une instance qui simule les événements dans l'ordre réaliste : `pointerdown`, `pointerup`, `click`, etc. Toujours utiliser `await user.click()` — c'est une promesse.",
        "Ne pas utiliser `fireEvent` sauf cas très spécifiques — il déclenche un seul événement bas niveau sans les événements intermédiaires, ce qui peut ne pas correspondre à ce que React attend.",
        "Placer `userEvent.setup()` dans chaque test ou dans un helper — pas dans `beforeEach`, car l'instance est liée au composant rendu.",
      ],
      codeExample: {
        language: "tsx",
        code: `import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { LessonQuiz } from "@/components/lesson-quiz"

it("active le bouton quand toutes les questions sont répondues", async () => {
  const user = userEvent.setup()
  render(<LessonQuiz questions={questions} labels={labels} />)

  // Le bouton est désactivé au départ
  expect(screen.getByRole("button", { name: "Soumettre" })).toBeDisabled()

  // Cliquer sur les réponses
  await user.click(screen.getByText("Paris"))
  await user.click(screen.getByText("4"))

  // Le bouton est maintenant actif
  expect(screen.getByRole("button", { name: "Soumettre" })).not.toBeDisabled()
})`,
      },
    },
    {
      title: "Tester les états après interaction",
      body: [
        "Après avoir simulé une interaction, vérifier que le DOM reflète le nouvel état : éléments apparus, éléments disparus, textes mis à jour.",
        "Pour les éléments qui apparaissent de façon asynchrone (après une requête, après un délai), utiliser `findBy*` qui retourne une promesse et attend l'apparition de l'élément.",
        "Un composant bien testé couvre : l'état initial, chaque transition importante (interaction → nouvel état), et les états limites (aucune donnée, données invalides).",
      ],
      codeExample: {
        language: "tsx",
        code: `it("affiche le score et les explications après soumission", async () => {
  const user = userEvent.setup()
  render(<LessonQuiz questions={questions} labels={labels} />)

  // Répondre aux questions
  await user.click(screen.getByText("Paris"))  // correct
  await user.click(screen.getByText("3"))      // incorrect

  // Soumettre
  await user.click(screen.getByRole("button", { name: "Soumettre" }))

  // Vérifier les éléments apparus
  expect(screen.getByText(/Score : 1 \/ 2/)).toBeInTheDocument()
  expect(screen.getByText(/Paris est la capitale de la France\./)).toBeInTheDocument()

  // Vérifier qu'on peut recommencer
  expect(screen.getByRole("button", { name: "Recommencer" })).toBeInTheDocument()
})`,
      },
    },
    {
      title: "Réinitialisation et tests indépendants",
      body: [
        "RTL monte chaque `render()` dans un conteneur propre. Après chaque test, le DOM est nettoyé automatiquement (via `afterEach(cleanup)`, appelé automatiquement avec Vitest en mode globals).",
        "Chaque test doit être indépendant : il rend lui-même son composant avec les props nécessaires, simule ses propres interactions, et fait ses propres assertions. Pas de partage de composants rendus entre tests.",
        "Si un composant a besoin d'un contexte (TanStack Query Provider, ThemeProvider), encapsuler dans un wrapper passé à `render` : `render(<Component />, { wrapper: Providers })`.",
      ],
    },
  ],
  commonMistakes: [
    "Chercher des éléments par classe CSS (`querySelector('.btn')`) — fragile au refacto et ne teste pas l'accessibilité.",
    "Utiliser `fireEvent.click` à la place de `userEvent.click` — `fireEvent` ne simule pas la séquence complète d'événements et peut produire des faux positifs.",
    "Oublier `await` avant `user.click()` ou `user.type()` — ces opérations sont asynchrones et React peut ne pas avoir mis à jour le DOM si on n'attend pas.",
    "Tester l'état interne (valeur d'un `useState`) au lieu du DOM — ce qui compte c'est ce que l'utilisateur voit, pas les variables React.",
  ],
  bestPractices: [
    "Privilégier `getByRole` — c'est la requête la plus proche de ce qu'un utilisateur (ou lecteur d'écran) perçoit.",
    "Utiliser `screen` plutôt que les utilitaires retournés par `render` — `screen` est plus facile à déboguer et indépendant du conteneur.",
    "Quand un test échoue, utiliser `screen.debug()` pour afficher le DOM actuel dans la console.",
    "Nommer les tests à la façon d'une spécification utilisateur : `it('affiche le score après soumission du quiz', ...)`.",
  ],
  whenToUse: [
    "Pour tester les Client Components qui ont un comportement interactif (état, événements).",
    "Pour vérifier qu'un composant affiche correctement ses props.",
    "Pour tester les états visuels d'un composant (vide, chargé, erreur, désactivé).",
  ],
  whenToAvoid: [
    "Pour tester les Server Components — ils ne contiennent pas de logique interactive et sont mieux vérifiés par un test E2E ou en inspectant le HTML rendu.",
    "Pour tester la logique d'une Server Action — utiliser un test d'intégration Vitest dédié.",
  ],
  exercise: {
    prompt:
      "Regarde le composant `LessonQuiz` dans `src/components/lesson-quiz.tsx` et les tests existants dans `src/components/__tests__/lesson-quiz.test.tsx`. Ajoute un test qui vérifie qu'après un retry (clic sur « Recommencer »), le bouton « Soumettre » est à nouveau désactivé. Consulte les tests existants pour t'inspirer de la structure et des données de test.",
    correction: [
      "Dans le fichier de test, ajouter un nouveau `it('réinitialise le quiz après le retry', async () => {...})`.",
      "Créer `const user = userEvent.setup()` et rendre le composant avec `render(<LessonQuiz questions={questions} labels={labels} />)`.",
      "Répondre à toutes les questions : `await user.click(screen.getByText('Paris'))` et `await user.click(screen.getByText('4'))`.",
      "Soumettre : `await user.click(screen.getByRole('button', { name: 'Soumettre' }))`.",
      "Cliquer sur Recommencer : `await user.click(screen.getByRole('button', { name: 'Recommencer' }))`.",
      "Vérifier que le bouton Soumettre est à nouveau désactivé : `expect(screen.getByRole('button', { name: 'Soumettre' })).toBeDisabled()`.",
    ],
  },
  quiz: [
    {
      id: "getByRole",
      question: "Pourquoi `getByRole('button', { name: 'Soumettre' })` est-il préféré à `querySelector('.btn-submit')` ?",
      options: [
        "Parce que `getByRole` est plus rapide",
        "Parce qu'il teste l'accessibilité et le comportement visible, pas un détail CSS qui peut changer sans impact",
        "Parce que `querySelector` ne fonctionne pas avec jsdom",
        "Parce que `getByRole` supporte le TypeScript",
      ],
      correctOptionIndex: 1,
      explanation:
        "`getByRole` trouve les éléments par leur rôle ARIA et leur nom accessible — exactement ce qu'un utilisateur ou un lecteur d'écran verrait. Un refacto CSS qui renomme la classe `.btn-submit` ne cassera pas ce test. En revanche, si le bouton change de texte ou perd son accessibilité, le test échouera — ce qui est souhaitable.",
    },
    {
      id: "userEvent-vs-fireEvent",
      question: "Quelle est la différence entre `userEvent.click` et `fireEvent.click` ?",
      options: [
        "`userEvent.click` est synchrone, `fireEvent.click` est asynchrone",
        "`userEvent.click` simule la séquence complète d'événements (pointerdown, pointerup, click) ; `fireEvent.click` déclenche seulement l'événement click",
        "`fireEvent.click` est recommandé pour les composants avec `useState`",
        "Il n'y a pas de différence pour les composants React",
      ],
      correctOptionIndex: 1,
      explanation:
        "`userEvent.click` simule le comportement complet d'un clic : `pointerover`, `pointerdown`, `mousedown`, `pointerup`, `mouseup`, `click`. `fireEvent.click` envoie seulement l'événement `click`. Certains composants React écoutent les événements intermédiaires — `userEvent` est plus fidèle au comportement réel du navigateur.",
    },
    {
      id: "queryBy-vs-getBy",
      question: "Quelle requête utiliser pour vérifier qu'un élément **n'est pas** dans le DOM ?",
      options: [
        "`screen.getByText('Score')` + `not.toBeInTheDocument()`",
        "`screen.queryByText('Score')` + `not.toBeInTheDocument()`",
        "`screen.findByText('Score')` + `not.toBeInTheDocument()`",
        "`screen.getByText('Score')` + `toBeNull()`",
      ],
      correctOptionIndex: 1,
      explanation:
        "`getByText` lève une erreur si l'élément est introuvable — on ne peut pas l'utiliser pour vérifier une absence. `queryByText` retourne `null` si l'élément n'est pas dans le DOM, ce qui permet de faire `expect(...).not.toBeInTheDocument()`. `findByText` est asynchrone et attend l'apparition — pas adapté pour une vérification d'absence.",
    },
    {
      id: "async-await",
      question: "Pourquoi faut-il `await user.click()` et non pas `user.click()` sans await ?",
      options: [
        "Parce que `userEvent` est une librairie basée sur des Promises",
        "Parce que React met à jour le DOM de façon asynchrone et le `await` laisse le temps aux state updates de se propager",
        "Parce que `await` est obligatoire avec toutes les fonctions en TypeScript",
        "Parce que jsdom simule les événements en différé",
      ],
      correctOptionIndex: 1,
      explanation:
        "`user.click()` retourne une Promise. Sans `await`, React n'a pas eu le temps de traiter l'événement et de re-rendre le composant avant les assertions. Avec `await`, on s'assure que toutes les mises à jour d'état déclenchées par le clic sont appliquées avant de vérifier le DOM.",
    },
  ],
  checklist: [
    {
      id: "use-screen",
      text: "J'utilise `screen` pour chercher des éléments — pas les utilitaires retournés directement par `render`.",
    },
    {
      id: "use-role",
      text: "Je cherche les éléments par `getByRole`, `getByText` ou `getByLabelText` — jamais par classe CSS ou `data-testid`.",
    },
    {
      id: "use-userEvent",
      text: "J'utilise `userEvent.setup()` et `await user.click()` pour simuler les interactions — pas `fireEvent`.",
    },
    {
      id: "test-queryBy-absence",
      text: "J'utilise `queryByText` (pas `getByText`) pour vérifier qu'un élément est absent du DOM.",
    },
    {
      id: "test-states",
      text: "Je teste au minimum l'état initial et les transitions importantes du composant.",
    },
  ],
  resources: [
    "Documentation React Testing Library",
    "Documentation @testing-library/user-event",
    "Queries de React Testing Library — priorité recommandée",
    "Jest DOM — matchers disponibles",
  ],
};
