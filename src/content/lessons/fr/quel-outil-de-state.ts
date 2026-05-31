import type { LessonContent } from "../types";

export const quelOutilDeState: LessonContent = {
  slug: "quel-outil-de-state",
  mentalModel:
    "L'état d'une application Next.js se divise en quatre catégories : état local (`useState`), état UI partagé (Zustand), données serveur (TanStack Query), et paramètres partageables (URL). Choisir le bon outil, c'est d'abord identifier dans quelle catégorie tombe le besoin — pas trouver « le plus puissant ».",
  sections: [
    {
      title: "Les quatre catégories d'état",
      body: [
        "Tout état dans une application peut se classer selon deux axes : est-ce une donnée serveur ou un état UI ? Et est-ce partagé entre composants distants ou local à un seul composant ?",
        "Cette grille donne quatre cases : état local (useState), état UI partagé (Zustand), données serveur côté client (TanStack Query), et paramètres d'URL (useSearchParams).",
        "La plupart des bugs de state viennent d'un mauvais classement : on utilise Zustand pour des données qui viennent du serveur, ou URL state pour quelque chose qui n'a pas besoin d'être partageable.",
      ],
      codeExample: {
        language: "ts",
        code: `// État local       → useState
// Modal ouverte, compteur, champ texte non soumis

// État UI partagé  → Zustand
// Sidebar ouverte/fermée, thème manuel, panier

// Données serveur  → TanStack Query
// Liste de produits, profil utilisateur, historique

// Paramètres URL   → useSearchParams + router.push
// Filtre actif, numéro de page, onglet sélectionné`,
      },
    },
    {
      title: "useState — état local et éphémère",
      body: [
        "`useState` est le point de départ par défaut. Il convient dès que l'état est privé à un composant et n'a pas besoin d'être connu d'un autre composant de l'arbre.",
        "Si plusieurs composants ont besoin du même état, deux options : le remonter (`lifting state up`) vers leur ancêtre commun, ou le déplacer dans Zustand si les composants sont trop éloignés.",
        "Ne pas créer un store Zustand par réflexe pour un état qui ne sort jamais d'un seul composant — `useState` est plus simple et plus prévisible.",
      ],
      codeExample: {
        language: "tsx",
        code: `"use client"

import { useState } from "react"

// ✅ useState suffit : la modale est locale à ce composant
export function DeleteButton({ id }: { id: string }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button onClick={() => setOpen(true)}>Supprimer</button>
      {open && (
        <ConfirmDialog
          onConfirm={() => { /* delete */ setOpen(false) }}
          onCancel={() => setOpen(false)}
        />
      )}
    </>
  )
}`,
      },
    },
    {
      title: "Zustand — état UI partagé entre composants distants",
      body: [
        "Zustand est adapté quand un état UI doit être accessible depuis des composants qui n'ont pas de relation parent-enfant directe : une sidebar contrôlée depuis un bouton dans le header, un thème partagé entre le layout et un composant de préférence.",
        "Un store Zustand est un singleton — il persiste tant que la session de navigateur est active, mais n'est pas synchronisé avec le serveur et est perdu au rechargement de la page.",
        "Créer un store dans `src/store/` et l'exposer via un hook personnalisé. Ne stocker dans Zustand que des états UI — jamais des données venant de la base.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/store/sidebar.ts
import { create } from "zustand"

type SidebarStore = {
  isOpen: boolean
  toggle: () => void
  close: () => void
}

export const useSidebarStore = create<SidebarStore>((set) => ({
  isOpen: true,
  toggle: () => set((state) => ({ isOpen: !state.isOpen })),
  close: () => set({ isOpen: false }),
}))`,
      },
    },
    {
      title: "TanStack Query — données serveur côté client",
      body: [
        "TanStack Query gère les données qui ont une source de vérité côté serveur : liste d'items, profil utilisateur, statistiques. Il s'occupe du cache, du chargement, des erreurs et de la revalidation.",
        "`useQuery` pour lire, `useMutation` pour écrire (avec invalidation du cache après la mutation). Ne jamais mettre les données `useQuery` dans un state Zustand — cela duplique la source de vérité.",
        "Dans une app Next.js, les Server Components lisent directement depuis la base. `useQuery` est réservé aux Client Components qui ont besoin de données dynamiques côté navigateur.",
      ],
      codeExample: {
        language: "tsx",
        code: `"use client"

import { useQuery } from "@tanstack/react-query"

async function fetchProfile() {
  const res = await fetch("/api/profile")
  if (!res.ok) throw new Error("Erreur réseau")
  return res.json()
}

export function UserProfile() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["profile"],
    queryFn: fetchProfile,
  })

  if (isLoading) return <p>Chargement...</p>
  if (error) return <p>Erreur</p>
  return <p>{data.name}</p>
}`,
      },
    },
    {
      title: "URL — paramètres partageables",
      body: [
        "L'URL est le meilleur endroit pour stocker des paramètres que l'utilisateur doit pouvoir partager, marquer en favoris, ou retrouver après un rechargement : filtres de recherche, numéro de page, onglet actif.",
        "`useSearchParams` pour lire, `router.push` ou `router.replace` pour écrire. L'URL est gratuite en termes de synchronisation — pas de state à gérer, pas de risque de désynchronisation.",
        "Attention : modifier l'URL déclenche une navigation et un re-render. Utiliser `router.replace` au lieu de `router.push` pour les filtres (évite d'alourdir l'historique de navigation).",
      ],
      codeExample: {
        language: "tsx",
        code: `"use client"

import { useSearchParams, useRouter } from "next/navigation"

export function SearchFilter() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const query = searchParams.get("q") ?? ""

  function handleChange(value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set("q", value)
    } else {
      params.delete("q")
    }
    router.replace(\`?\${params.toString()}\`)
  }

  return (
    <input
      value={query}
      onChange={(e) => handleChange(e.target.value)}
      placeholder="Rechercher..."
    />
  )
}`,
      },
    },
  ],
  commonMistakes: [
    "Mettre des données serveur (liste DB, profil) dans Zustand au lieu de TanStack Query — on se retrouve à gérer manuellement le cache, le chargement et les erreurs.",
    "Utiliser useState pour un filtre de recherche — l'utilisateur perd sa recherche au rechargement, ne peut pas la partager par lien.",
    "Créer un store Zustand pour un état qui ne sort jamais d'un seul composant — `useState` est plus simple et suffit.",
    "Dupliquer des données `useQuery` dans Zustand, créant deux sources de vérité qui finissent par diverger.",
  ],
  bestPractices: [
    "Commencer par `useState`. Remonter l'état seulement si un composant parent en a besoin. Passer à Zustand seulement si les composants concernés sont trop éloignés.",
    "Ne jamais stocker dans Zustand des données qui ont une source de vérité serveur — c'est le territoire de TanStack Query.",
    "Préférer l'URL pour tout ce qui doit survivre à un rechargement ou être partageable par lien.",
    "Garder les stores Zustand petits et focalisés sur un seul domaine UI (sidebar, thème, panier).",
  ],
  whenToUse: [
    "`useState` : état local, privé à un composant, éphémère (modal, champ, compteur).",
    "Zustand : état UI partagé entre composants distants, persistant dans la session (sidebar, thème).",
    "TanStack Query : données venant du serveur, nécessitant cache et revalidation (liste DB, profil).",
    "URL / `useSearchParams` : paramètres partageables, que l'utilisateur peut marquer ou retrouver après rechargement (filtres, pagination).",
  ],
  whenToAvoid: [
    "Zustand : ne pas l'utiliser pour des données serveur — TanStack Query est fait pour ça.",
    "useState : ne pas l'utiliser pour un état partagé entre composants distants — prop-driller excessif est un signal pour remonter ou passer à Zustand.",
    "URL state : ne pas l'utiliser pour des données sensibles ou volumineuses — l'URL est publique et limitée en taille.",
    "TanStack Query : pas besoin pour des états purement UI sans source serveur.",
  ],
  exercise: {
    prompt:
      "Tu construis une page de catalogue produits avec : (1) une barre de recherche par mot-clé, (2) une liste de produits chargée depuis la base, (3) une sidebar de filtres rétractable visible depuis plusieurs pages, (4) une modale de confirmation avant d'ajouter au panier. Identifie l'outil adapté pour chacun de ces quatre états et justifie ton choix.",
    correction: [
      "(1) Barre de recherche → URL (`useSearchParams` + `router.replace`) : le filtre doit être partageable et survivre à un rechargement.",
      "(2) Liste de produits → TanStack Query (`useQuery`) : données serveur avec cache, chargement et erreurs à gérer.",
      "(3) Sidebar rétractable → Zustand : état UI partagé entre plusieurs composants distants (bouton dans le header, layout, sidebar elle-même).",
      "(4) Modale de confirmation → `useState` : état local, éphémère, privé au composant bouton d'ajout au panier.",
    ],
  },
  quiz: [
    {
      id: "state-tool-server-data",
      question:
        "Une liste de commandes chargée depuis la base de données, affichée dans un Client Component — quel outil ?",
      options: [
        "useState avec un useEffect pour fetcher",
        "Zustand, pour centraliser les données",
        "TanStack Query avec useQuery",
        "URL state avec useSearchParams",
      ],
      correctOptionIndex: 2,
      explanation:
        "TanStack Query est fait pour les données serveur côté client : il gère le cache, les états de chargement et d'erreur, et la revalidation automatiquement. `useState` + `useEffect` pour fetcher est l'ancienne approche — plus verbose et moins robuste.",
    },
    {
      id: "state-tool-sidebar",
      question:
        "L'état ouvert/fermé d'une sidebar, accessible depuis un bouton dans le header et depuis un overlay sur mobile — quel outil ?",
      options: [
        "useState dans le composant Header",
        "Zustand — les composants sont trop distants pour du prop-drilling",
        "TanStack Query",
        "URL state — pour que l'état survive au rechargement",
      ],
      correctOptionIndex: 1,
      explanation:
        "Le header et l'overlay ne sont pas en relation parent-enfant directe. Remonter l'état au layout commun est possible, mais Zustand évite le prop-drilling à travers plusieurs niveaux et garde le store focalisé sur l'UI.",
    },
    {
      id: "state-tool-filter",
      question:
        "Un filtre de catégorie sur une page de recherche que l'utilisateur veut pouvoir envoyer par lien à un collègue — quel outil ?",
      options: [
        "useState",
        "Zustand",
        "TanStack Query",
        "URL avec useSearchParams et router.replace",
      ],
      correctOptionIndex: 3,
      explanation:
        "L'URL est le seul endroit qui permet de partager un paramètre par lien et de le retrouver après rechargement. `useState` ou Zustand perdraient le filtre à la navigation ou au rafraîchissement.",
    },
  ],
  checklist: [
    {
      id: "four-categories",
      text: "Je connais les quatre catégories d'état (local, UI partagé, données serveur, URL) et je sais dans laquelle classer un besoin.",
    },
    {
      id: "zustand-vs-query",
      text: "Je sais distinguer Zustand (état UI sans source serveur) de TanStack Query (données qui viennent du serveur).",
    },
    {
      id: "url-state",
      text: "Je pense à l'URL pour les filtres et paramètres partageables, pas à useState.",
    },
    {
      id: "start-with-usestate",
      text: "Je commence toujours par useState et je ne passe à un outil plus lourd qu'en cas de besoin réel.",
    },
  ],
  resources: [
    "Documentation Zustand — Getting Started",
    "Documentation TanStack Query v5 — Queries",
    "Documentation Next.js — useSearchParams",
  ],
};
