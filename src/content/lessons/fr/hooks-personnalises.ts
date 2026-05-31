import type { LessonContent } from "../types";

export const hooksPersonnalises: LessonContent = {
  slug: "hooks-personnalises",
  mentalModel:
    "Un hook personnalisé est une fonction JavaScript ordinaire dont le nom commence par `use` et qui appelle d'autres hooks. Il extrait une logique d'état réutilisable hors d'un composant. Le composant récupère l'interface (valeurs, handlers) sans connaître les détails internes. Chaque appel du hook crée un état isolé — deux composants qui utilisent le même hook ne partagent pas leur état.",
  sections: [
    {
      title: "Pourquoi créer un hook personnalisé",
      body: [
        "Quand la même logique avec `useState` / `useEffect` / `useRef` se répète dans plusieurs composants, c'est le signal pour extraire un hook personnalisé.",
        "Un hook personnalisé ne retourne pas du JSX — il retourne des valeurs et des fonctions. C'est uniquement de la logique d'état, pas de l'UI.",
        "La règle de nommage `use` est obligatoire : elle permet à React et aux linters (règle `rules-of-hooks`) de vérifier que le hook n'est pas appelé conditionnellement.",
      ],
    },
    {
      title: "Anatomie d'un hook personnalisé",
      body: [
        "Un hook personnalisé est une fonction qui peut appeler `useState`, `useEffect`, `useRef`, `useCallback` et tous les autres hooks.",
        "Il reçoit des paramètres en entrée et retourne exactement ce dont les composants qui l'utilisent ont besoin — ni plus, ni moins.",
        "Convention : placer les hooks dans `src/hooks/` avec le préfixe `use-` dans le nom de fichier (`use-window-size.ts`, `use-local-storage.ts`).",
      ],
      codeExample: {
        language: "tsx",
        code: `// src/hooks/use-local-storage.ts
import { useState, useEffect } from "react"

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    // Initialisation lazy : lire localStorage une seule fois
    if (typeof window === "undefined") return initialValue
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue] as const
}

// Usage dans un composant — l'interface est simple
function ThemeToggle() {
  const [theme, setTheme] = useLocalStorage("theme", "light")

  return (
    <button onClick={() => setTheme(t => t === "light" ? "dark" : "light")}>
      Thème : {theme}
    </button>
  )
}`,
      },
    },
    {
      title: "Hook de fetch de données",
      body: [
        "Un pattern très commun : encapsuler `useEffect` + `useState` pour gérer le chargement, les données et les erreurs dans un hook réutilisable.",
        "Dans Next.js, ce type de hook reste utile pour des données spécifiques au client (pas disponibles côté serveur) ou quand TanStack Query n'est pas configuré pour un cas particulier.",
        "Le hook retourne `{ data, isLoading, error }` — une interface cohérente quelle que soit l'API fetchée.",
      ],
      codeExample: {
        language: "tsx",
        code: `// src/hooks/use-fetch.ts
import { useState, useEffect } from "react"

type FetchState<T> = {
  data: T | null
  isLoading: boolean
  error: string | null
}

export function useFetch<T>(url: string): FetchState<T> {
  const [state, setState] = useState<FetchState<T>>({
    data: null,
    isLoading: true,
    error: null,
  })

  useEffect(() => {
    let cancelled = false

    setState({ data: null, isLoading: true, error: null })

    fetch(url)
      .then(res => {
        if (!res.ok) throw new Error(\`HTTP \${res.status}\`)
        return res.json() as Promise<T>
      })
      .then(data => {
        if (!cancelled) setState({ data, isLoading: false, error: null })
      })
      .catch(err => {
        if (!cancelled) setState({ data: null, isLoading: false, error: err.message })
      })

    // Cleanup : ignore les résultats si le composant est démonté ou url change
    return () => { cancelled = true }
  }, [url])

  return state
}

// Usage
function UserCard({ userId }: { userId: string }) {
  const { data: user, isLoading, error } = useFetch<User>(\`/api/users/\${userId}\`)

  if (isLoading) return <p>Chargement...</p>
  if (error) return <p>Erreur : {error}</p>
  return <p>{user?.name}</p>
}`,
      },
    },
    {
      title: "Hook de formulaire simple",
      body: [
        "Les hooks personnalisés permettent aussi de gérer l'état d'un formulaire simple sans React Hook Form, quand le formulaire est trop simple pour justifier une dépendance.",
        "Le hook expose les valeurs, les handlers de changement, une fonction de reset et les erreurs de validation.",
        "La logique de validation reste dans le hook — les composants restent déclaratifs.",
      ],
      codeExample: {
        language: "tsx",
        code: `// src/hooks/use-form-field.ts
import { useState, useCallback } from "react"

export function useFormField(initialValue = "") {
  const [value, setValue] = useState(initialValue)
  const [error, setError] = useState<string | null>(null)

  const onChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value)
    setError(null) // Reset l'erreur dès que l'utilisateur modifie
  }, [])

  const validate = useCallback((rules: { required?: boolean; minLength?: number }) => {
    if (rules.required && !value.trim()) {
      setError("Ce champ est requis")
      return false
    }
    if (rules.minLength && value.length < rules.minLength) {
      setError(\`Minimum \${rules.minLength} caractères\`)
      return false
    }
    return true
  }, [value])

  const reset = useCallback(() => {
    setValue(initialValue)
    setError(null)
  }, [initialValue])

  return { value, onChange, error, validate, reset }
}

// Usage
function SimpleForm() {
  const name = useFormField("")
  const email = useFormField("")

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const valid = name.validate({ required: true, minLength: 2 })
              && email.validate({ required: true })
    if (!valid) return
    // soumettre...
  }

  return (
    <form onSubmit={handleSubmit}>
      <input value={name.value} onChange={name.onChange} />
      {name.error && <p>{name.error}</p>}
      <input value={email.value} onChange={email.onChange} type="email" />
      {email.error && <p>{email.error}</p>}
      <button type="submit">Envoyer</button>
    </form>
  )
}`,
      },
    },
    {
      title: "État isolé par instance",
      body: [
        "Chaque appel d'un hook personnalisé crée un état **indépendant**. Deux composants qui utilisent `useLocalStorage('theme', 'light')` ont chacun leur propre state — ils ne sont pas synchronisés.",
        "Pour partager un état entre composants, il faut remonter le state dans un ancêtre commun, utiliser un store Zustand, ou passer par un contexte React.",
        "C'est une différence fondamentale avec les stores globaux : un hook personnalisé encapsule du state local, pas du state global.",
      ],
      codeExample: {
        language: "tsx",
        code: `function ComponentA() {
  const [count, increment] = useCounter(0)
  // count = 0, indépendant
  return <button onClick={increment}>{count}</button>
}

function ComponentB() {
  const [count, increment] = useCounter(0)
  // count = 0, indépendant — ce n'est PAS le même state que ComponentA
  return <button onClick={increment}>{count}</button>
}

// Pour partager, remonter dans l'ancêtre ou utiliser Zustand
function Parent() {
  const [count, increment] = useCounter(0) // state partagé
  return (
    <>
      <ComponentA count={count} onIncrement={increment} />
      <ComponentB count={count} onIncrement={increment} />
    </>
  )
}`,
      },
    },
  ],
  commonMistakes: [
    "Nommer un hook sans le préfixe `use` — React ne peut pas vérifier les règles des hooks, et ESLint ne détecte pas les appels conditionnels.",
    "Appeler un hook personnalisé conditionnellement (`if (x) useMyHook()`) — violation des règles des hooks, React plantera.",
    "Retourner du JSX depuis un hook personnalisé — un hook retourne des valeurs et fonctions, jamais du JSX. Pour du JSX réutilisable, créer un composant.",
    "Penser que deux composants qui utilisent le même hook partagent leur état — chaque appel crée un état isolé.",
  ],
  bestPractices: [
    "Placer les hooks dans `src/hooks/` avec le fichier nommé `use-<nom>.ts`.",
    "Retourner un objet nommé plutôt qu'un tableau si le hook expose plus de 2 valeurs — `{ value, onChange, error }` est plus lisible que `[a, b, c]`.",
    "Documenter l'interface retournée avec des types TypeScript explicites.",
    "Tester les hooks avec `renderHook` de React Testing Library plutôt que via un composant wrapper.",
  ],
  whenToUse: [
    "Quand la même combinaison de `useState`/`useEffect` apparaît dans plus d'un composant.",
    "Pour encapsuler des interactions avec des APIs externes (localStorage, navigator, WebSocket).",
    "Pour séparer la logique d'état de l'affichage dans un composant complexe.",
  ],
  whenToAvoid: [
    "Pour extraire du JSX réutilisable — créer un composant à la place.",
    "Pour partager un état global — utiliser Zustand ou un contexte React.",
    "Si la logique n'est utilisée que dans un seul composant et ne sera probablement pas réutilisée — l'inline est plus simple.",
  ],
  exercise: {
    prompt:
      "Crée un hook `useDebounce<T>(value: T, delay: number): T` dans `src/hooks/use-debounce.ts`. Il retourne la valeur \"débounced\" — c'est-à-dire que la valeur retournée ne se met à jour qu'après `delay` ms sans changement. Utiliser `useState` + `useEffect` avec un `setTimeout` et son cleanup. Ce hook est utile pour éviter de lancer une recherche API à chaque frappe.",
    correction: [
      "Créer `const [debouncedValue, setDebouncedValue] = useState(value)`.",
      "Dans `useEffect`, créer `const timer = setTimeout(() => setDebouncedValue(value), delay)`.",
      "Retourner `() => clearTimeout(timer)` comme cleanup — si `value` change avant le délai, l'ancien timer est annulé.",
      "Tableau de dépendances : `[value, delay]`.",
      "Retourner `debouncedValue`.",
    ],
  },
  quiz: [
    {
      id: "custom-hook-naming",
      question: "Pourquoi le nom d'un hook personnalisé doit-il commencer par `use` ?",
      options: [
        "C'est une convention de style uniquement, sans impact fonctionnel",
        "Cela permet à React et aux linters de vérifier que les règles des hooks sont respectées (pas d'appel conditionnel)",
        "Cela améliore les performances de React",
        "C'est requis par TypeScript pour inférer les types correctement",
      ],
      correctOptionIndex: 1,
      explanation:
        "La règle `rules-of-hooks` d'ESLint analyse le code pour détecter les hooks appelés conditionnellement ou dans des boucles. Elle identifie les hooks par leur préfixe `use`. Sans ce préfixe, les violations passent inaperçues jusqu'au crash en production.",
    },
    {
      id: "custom-hook-shared-state",
      question:
        "Deux composants utilisent le même hook `useCounter()`. Partagent-ils le même compteur ?",
      options: [
        "Oui — les hooks personnalisés sont des singletons partagés",
        "Non — chaque appel de hook crée un état indépendant",
        "Oui, si le hook est importé depuis le même fichier",
        "Cela dépend de si les composants sont dans le même arbre React",
      ],
      correctOptionIndex: 1,
      explanation:
        "Les hooks personnalisés encapsulent du state local. Chaque appel de `useCounter()` crée ses propres variables `useState` internes, indépendantes de tous les autres appels. Pour partager un état, il faut remonter le state dans un ancêtre commun, un contexte React ou un store Zustand.",
    },
    {
      id: "custom-hook-vs-component",
      question: "Quelle est la différence entre un hook personnalisé et un composant React ?",
      options: [
        "Un hook retourne du JSX, un composant retourne des valeurs",
        "Un hook retourne des valeurs et fonctions (pas de JSX), un composant retourne du JSX",
        "Les deux sont interchangeables selon le contexte",
        "Un hook ne peut pas utiliser `useState`, contrairement à un composant",
      ],
      correctOptionIndex: 1,
      explanation:
        "Un composant React retourne du JSX (qui décrit l'UI). Un hook personnalisé retourne des valeurs, fonctions ou objets — jamais de JSX. Si on a besoin de réutiliser de l'UI, on crée un composant. Si on a besoin de réutiliser de la logique d'état, on crée un hook.",
    },
  ],
  checklist: [
    {
      id: "know-hook-naming",
      text: "Tous mes hooks personnalisés commencent par `use` et sont dans `src/hooks/`.",
    },
    {
      id: "know-hook-extraction",
      text: "Je sais reconnaître quand extraire un hook : logique useState/useEffect dupliquée dans plusieurs composants.",
    },
    {
      id: "know-isolated-state",
      text: "Je comprends que chaque appel d'un hook personnalisé crée un état isolé — pas d'état partagé automatique.",
    },
    {
      id: "know-no-jsx",
      text: "Je ne retourne jamais de JSX depuis un hook personnalisé — hooks pour la logique, composants pour l'UI.",
    },
    {
      id: "know-hook-rules",
      text: "Je n'appelle jamais un hook conditionnellement ou dans une boucle.",
    },
  ],
};
