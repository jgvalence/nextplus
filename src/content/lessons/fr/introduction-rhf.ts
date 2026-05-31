import type { LessonContent } from "../types";

export const introductionRhf: LessonContent = {
  slug: "introduction-rhf",
  mentalModel:
    "React Hook Form contrôle le formulaire via des **refs**, pas du state — les champs ne déclenchent aucun re-render à chaque frappe. `useForm()` retourne `register`, `handleSubmit` et `formState`. `register('name')` connecte un champ natif. `handleSubmit(fn)` valide puis appelle `fn` avec les valeurs typées.",
  sections: [
    {
      title: "Pourquoi React Hook Form",
      body: [
        "Avec `useState`, chaque frappe dans un champ déclenche un re-render du composant entier. Sur un formulaire complexe, cela devient un problème de performance visible.",
        "React Hook Form adopte une approche différente : les champs sont contrôlés via des refs DOM natifs. RHF lit les valeurs directement depuis le DOM à la soumission — zéro re-render pendant la saisie.",
        "En bonus : une API centralisée pour la validation, les erreurs, les valeurs par défaut et les états de chargement — sans avoir à gérer chaque `useState` manuellement.",
      ],
    },
    {
      title: "useForm et register",
      body: [
        "`useForm<T>()` initialise le formulaire. Le générique `T` type les valeurs — on l'infère généralement depuis un schéma Zod avec `z.infer<typeof schema>`.",
        "`register('nomDuChamp')` retourne des props (`name`, `ref`, `onChange`, `onBlur`) à passer à l'élément `<input>`. C'est le lien entre le DOM et RHF.",
        "`defaultValues` dans `useForm` pré-remplit les champs et définit les types attendus. Toujours les fournir pour éviter le passage `undefined → valeur` qui provoque un avertissement React.",
      ],
      codeExample: {
        language: "tsx",
        code: `"use client"
import { useForm } from "react-hook-form"

type LoginData = {
  email: string
  password: string
}

export function LoginForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<LoginData>({
    defaultValues: { email: "", password: "" },
  })

  function onSubmit(data: LoginData) {
    console.log(data) // { email: "...", password: "..." }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register("email")} type="email" placeholder="Email" />
      <input {...register("password")} type="password" placeholder="Mot de passe" />
      <button type="submit">Connexion</button>
    </form>
  )
}`,
      },
    },
    {
      title: "handleSubmit",
      body: [
        "`handleSubmit(fn)` est un wrapper : il intercepte l'événement `submit`, exécute la validation, et n'appelle `fn` que si le formulaire est valide.",
        "`fn` reçoit les valeurs typées selon le générique de `useForm<T>` — pas besoin de caster.",
        "Pour les cas asynchrones (appel API, Server Action), `fn` peut être une fonction `async`. RHF gère automatiquement l'état `isSubmitting`.",
      ],
      codeExample: {
        language: "tsx",
        code: `const { handleSubmit, formState: { isSubmitting } } = useForm<LoginData>()

async function onSubmit(data: LoginData) {
  await fetch("/api/login", {
    method: "POST",
    body: JSON.stringify(data),
  })
}

// Dans le JSX
<form onSubmit={handleSubmit(onSubmit)}>
  <button type="submit" disabled={isSubmitting}>
    {isSubmitting ? "Connexion..." : "Se connecter"}
  </button>
</form>`,
      },
    },
    {
      title: "formState et erreurs",
      body: [
        "`formState` expose l'état du formulaire : `errors`, `isSubmitting`, `isValid`, `isDirty`, `dirtyFields`, `touchedFields`.",
        "`errors` est un objet dont les clés correspondent aux noms des champs. `errors.email?.message` donne le message d'erreur du champ `email`.",
        "RHF utilise des Proxies pour n'abonner le composant qu'aux valeurs de `formState` effectivement lues — les re-renders restent minimes.",
      ],
      codeExample: {
        language: "tsx",
        code: `const { register, formState: { errors } } = useForm<LoginData>({
  defaultValues: { email: "", password: "" },
})

// Validation intégrée (sans Zod)
<input
  {...register("email", {
    required: "Email requis",
    pattern: { value: /\S+@\S+\.\S+/, message: "Email invalide" },
  })}
/>
{errors.email && (
  <p className="text-sm text-destructive">{errors.email.message}</p>
)}`,
      },
    },
    {
      title: "watch, setValue et reset",
      body: [
        "`watch('field')` s'abonne à la valeur d'un champ et provoque un re-render quand elle change — à utiliser avec parcimonie (logique conditionnelle, affichage dépendant d'un champ).",
        "`setValue('field', value)` met à jour un champ programmatiquement, utile pour pré-remplir depuis une API ou réinitialiser un champ après action.",
        "`reset(values?)` réinitialise le formulaire à ses `defaultValues` ou aux valeurs passées en argument — typique après une soumission réussie.",
      ],
      codeExample: {
        language: "tsx",
        code: `const { watch, setValue, reset } = useForm<LoginData>()

// S'abonner à un champ
const email = watch("email")

// Pré-remplir depuis une API
useEffect(() => {
  if (userData) setValue("email", userData.email)
}, [userData, setValue])

// Réinitialiser après succès
async function onSubmit(data: LoginData) {
  await saveData(data)
  reset() // revient aux defaultValues
}`,
      },
    },
  ],
  commonMistakes: [
    "Ne pas passer `defaultValues` : quand un champ passe de `undefined` à une valeur, React affiche un avertissement \"uncontrolled to controlled\".",
    "Oublier le spread `{...register('field')}` et passer seulement `ref={register('field').ref}` — `onChange` et `onBlur` ne sont alors pas connectés.",
    "Utiliser `watch()` sans argument pour observer tout le formulaire — cela re-rend à chaque frappe sur n'importe quel champ.",
    "Appeler `register` après le rendu initial dans un `useEffect` — les refs doivent être attachées au DOM dès le premier rendu.",
  ],
  bestPractices: [
    "Toujours fournir `defaultValues` pour typer implicitement le formulaire et éviter les états indéfinis.",
    "Préférer la validation via `zodResolver` plutôt que les règles inline de `register` — le schéma est réutilisable côté serveur.",
    "Utiliser `formState.isSubmitting` pour désactiver le bouton submit pendant l'envoi.",
    "Appeler `reset()` après une soumission réussie pour vider le formulaire et réinitialiser `isDirty`.",
    "Extraire le composant de formulaire dans son propre fichier avec `\"use client\"` — cela permet au reste de la page de rester Server Component.",
  ],
  whenToUse: [
    "Pour tout formulaire avec plusieurs champs et une logique de validation.",
    "Quand la performance de frappe est importante (formulaires longs, champs fréquemment mis à jour).",
    "En combinaison avec Zod pour partager le schéma de validation entre client et serveur.",
  ],
  whenToAvoid: [
    "Pour un formulaire à un seul champ simple sans validation — `useState` suffit.",
    "Pour des formulaires entièrement contrôlés dont les valeurs doivent être synchronisées avec un store Zustand en temps réel.",
  ],
  exercise: {
    prompt:
      "Crée un composant `ContactForm` dans `src/components/contact-form.tsx`. Il contient trois champs : `name` (requis, min 2 caractères), `email` (requis, format email), `message` (requis, min 10 caractères). Utilise `useForm` avec des `defaultValues`, la validation inline de `register`, et affiche le message d'erreur sous chaque champ. Le bouton submit est désactivé pendant `isSubmitting`. Affiche les valeurs dans la console à la soumission.",
    correction: [
      "Ajouter `\"use client\"` en tête de fichier.",
      "Importer `useForm` depuis `react-hook-form`.",
      "Typer les données : `type ContactData = { name: string; email: string; message: string }`.",
      "Appeler `useForm<ContactData>({ defaultValues: { name: '', email: '', message: '' } })`.",
      "Pour chaque champ, utiliser `{...register('field', { required: '...', minLength: { value: N, message: '...' } })}`.",
      "Afficher `{errors.field && <p>{errors.field.message}</p>}` sous chaque input.",
      "Wrapper le form avec `onSubmit={handleSubmit(onSubmit)}` et désactiver le bouton avec `disabled={isSubmitting}`.",
    ],
  },
  quiz: [
    {
      id: "rhf-rendering",
      question:
        "Pourquoi React Hook Form provoque moins de re-renders qu'un formulaire contrôlé avec useState ?",
      options: [
        "Il utilise un contexte React optimisé avec `useMemo`",
        "Il contrôle les champs via des refs DOM natifs — pas de state mis à jour à chaque frappe",
        "Il bat le state React en utilisant `useReducer`",
        "Il retarde les mises à jour grâce à `startTransition`",
      ],
      correctOptionIndex: 1,
      explanation:
        "RHF attache des refs aux éléments DOM natifs et lit les valeurs directement depuis le DOM à la soumission. Aucun state React n'est mis à jour pendant la frappe, donc aucun re-render. C'est le contraire d'un input contrôlé où chaque frappe met à jour du state.",
    },
    {
      id: "rhf-register",
      question: "À quoi sert le spread `{...register('email')}` sur un `<input>` ?",
      options: [
        "Il passe uniquement la prop `name` pour identifier le champ",
        "Il passe `name`, `ref`, `onChange` et `onBlur` pour connecter le champ à RHF",
        "Il applique la validation HTML5 native via les attributs `required` et `pattern`",
        "Il crée un état local pour le champ",
      ],
      correctOptionIndex: 1,
      explanation:
        "`register('email')` retourne un objet `{ name, ref, onChange, onBlur }`. Le spread attache la ref (pour lire la valeur) et les handlers (pour déclencher la validation au bon moment). Sans le spread complet, le champ n'est pas correctement connecté.",
    },
    {
      id: "rhf-handlesubmit",
      question:
        "Que se passe-t-il si le formulaire est invalide quand l'utilisateur clique sur Submit ?",
      options: [
        "`handleSubmit` appelle `onSubmit` avec les valeurs partielles",
        "`handleSubmit` bloque l'appel à `onSubmit`, remplit `formState.errors` et provoque un re-render",
        "Une exception est levée que le développeur doit attraper",
        "`handleSubmit` soumet quand même — c'est à `onSubmit` de vérifier les erreurs",
      ],
      correctOptionIndex: 1,
      explanation:
        "`handleSubmit` exécute la validation avant d'appeler `onSubmit`. Si la validation échoue, `onSubmit` n'est jamais appelé, `formState.errors` est peuplé avec les erreurs, et le composant re-rend pour les afficher.",
    },
    {
      id: "rhf-defaultvalues",
      question: "Pourquoi est-il important de passer `defaultValues` à `useForm` ?",
      options: [
        "C'est obligatoire — RHF lève une erreur sans defaultValues",
        "Cela évite l'avertissement React \"uncontrolled to controlled\" et initialise les types des champs",
        "Cela active la validation automatique dès le chargement",
        "Cela remplace la nécessité d'utiliser zodResolver",
      ],
      correctOptionIndex: 1,
      explanation:
        "Sans `defaultValues`, les champs partent de `undefined`. Quand l'utilisateur tape, ils passent à une string — React avertit du passage \"uncontrolled to controlled\". En plus, `defaultValues` permet à TypeScript d'inférer correctement les types si on n'a pas de générique explicite.",
    },
  ],
  checklist: [
    {
      id: "understand-no-rerender",
      text: "Je comprends que RHF évite les re-renders pendant la frappe en utilisant des refs, pas du state.",
    },
    {
      id: "know-register",
      text: "Je sais utiliser `{...register('field')}` pour connecter un champ et `errors.field?.message` pour afficher l'erreur.",
    },
    {
      id: "know-handlesubmit",
      text: "Je sais que `handleSubmit(fn)` valide avant d'appeler `fn` et que `fn` reçoit les valeurs typées.",
    },
    {
      id: "know-defaultvalues",
      text: "Je fournis toujours `defaultValues` pour éviter les avertissements React et typer implicitement le formulaire.",
    },
    {
      id: "know-formstate",
      text: "Je sais lire `formState.isSubmitting` pour désactiver le bouton submit pendant l'envoi.",
    },
  ],
};
