import type { LessonContent } from "../types";

export const usestateFondamentaux: LessonContent = {
  slug: "usestate-fondamentaux",
  mentalModel:
    "`useState` est une boîte mémoire locale au composant. À chaque appel de son setter, React re-render le composant avec la nouvelle valeur. La valeur ne change jamais dans le render en cours — elle sera disponible au prochain render.",
  sections: [
    {
      title: "Pourquoi useState existe",
      body: [
        "Un composant React est une fonction qui retourne du JSX. Par défaut, elle ne retient rien entre deux exécutions — chaque render repart de zéro.",
        "`useState` permet de « mémoriser » une valeur entre les renders. React stocke cette valeur en dehors de la fonction du composant et la réinjecte à chaque re-render.",
        "Sans `useState`, une variable locale serait réinitialisée à chaque render et l'UI ne refléterait jamais les interactions de l'utilisateur.",
      ],
    },
    {
      title: "Syntaxe de base",
      body: [
        "`useState` prend une valeur initiale en argument et retourne un tuple : `[valeurCourante, setterFonction]`.",
        "La convention de nommage est `[maValeur, setMaValeur]` — le setter est toujours préfixé `set`.",
        "La valeur initiale n'est lue qu'une seule fois, au premier render. Pour éviter un calcul coûteux à chaque render, passer une fonction d'initialisation : `useState(() => calculCouteux())`.",
      ],
      codeExample: {
        language: "tsx",
        code: `"use client"

import { useState } from "react"

export function Counter() {
  const [count, setCount] = useState(0)

  return (
    <div>
      <p>Compteur : {count}</p>
      <button onClick={() => setCount(count + 1)}>+1</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  )
}`,
      },
    },
    {
      title: "Mettre à jour l'état avec la valeur précédente",
      body: [
        "Quand la nouvelle valeur dépend de la valeur actuelle, utiliser la forme fonctionnelle du setter : `setCount(prev => prev + 1)`.",
        "Sans cette forme, deux appels successifs dans le même handler utiliseraient la même valeur initiale (closure stale) et l'un des incréments serait perdu.",
      ],
      codeExample: {
        language: "tsx",
        code: `// ❌ Problème : deux clics rapides n'incrémentent que d'1
function handleDoubleIncrement() {
  setCount(count + 1) // count = 5
  setCount(count + 1) // count = 5 encore (pas 6 !)
}

// ✅ Correct : chaque appel reçoit la valeur la plus récente
function handleDoubleIncrement() {
  setCount(prev => prev + 1) // prev = 5 → 6
  setCount(prev => prev + 1) // prev = 6 → 7
}`,
      },
    },
    {
      title: "État avec des objets et tableaux",
      body: [
        "React compare les références, pas les valeurs profondes. Pour déclencher un re-render, remplacer l'objet ou le tableau entier — ne jamais le muter directement.",
        "Pour les objets, utiliser le spread : `setUser(prev => ({ ...prev, name: 'Alice' }))`.",
        "Pour les tableaux : `setItems(prev => [...prev, nouvelItem])` pour ajouter, `setItems(prev => prev.filter(i => i.id !== id))` pour supprimer.",
      ],
      codeExample: {
        language: "tsx",
        code: `const [user, setUser] = useState({ name: "Alice", age: 30 })

// ❌ Mutation directe — pas de re-render
user.name = "Bob"
setUser(user)

// ✅ Nouvel objet — re-render déclenché
setUser(prev => ({ ...prev, name: "Bob" }))`,
      },
    },
    {
      title: "Dépendances et règle des hooks",
      body: [
        "`useState` (comme tous les hooks) ne peut être appelé qu'au niveau supérieur d'un composant ou d'un hook personnalisé — jamais dans une condition, une boucle ou une fonction imbriquée.",
        "React identifie chaque `useState` par son ordre d'appel. Changer l'ordre entre deux renders (via une condition) corrompt l'état interne.",
      ],
      codeExample: {
        language: "tsx",
        code: `// ❌ Interdit — appel conditionnel
if (condition) {
  const [value, setValue] = useState(0) // Erreur React
}

// ✅ Toujours au niveau supérieur
const [value, setValue] = useState(0)
if (condition) {
  setValue(42)
}`,
      },
    },
  ],
  commonMistakes: [
    "Muter un objet ou tableau directement au lieu de créer une nouvelle référence — React ne détecte pas le changement et ne re-render pas.",
    "Lire l'état juste après un `set` en espérant la nouvelle valeur — elle ne sera disponible qu'au prochain render.",
    "Utiliser `useState` pour des données qui peuvent être dérivées d'un autre state — préférer une variable calculée directement dans le corps du composant.",
    "Initialiser un état avec un calcul lourd sans lazy initializer : `useState(calcul())` appelle `calcul` à chaque render, `useState(() => calcul())` ne l'appelle qu'une fois.",
  ],
  bestPractices: [
    "Nommer clairement le state et son setter : `[isOpen, setIsOpen]`, pas `[val, setVal]`.",
    "Regrouper les états liés dans un seul objet si leurs valeurs évoluent toujours ensemble.",
    "Préférer la forme fonctionnelle `set(prev => ...)` dès que la nouvelle valeur dépend de l'ancienne.",
    "Garder le state au niveau le plus bas possible dans l'arbre — ne le remonter que si plusieurs composants en ont besoin.",
  ],
  whenToUse: [
    "Pour tout état local d'un composant interactif : toggle, compteur, champ contrôlé, liste dynamique.",
    "Quand la valeur doit persister entre les renders mais reste privée au composant.",
  ],
  whenToAvoid: [
    "Pour des données venant du serveur — préférer TanStack Query (`useQuery`).",
    "Pour un état partagé entre composants éloignés dans l'arbre — préférer Zustand ou remonter l'état.",
    "Pour une valeur qui ne déclenche pas de re-render quand elle change — préférer `useRef`.",
    "Pour des valeurs calculables depuis d'autres données — une variable locale dans le composant suffit.",
  ],
  exercise: {
    prompt:
      "Crée un composant `TodoList` avec un champ texte contrôlé et un bouton « Ajouter ». Chaque clic doit ajouter un item à une liste affichée en dessous. Un bouton « Supprimer » sur chaque item le retire de la liste.",
    correction: [
      "Deux states : `const [text, setText] = useState('')` pour le champ, `const [items, setItems] = useState<string[]>([])` pour la liste.",
      "Le champ : `<input value={text} onChange={e => setText(e.target.value)} />`.",
      "Ajouter : `setItems(prev => [...prev, text])` puis `setText('')` pour vider le champ.",
      "Supprimer à l'index i : `setItems(prev => prev.filter((_, idx) => idx !== i))`.",
    ],
  },
  quiz: [
    {
      id: "useState-render-timing",
      question: "Que se passe-t-il si tu lis l'état juste après avoir appelé son setter ?",
      options: [
        "L'état a déjà la nouvelle valeur",
        "L'état a encore l'ancienne valeur — la mise à jour est asynchrone",
        "React lance immédiatement un re-render synchrone",
        "Une erreur est levée",
      ],
      correctOptionIndex: 1,
      explanation:
        "Le setter planifie un re-render ; l'état ne change pas dans le render en cours. La nouvelle valeur sera disponible au prochain render.",
    },
    {
      id: "useState-object-mutation",
      question: "Pourquoi muter un objet en state directement ne déclenche-t-il pas de re-render ?",
      options: [
        "React ne surveille que les types primitifs",
        "React compare les références : même référence = pas de changement détecté",
        "Il faut utiliser `useReducer` pour les objets",
        "Les objets en state sont gelés par React",
      ],
      correctOptionIndex: 1,
      explanation:
        "React utilise `Object.is` pour comparer l'ancienne et la nouvelle valeur. Muter l'objet en place conserve la même référence — React ne voit aucun changement et n'effectue pas de re-render.",
    },
    {
      id: "useState-rule",
      question: "Pourquoi ne peut-on pas appeler `useState` dans une condition ?",
      options: [
        "C'est une limitation TypeScript",
        "React identifie les hooks par leur ordre d'appel — un appel conditionnel change cet ordre",
        "Les conditions ne sont pas supportées dans les composants fonctionnels",
        "Cela provoquerait une re-render infinie",
      ],
      correctOptionIndex: 1,
      explanation:
        "React maintient une liste interne des hooks dans l'ordre où ils sont appelés. Si une condition fait sauter un hook, les hooks suivants se retrouvent décalés — React associe les mauvaises valeurs aux mauvais hooks.",
    },
  ],
  checklist: [
    {
      id: "understand-rerender",
      text: "Je sais qu'appeler un setter déclenche un re-render et que la nouvelle valeur n'est pas disponible immédiatement.",
    },
    {
      id: "functional-update",
      text: "Je sais utiliser la forme fonctionnelle `set(prev => ...)` quand la nouvelle valeur dépend de l'ancienne.",
    },
    {
      id: "no-mutation",
      text: "Je ne mute jamais un objet ou un tableau en state directement — je crée toujours une nouvelle référence.",
    },
    {
      id: "hooks-rule",
      text: "Je place toujours mes hooks au niveau supérieur du composant, jamais dans une condition ou une boucle.",
    },
    {
      id: "when-to-avoid",
      text: "Je sais identifier quand `useState` n'est pas le bon outil (données serveur, état partagé, valeur sans re-render).",
    },
  ],
  resources: [
    "Documentation React — useState",
    "Documentation React — Rules of Hooks",
  ],
};
