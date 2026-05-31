import type { LessonContent } from "../types";

export const userefDom: LessonContent = {
  slug: "useref-dom",
  mentalModel:
    "`useRef(initialValue)` retourne un objet `{ current: value }` dont la **référence reste stable entre les rendus**. Modifier `ref.current` ne déclenche pas de re-render. Double usage : accéder à un nœud DOM en passant la ref à `ref={}`, ou stocker une valeur mutable qui doit persister sans déclencher de rendu.",
  sections: [
    {
      title: "Deux usages distincts de useRef",
      body: [
        "Accès DOM : passer `ref` à un élément JSX (`<input ref={inputRef} />`) connecte la ref au nœud DOM réel. `inputRef.current` est alors l'élément HTML, disponible dans les effets et handlers.",
        "Valeur persistante : stocker une valeur qui doit survivre aux re-renders sans en provoquer. Typiquement un timer ID, un flag \"composant monté\", une valeur précédente.",
        "La différence avec `useState` : changer `ref.current` est silencieux — React ne sait pas que la valeur a changé et ne re-rend pas. C'est une feature, pas un bug.",
      ],
    },
    {
      title: "Accéder à un élément DOM",
      body: [
        "Pour accéder à un élément DOM : créer `const ref = useRef<HTMLInputElement>(null)`, passer `ref={ref}` à l'élément, puis lire `ref.current` dans un handler ou `useEffect`.",
        "La ref est disponible dans `useEffect` (après le rendu) et dans les handlers événements (lors de l'interaction). Elle n'est pas disponible pendant le rendu — `ref.current` est `null` au premier rendu.",
        "Cas d'usage typiques : `focus()` programmatique, lire la taille (`getBoundingClientRect`), déclencher un `click()` ou `scroll()`.",
      ],
      codeExample: {
        language: "tsx",
        code: `import { useRef } from "react"

function SearchInput() {
  const inputRef = useRef<HTMLInputElement>(null)

  function handleButtonClick() {
    // Accès direct au DOM — pas de state nécessaire
    inputRef.current?.focus()
  }

  return (
    <div>
      <input ref={inputRef} type="text" placeholder="Recherche..." />
      <button onClick={handleButtonClick}>
        Mettre le focus
      </button>
    </div>
  )
}

// Exemple : scroll vers un élément
function Article() {
  const titleRef = useRef<HTMLHeadingElement>(null)

  return (
    <>
      <button onClick={() => titleRef.current?.scrollIntoView()}>
        Aller au titre
      </button>
      <h1 ref={titleRef}>Mon article</h1>
    </>
  )
}`,
      },
    },
    {
      title: "Stocker une valeur entre les rendus",
      body: [
        "Parfois on a besoin de retenir une valeur entre les rendus sans déclencher de re-render. `useRef` est la solution — c'est une \"boîte\" que React ne surveille pas.",
        "Cas typique : stocker l'ID d'un timer (`setInterval`) pour pouvoir l'annuler plus tard. Stocker dans du state provoquerait un re-render inutile à chaque changement.",
        "Autre cas courant : garder la **valeur précédente** d'une prop ou d'un state pour la comparer avec la valeur actuelle.",
      ],
      codeExample: {
        language: "tsx",
        code: `import { useRef, useEffect, useState } from "react"

// Stocker un timer ID
function Stopwatch() {
  const [running, setRunning] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setElapsed(e => e + 100)
      }, 100)
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [running])

  return (
    <div>
      <p>{(elapsed / 1000).toFixed(1)}s</p>
      <button onClick={() => setRunning(r => !r)}>
        {running ? "Pause" : "Démarrer"}
      </button>
    </div>
  )
}

// Garder la valeur précédente
function usePrevious<T>(value: T): T | undefined {
  const prevRef = useRef<T | undefined>(undefined)
  useEffect(() => {
    prevRef.current = value
  })
  return prevRef.current
}`,
      },
    },
    {
      title: "useRef vs useState — quand choisir",
      body: [
        "Choisir `useState` si le changement de valeur doit déclencher un re-render pour mettre à jour l'affichage.",
        "Choisir `useRef` si la valeur est utilisée dans des handlers ou effets mais ne doit jamais apparaître directement dans le JSX rendu.",
        "Un anti-pattern courant : lire `ref.current` dans le JSX rendu (`<p>{ref.current}</p>`). Si la valeur change, React ne sait pas qu'il faut re-rendre — l'affichage reste stale. Utiliser `useState` dans ce cas.",
      ],
      codeExample: {
        language: "tsx",
        code: `// ✅ useState — la valeur s'affiche, le rendu doit se mettre à jour
const [count, setCount] = useState(0)
return <p>Compteur : {count}</p>

// ✅ useRef — la valeur n'est utilisée que dans un handler, pas dans le JSX
const latestValue = useRef(0)
function handleSave() {
  // Toujours la valeur la plus récente, même dans une closure stale
  saveToServer(latestValue.current)
}

// ❌ Anti-pattern — ref.current dans le JSX, l'affichage ne se met pas à jour
const countRef = useRef(0)
countRef.current += 1
return <p>Compteur : {countRef.current}</p> // toujours 1 affiché!`,
      },
    },
  ],
  commonMistakes: [
    "Lire `ref.current` pendant le rendu et l'afficher dans le JSX — le composant ne se re-rend pas quand `ref.current` change, l'affichage reste stale.",
    "Accéder à `ref.current` avant que le composant soit monté — la ref est `null` pendant le premier rendu ; elle n'est disponible que dans `useEffect` et les handlers.",
    "Utiliser `useRef` là où `useState` est nécessaire, parce qu'on veut éviter un re-render — si la valeur doit s'afficher, il faut `useState`.",
    "Typer la ref `useRef<HTMLInputElement>()` sans `null` comme valeur initiale — TypeScript exigera que `current` ne soit pas `null`, ce qui peut causer des erreurs.",
  ],
  bestPractices: [
    "Toujours initialiser avec `null` pour les refs DOM : `useRef<HTMLElement>(null)`.",
    "Utiliser le chaînage optionnel `ref.current?.focus()` pour éviter les erreurs si la ref n'est pas encore attachée.",
    "Ne jamais lire `ref.current` dans le JSX rendu — uniquement dans les handlers et les effets.",
    "Pour forwardRef (exposer une ref à un composant parent), utiliser `React.forwardRef` avec `useImperativeHandle` si on veut contrôler ce qui est exposé.",
  ],
  whenToUse: [
    "Accéder directement à un élément DOM : focus, scroll, mesure de taille.",
    "Stocker un timer ID ou un identifiant d'abonnement pour pouvoir l'annuler.",
    "Garder la valeur précédente d'un state ou d'une prop pour comparaison.",
    "Éviter les closures stale dans des handlers qui ont besoin d'une valeur toujours fraîche.",
  ],
  whenToAvoid: [
    "Quand la valeur doit s'afficher dans le JSX — utiliser `useState`.",
    "Pour partager de l'état entre composants — utiliser `useState` + props ou Zustand.",
    "Comme substitut à `useState` pour \"éviter les re-renders\" — si la valeur doit être réactive, il faut `useState`.",
  ],
  exercise: {
    prompt:
      "Crée un composant `VideoPlayer` avec une balise `<video>` native. Utilise `useRef<HTMLVideoElement>(null)` pour y accéder. Ajoute deux boutons : \"Lecture\" qui appelle `videoRef.current?.play()` et \"Pause\" qui appelle `videoRef.current?.pause()`. Le composant ne doit avoir aucun `useState` — l'état de lecture est géré directement par l'élément DOM.",
    correction: [
      "Créer `const videoRef = useRef<HTMLVideoElement>(null)`.",
      "Passer `ref={videoRef}` à la balise `<video src='...'>`.",
      "Bouton Lecture : `onClick={() => videoRef.current?.play()}`.",
      "Bouton Pause : `onClick={() => videoRef.current?.pause()}`.",
      "Aucun `useState` nécessaire — on pilote l'API DOM directement via la ref.",
    ],
  },
  quiz: [
    {
      id: "useref-rerender",
      question: "Que se passe-t-il quand on modifie `ref.current` ?",
      options: [
        "React déclenche un re-render pour mettre à jour l'affichage",
        "Rien de spécial — React ne surveille pas `ref.current`, aucun re-render n'est déclenché",
        "React lève une erreur car les refs sont immuables",
        "La valeur est réinitialisée au prochain rendu",
      ],
      correctOptionIndex: 1,
      explanation:
        "`ref.current` est une propriété mutable d'un objet ordinaire. React ne l'observe pas. La modifier ne déclenche pas de re-render. C'est exactement pour ça qu'on l'utilise pour stocker des valeurs qui n'ont pas besoin de provoquer un re-render (timer IDs, flags, valeurs précédentes).",
    },
    {
      id: "useref-timing",
      question: "À quel moment `ref.current` est-il disponible (non null) pour une ref DOM ?",
      options: [
        "Pendant le rendu, dès que l'élément JSX est déclaré",
        "Après le premier rendu, dans un `useEffect` ou un handler événement",
        "Immédiatement après `useRef(null)`",
        "Uniquement dans le composant parent",
      ],
      correctOptionIndex: 1,
      explanation:
        "React attache la ref au DOM après avoir rendu le composant. Pendant le rendu lui-même, `ref.current` est encore `null`. C'est pourquoi on accède à la ref dans `useEffect` (qui s'exécute après le rendu) ou dans les handlers utilisateur (qui se déclenchent après le rendu initial).",
    },
    {
      id: "useref-vs-usestate",
      question: "On veut afficher le nombre de fois qu'un bouton a été cliqué. `useRef` ou `useState` ?",
      options: [
        "`useRef` — pour éviter les re-renders inutiles",
        "`useState` — car la valeur s'affiche dans le JSX et doit déclencher un re-render quand elle change",
        "Les deux sont équivalents pour cet usage",
        "`useRef` si le compteur est petit, `useState` si grand",
      ],
      correctOptionIndex: 1,
      explanation:
        "La valeur doit s'afficher dans le JSX. Si on utilise `useRef`, React ne sait pas que la valeur a changé et l'affichage reste stale. `useState` est la bonne réponse : chaque `setCount` déclenche un re-render qui met à jour l'affichage.",
    },
  ],
  checklist: [
    {
      id: "understand-ref-stable",
      text: "Je comprends que `ref.current` peut être modifié sans déclencher de re-render — c'est sa différence fondamentale avec `useState`.",
    },
    {
      id: "know-dom-ref",
      text: "Je sais attacher une ref à un élément DOM avec `ref={myRef}` et l'utiliser dans un handler ou un `useEffect`.",
    },
    {
      id: "know-ref-timing",
      text: "Je sais que `ref.current` est `null` pendant le rendu — je n'y accède que dans les handlers et les effets.",
    },
    {
      id: "know-useref-vs-usestate",
      text: "Je choisit `useRef` pour les valeurs qui n'ont pas besoin d'être affichées, et `useState` pour les valeurs réactives.",
    },
  ],
};
