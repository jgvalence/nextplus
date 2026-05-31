import type { LessonContent } from "../types";

export const usememoUsecallback: LessonContent = {
  slug: "usememo-usecallback",
  mentalModel:
    "`useMemo(fn, deps)` mémoïse le **résultat** d'un calcul. `useCallback(fn, deps)` mémoïse la **référence** d'une fonction. Les deux évitent de recalculer ou de recréer quelque chose à chaque rendu. Règle : ne les utiliser que si le coût du recalcul est mesurable, ou si une référence instable cause des re-renders en cascade dans des composants enfants.",
  sections: [
    {
      title: "Pourquoi les références changent à chaque rendu",
      body: [
        "En JavaScript, chaque appel de fonction crée de nouvelles références pour les objets, tableaux et fonctions déclarés à l'intérieur. Lors d'un rendu React, tout ce qui est déclaré dans le corps du composant est recréé.",
        "Cela devient un problème quand une valeur est passée en prop à un composant enfant enveloppé dans `memo`, ou quand elle est dans un tableau de dépendances d'un `useEffect` ou d'un autre hook.",
        "`useMemo` et `useCallback` gardent la même référence en mémoire tant que les dépendances ne changent pas — React peut alors détecter qu'il n'y a pas eu de changement.",
      ],
    },
    {
      title: "useMemo — mémoïser un calcul",
      body: [
        "`useMemo(() => calcul, deps)` exécute la fonction et met en cache son résultat. À chaque rendu, si les dépendances n'ont pas changé, React retourne la valeur en cache sans réexécuter la fonction.",
        "Quand l'utiliser : calculs coûteux (tri, filtrage, agrégation) sur de grandes listes, ou construction d'un objet dont la référence stable est nécessaire.",
        "Ne pas l'utiliser pour tous les calculs — `useMemo` a un coût propre (comparaison des dépendances, stockage en mémoire). Un calcul simple comme `items.length` ne mérite pas d'être mémoïsé.",
      ],
      codeExample: {
        language: "tsx",
        code: `import { useMemo, useState } from "react"

function ProductList({ products }: { products: Product[] }) {
  const [search, setSearch] = useState("")
  const [sortBy, setSortBy] = useState<"name" | "price">("name")

  // Mémoïsé : recalcule uniquement si products, search ou sortBy change
  const filtered = useMemo(() => {
    return products
      .filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => a[sortBy] > b[sortBy] ? 1 : -1)
  }, [products, search, sortBy])

  return (
    <>
      <input value={search} onChange={e => setSearch(e.target.value)} />
      <ul>{filtered.map(p => <li key={p.id}>{p.name}</li>)}</ul>
    </>
  )
}`,
      },
    },
    {
      title: "useCallback — mémoïser une fonction",
      body: [
        "`useCallback(fn, deps)` est équivalent à `useMemo(() => fn, deps)` — il retourne la même référence de fonction tant que les dépendances ne changent pas.",
        "Son utilité principale : éviter que des composants enfants enveloppés dans `React.memo` se re-rendent inutilement parce qu'une prop fonction est recréée à chaque rendu parent.",
        "Également utile pour des fonctions dans le tableau de dépendances d'un `useEffect` — sans `useCallback`, l'effet se ré-exécute à chaque rendu car la fonction est une nouvelle référence.",
      ],
      codeExample: {
        language: "tsx",
        code: `import { memo, useCallback, useState } from "react"

function Parent() {
  const [count, setCount] = useState(0)
  const [text, setText] = useState("") // ← état sans rapport avec Child

  // Sans useCallback : taper dans l'input re-rend Parent
  //   → nouvelle référence → memo voit un changement → Child re-rend inutilement
  // Avec useCallback : handleClick garde la même référence tant que count ne change pas
  //   → memo bloque le re-rendu de Child quand on tape dans l'input
  const handleClick = useCallback(() => {
    console.log("count:", count)
  }, [count])

  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button onClick={() => setCount(c => c + 1)}>+1</button>
      <Child onClick={handleClick} />
    </>
  )
}

const Child = memo(function Child({ onClick }: { onClick: () => void }) {
  console.log("Child rendu") // visible dans la console du navigateur
  return <button onClick={onClick}>Action</button>
})

// Sans useCallback — console affiche "Child rendu" à chaque frappe dans l'input
// Avec useCallback  — console affiche "Child rendu" uniquement quand count change`,
      },
    },
    {
      title: "React.memo — ne re-rendre que si les props changent",
      body: [
        "`React.memo(Component)` enveloppe un composant pour qu'il ne se re-rende que si ses props ont changé. Sans `memo`, un composant enfant se re-rend à chaque rendu du parent, même si ses props sont identiques.",
        "`memo` compare les props par référence (`Object.is`). Pour qu'il soit efficace, les props objets et fonctions passées doivent être stables — d'où l'utilité de `useMemo` et `useCallback` dans le parent.",
        "La triade complète : `memo` sur le composant enfant + `useCallback` pour les handlers + `useMemo` pour les objets passés en props.",
      ],
      codeExample: {
        language: "tsx",
        code: `import { memo, useCallback, useMemo } from "react"

// Composant enfant — ne re-rend que si items ou onSelect change
const ItemList = memo(function ItemList({
  items,
  onSelect,
}: {
  items: Item[]
  onSelect: (id: string) => void
}) {
  return (
    <ul>
      {items.map(item => (
        <li key={item.id} onClick={() => onSelect(item.id)}>
          {item.name}
        </li>
      ))}
    </ul>
  )
})

function Parent({ allItems }: { allItems: Item[] }) {
  const [filter, setFilter] = useState("")

  // Référence stable de la liste filtrée
  const filtered = useMemo(
    () => allItems.filter(i => i.name.includes(filter)),
    [allItems, filter]
  )

  // Référence stable du handler
  const handleSelect = useCallback((id: string) => {
    console.log("selected:", id)
  }, [])

  return <ItemList items={filtered} onSelect={handleSelect} />
}`,
      },
    },
    {
      title: "Quand NE PAS mémoïser",
      body: [
        "La mémoïsation n'est pas gratuite : elle consomme de la mémoire et ajoute le coût de la comparaison des dépendances à chaque rendu. Sur des composants légers, elle peut être plus lente que de simplement recalculer.",
        "Ne pas mémoïser par défaut ou par précaution. Mesurer d'abord avec React DevTools Profiler pour identifier les composants qui se re-rendent inutilement.",
        "Si un composant n'est pas enveloppé dans `memo`, `useCallback` sur ses handlers est inutile — les props ne sont de toute façon pas comparées.",
      ],
      codeExample: {
        language: "tsx",
        code: `// ❌ Mémoïsation inutile — calcul trivial
const doubled = useMemo(() => count * 2, [count])

// ✅ Juste une ligne de code
const doubled = count * 2

// ❌ useCallback inutile si Child n'est pas dans memo
const handleClick = useCallback(() => doSomething(), [])

// ✅ Fonction normale si l'enfant se re-rend de toute façon
function handleClick() { doSomething() }

// ✅ useMemo pertinent — tri sur une grande liste
const sorted = useMemo(
  () => [...items].sort(compareFn),
  [items, compareFn]
)`,
      },
    },
  ],
  commonMistakes: [
    "Mémoïser tout par défaut \"au cas où\" — cela ajoute de la complexité sans gain de performance réel.",
    "Utiliser `useCallback` sur un handler sans `memo` sur le composant enfant — inutile car les props ne sont pas comparées.",
    "Oublier des dépendances dans `useMemo` ou `useCallback` — le calcul utilise une valeur stale (ancienne) sans que React le sache.",
    "Penser que `useMemo` empêche tous les re-renders — il mémoïse un calcul, pas le composant. Pour éviter les re-renders, il faut `React.memo` sur le composant.",
    "Mémoïser des primitives (`string`, `number`) — elles sont comparées par valeur, pas par référence, donc `useMemo` n'apporte rien.",
  ],
  bestPractices: [
    "Commencer sans mémoïsation. L'ajouter si React DevTools Profiler montre des re-renders coûteux.",
    "La triade : `React.memo` sur le composant enfant + `useCallback` pour les fonctions + `useMemo` pour les objets passés en props.",
    "Toujours inclure toutes les valeurs utilisées dans `useMemo` / `useCallback` dans le tableau de dépendances.",
    "Préférer déplacer le state plus bas dans l'arbre plutôt que de mémoïser — c'est souvent plus simple et plus performant.",
  ],
  whenToUse: [
    "`useMemo` : calculs coûteux sur de grandes listes, construction d'objets à passer en props de composants `memo`.",
    "`useCallback` : fonctions passées en props de composants `memo`, fonctions dans des tableaux de dépendances de `useEffect`.",
    "`React.memo` : composants enfants qui reçoivent des props stables et se re-rendent fréquemment à cause du parent.",
  ],
  whenToAvoid: [
    "Pour des calculs simples ou des valeurs primitives — le coût de la mémoïsation dépasse le gain.",
    "Si le composant enfant n'est pas dans `React.memo` — `useCallback` n'y change rien.",
    "Avant d'avoir mesuré le problème avec le profiler.",
  ],
  exercise: {
    prompt:
      "Crée un composant `FilterableTable` qui reçoit un tableau de 1000 `items: { id: string; name: string; category: string }[]`. Ajoute un input de recherche et un sélecteur de catégorie. Mémoïse la liste filtrée avec `useMemo`. Extrais le rendu de chaque ligne dans un composant `TableRow` enveloppé dans `React.memo`. Passe un handler `onSelect` mémoïsé avec `useCallback`.",
    correction: [
      "Déclarer `const filtered = useMemo(() => items.filter(...), [items, search, category])`.",
      "Créer `const TableRow = memo(function TableRow({ item, onSelect }) { ... })`.",
      "Créer `const handleSelect = useCallback((id: string) => { ... }, [])` dans le parent.",
      "Vérifier dans React DevTools Profiler que `TableRow` ne re-rend pas quand on tape dans le filtre si l'item n'est pas affecté.",
    ],
  },
  quiz: [
    {
      id: "usememo-vs-usecallback",
      question: "Quelle est la différence principale entre `useMemo` et `useCallback` ?",
      options: [
        "`useMemo` est pour les valeurs primitives, `useCallback` pour les objets",
        "`useMemo` mémoïse le résultat d'une fonction, `useCallback` mémoïse la référence de la fonction elle-même",
        "`useCallback` est plus rapide que `useMemo`",
        "Il n'y a pas de différence — ce sont des alias",
      ],
      correctOptionIndex: 1,
      explanation:
        "`useMemo(() => compute(), deps)` exécute `compute` et cache son résultat (une valeur). `useCallback(fn, deps)` cache `fn` elle-même (une référence de fonction). En fait, `useCallback(fn, deps)` est équivalent à `useMemo(() => fn, deps)`.",
    },
    {
      id: "memo-without-usecallback",
      question: "Un composant enfant est dans `React.memo`. Son parent lui passe un handler défini avec `function handleClick() {}`. Que se passe-t-il ?",
      options: [
        "L'enfant ne se re-rend pas — `memo` compare les fonctions par leur contenu",
        "L'enfant se re-rend à chaque rendu du parent — la fonction est une nouvelle référence à chaque rendu",
        "Cela provoque une erreur TypeScript",
        "L'enfant se re-rend uniquement si les autres props changent",
      ],
      correctOptionIndex: 1,
      explanation:
        "`React.memo` compare les props par référence (`Object.is`). Une fonction déclarée dans le corps du composant est recréée à chaque rendu — c'est une nouvelle référence, donc `memo` détecte un \"changement\" et re-rend l'enfant. Pour stabiliser la référence, il faut envelopper la fonction dans `useCallback`.",
    },
    {
      id: "usememo-when",
      question: "Quelle est la règle générale pour décider d'utiliser `useMemo` ?",
      options: [
        "L'utiliser pour tous les calculs — c'est toujours plus performant",
        "L'utiliser uniquement pour les valeurs primitives",
        "L'utiliser si le calcul est coûteux ou si la référence stable est nécessaire pour éviter des re-renders en cascade",
        "L'utiliser uniquement dans les composants de liste",
      ],
      correctOptionIndex: 2,
      explanation:
        "`useMemo` a un coût propre : comparaison des dépendances + allocation mémoire. Pour des calculs triviaux, ce coût peut dépasser le gain. On l'utilise quand le calcul est mesurément coûteux (filtrage/tri de grandes listes) ou quand on a besoin d'une référence stable pour un tableau de dépendances ou des props de composants `memo`.",
    },
  ],
  checklist: [
    {
      id: "understand-reference-instability",
      text: "Je comprends pourquoi les fonctions et objets déclarés dans un composant ont une nouvelle référence à chaque rendu.",
    },
    {
      id: "know-usememo",
      text: "Je sais utiliser `useMemo` pour mémoïser un calcul coûteux ou un objet dont la référence doit être stable.",
    },
    {
      id: "know-usecallback",
      text: "Je sais utiliser `useCallback` pour stabiliser la référence d'une fonction passée à un composant `memo` ou utilisée dans un `useEffect`.",
    },
    {
      id: "know-react-memo",
      text: "Je sais envelopper un composant dans `React.memo` pour éviter ses re-renders quand ses props n'ont pas changé.",
    },
    {
      id: "measure-before-optimize",
      text: "Je mesure avec React DevTools Profiler avant d'ajouter `useMemo` ou `useCallback` — je ne mémoïse pas par défaut.",
    },
  ],
};
