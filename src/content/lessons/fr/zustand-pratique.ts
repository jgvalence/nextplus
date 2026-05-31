import type { LessonContent } from "../types";

export const zustandPratique: LessonContent = {
  slug: "zustand-pratique",
  mentalModel:
    "`create((set, get) => ({ ...state, ...actions }))` définit un store Zustand. `set` fusionne le nouvel état (pas besoin de spread complet). `get` lit l'état courant dans les actions. Les composants s'abonnent avec un sélecteur : `useStore(s => s.value)` — seul le composant dont le sélecteur retourne une nouvelle valeur re-rend.",
  sections: [
    {
      title: "Quand Zustand — rappel du cadre",
      body: [
        "Zustand est pour l'**état UI partagé entre composants distants** : sidebar ouverte/fermée, thème, panier d'achat, état d'un wizard multi-étapes.",
        "Ne pas utiliser Zustand pour les données venant de la base — c'est le rôle de TanStack Query. Ne pas l'utiliser pour de l'état local à un composant — c'est le rôle de `useState`.",
        "Si deux composants doivent partager un état et qu'ils sont éloignés dans l'arbre React, Zustand évite le prop drilling sans la verbosité d'un contexte React.",
      ],
    },
    {
      title: "Créer un store",
      body: [
        "`create()` de Zustand prend une fonction qui reçoit `set` et `get` et retourne l'état initial + les actions.",
        "`set(partial)` fusionne `partial` dans l'état existant — équivalent à `setState` de React mais sans besoin de spread le reste de l'état.",
        "Convention : définir les types de l'état et des actions, placer le store dans `src/store/`.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/store/ui-store.ts
import { create } from "zustand"

type UIState = {
  sidebarOpen: boolean
  theme: "light" | "dark"
  setSidebarOpen: (open: boolean) => void
  toggleSidebar: () => void
  setTheme: (theme: "light" | "dark") => void
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  theme: "light",

  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  toggleSidebar: () =>
    set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  setTheme: (theme) => set({ theme }),
}))`,
      },
    },
    {
      title: "Sélecteurs — s'abonner précisément",
      body: [
        "Passer un sélecteur à `useStore` limite les re-renders au strict nécessaire : le composant ne re-rend que si la valeur retournée par le sélecteur change.",
        "Sans sélecteur (`useStore()` sans argument), le composant re-rend à chaque modification du store — même les champs qu'il n'utilise pas.",
        "Pour plusieurs valeurs : soit plusieurs appels `useStore(s => s.x)`, soit un sélecteur qui retourne un objet avec une comparaison shallow.",
      ],
      codeExample: {
        language: "tsx",
        code: `import { useUIStore } from "@/store/ui-store"

// ✅ Sélecteur précis — re-rend uniquement si sidebarOpen change
function Sidebar() {
  const isOpen = useUIStore((s) => s.sidebarOpen)
  return <aside className={isOpen ? "w-64" : "w-0"}>...</aside>
}

// ✅ Action seulement — ne re-rend jamais (les fonctions sont stables)
function ToggleButton() {
  const toggle = useUIStore((s) => s.toggleSidebar)
  return <button onClick={toggle}>Menu</button>
}

// ❌ Sans sélecteur — re-rend à chaque changement du store
function BadComponent() {
  const store = useUIStore()
  return <p>{store.theme}</p>
}`,
      },
    },
    {
      title: "Actions asynchrones",
      body: [
        "Les actions Zustand peuvent être asynchrones — appels API, Server Actions. On met à jour le store avant et après l'opération pour gérer le chargement et les erreurs.",
        "`get()` retourne l'état courant à n'importe quel moment — utile pour lire une valeur dans une action async sans la capturer à la création du store.",
        "Garder les Server Actions dans `src/actions/` — les stores Zustand appellent des fonctions métier, ils ne contiennent pas de logique Prisma.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/store/cart-store.ts
import { create } from "zustand"
import { addItemToCart, removeItemFromCart } from "@/actions/cart"

type CartItem = { id: string; name: string; quantity: number }

type CartState = {
  items: CartItem[]
  loading: boolean
  error: string | null
  addItem: (productId: string) => Promise<void>
  removeItem: (itemId: string) => Promise<void>
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  loading: false,
  error: null,

  addItem: async (productId) => {
    set({ loading: true, error: null })
    const result = await addItemToCart(productId)
    if (result.success) {
      set({ items: result.data, loading: false })
    } else {
      set({ error: result.error, loading: false })
    }
  },

  removeItem: async (itemId) => {
    // Optimistic update : retirer immédiatement, annuler si erreur
    const previousItems = get().items
    set({ items: previousItems.filter((i) => i.id !== itemId) })
    const result = await removeItemFromCart(itemId)
    if (!result.success) {
      set({ items: previousItems, error: result.error })
    }
  },
}))`,
      },
    },
    {
      title: "Persistance avec localStorage",
      body: [
        "Le middleware `persist` de Zustand synchronise automatiquement le store avec `localStorage` (ou `sessionStorage`). L'état est restauré au rechargement.",
        "On peut choisir quels champs persister avec `partialize` — ne jamais persister les tokens d'auth ou les données sensibles.",
        "Attention au SSR : `localStorage` n'existe pas côté serveur. Utiliser `skipHydration` et hydrater côté client dans un `useEffect`.",
      ],
      codeExample: {
        language: "ts",
        code: `import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"

type ThemeState = {
  theme: "light" | "dark"
  setTheme: (t: "light" | "dark") => void
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: "light",
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: "theme-storage",
      storage: createJSONStorage(() => localStorage),
      // Ne persister que le champ 'theme', pas les actions
      partialize: (state) => ({ theme: state.theme }),
    }
  )
)`,
      },
    },
  ],
  commonMistakes: [
    "Stocker des données serveur (résultats de fetch) dans Zustand — utiliser TanStack Query pour ça, Zustand est pour l'état UI.",
    "Ne pas utiliser de sélecteur : `const store = useMyStore()` — le composant re-rend à chaque changement du store même pour les champs non utilisés.",
    "Mettre de la logique Prisma ou des appels fetch dans le store — les stores appellent des Server Actions ou des fonctions de service, ils ne contiennent pas de logique métier.",
    "Oublier d'initialiser le store avec des valeurs par défaut — TypeScript peut signaler des champs `undefined` à l'accès.",
  ],
  bestPractices: [
    "Un store par domaine fonctionnel : `useUIStore`, `useCartStore`, `useNotificationStore`.",
    "Toujours utiliser un sélecteur pour s'abonner : `useStore(s => s.value)`.",
    "Les actions modifient le store, les composants l'affichent — pas de logique dans les composants.",
    "Pour persister avec `localStorage`, utiliser le middleware `persist` et `partialize` pour ne sauvegarder que le nécessaire.",
  ],
  whenToUse: [
    "État UI partagé entre composants sans relation parent-enfant directe (sidebar, thème, notifications).",
    "Panier, wizard multi-étapes, sélection multiple dans une liste.",
    "État qui doit survivre à une navigation mais pas à un rechargement (sans `persist`).",
  ],
  whenToAvoid: [
    "Pour des données venant de la base — utiliser TanStack Query.",
    "Pour de l'état local à un seul composant — utiliser `useState`.",
    "Pour des paramètres partageables via URL — utiliser `useSearchParams`.",
  ],
  exercise: {
    prompt:
      "Crée un store `useNotificationStore` dans `src/store/notification-store.ts`. Il gère un tableau de notifications `{ id: string; message: string; type: 'success' | 'error' | 'info' }`. Actions : `addNotification(n)` qui génère un id avec `crypto.randomUUID()`, `removeNotification(id)`, `clearAll()`. Crée ensuite un composant `NotificationList` qui affiche les notifications et un bouton pour les fermer.",
    correction: [
      "Créer le type `Notification` et `NotificationState` avec le tableau et les 3 actions.",
      "Dans `addNotification`, utiliser `set(s => ({ notifications: [...s.notifications, { ...n, id: crypto.randomUUID() }] }))`.",
      "Dans `removeNotification`, filtrer avec `s.notifications.filter(n => n.id !== id)`.",
      "Dans le composant, `const notifications = useNotificationStore(s => s.notifications)` et `const remove = useNotificationStore(s => s.removeNotification)`.",
    ],
  },
  quiz: [
    {
      id: "zustand-selector",
      question: "Pourquoi est-il important de passer un sélecteur à `useMyStore(s => s.value)` plutôt que `useMyStore()` ?",
      options: [
        "Pour des raisons de sécurité — sans sélecteur, l'état entier est exposé",
        "Le composant ne re-rend que si la valeur du sélecteur change — sans sélecteur, il re-rend à chaque modification du store",
        "Sans sélecteur, Zustand retourne `undefined`",
        "Les sélecteurs permettent de modifier l'état du store",
      ],
      correctOptionIndex: 1,
      explanation:
        "Zustand compare la valeur retournée par le sélecteur avec la valeur précédente. Si elles sont égales (`Object.is`), le composant ne re-rend pas. Sans sélecteur, Zustand retourne le store entier — n'importe quelle modification du store provoque un re-render, même pour des champs non utilisés.",
    },
    {
      id: "zustand-vs-tanstack",
      question: "Vous affichez une liste de posts venant de la base de données côté client. Zustand ou TanStack Query ?",
      options: [
        "Zustand — stocker les posts dans un store global",
        "TanStack Query — c'est de l'état serveur avec cache, invalidation et synchronisation",
        "Les deux — Zustand pour le cache, TanStack Query pour le fetch",
        "useState — stocker localement dans le composant",
      ],
      correctOptionIndex: 1,
      explanation:
        "Les données venant de la base sont de l'état serveur — TanStack Query est conçu pour ça : cache automatique, revalidation, gestion du loading/erreur, synchronisation en arrière-plan. Zustand est pour l'état UI (sidebar, thème, panier) qui n'existe que dans le navigateur.",
    },
    {
      id: "zustand-set",
      question: "Comment `set` fonctionne-t-il dans Zustand ?",
      options: [
        "Il remplace entièrement l'état — il faut spreader le state précédent manuellement",
        "Il fusionne l'objet passé dans l'état existant — pas besoin de spreader",
        "Il retourne le nouvel état sans le sauvegarder",
        "Il déclenche un re-render de tous les composants qui utilisent le store",
      ],
      correctOptionIndex: 1,
      explanation:
        "Contrairement à `useState` en React où le setter remplace l'état, `set` de Zustand effectue une fusion (shallow merge). `set({ sidebarOpen: false })` ne touche pas les autres champs du store. Pour remplacer entièrement, on peut passer `true` comme second argument : `set(newState, true)`.",
    },
  ],
  checklist: [
    {
      id: "know-when-zustand",
      text: "Je réserve Zustand à l'état UI partagé — pas aux données serveur (TanStack Query) ni à l'état local (useState).",
    },
    {
      id: "know-selector",
      text: "J'utilise toujours un sélecteur `useStore(s => s.value)` pour limiter les re-renders.",
    },
    {
      id: "know-set-merge",
      text: "Je sais que `set` fusionne l'état — pas besoin de spreader le store entier.",
    },
    {
      id: "know-store-structure",
      text: "Mes stores sont dans `src/store/`, un par domaine fonctionnel, avec les types explicites.",
    },
  ],
};
