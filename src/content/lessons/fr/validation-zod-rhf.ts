import type { LessonContent } from "../types";

export const validationZodRhf: LessonContent = {
  slug: "validation-zod-rhf",
  mentalModel:
    "`zodResolver(schema)` branche un schéma Zod sur React Hook Form. RHF appelle le resolver à la soumission (ou à chaque frappe en mode `onChange`), et les erreurs Zod sont automatiquement mappées sur `formState.errors`. Le schéma sert à la fois de source de vérité des types (`z.infer`) et de validateur runtime.",
  sections: [
    {
      title: "zodResolver — le lien entre Zod et RHF",
      body: [
        "`@hookform/resolvers/zod` expose `zodResolver`, un adaptateur qui traduit les erreurs Zod en erreurs RHF.",
        "On le passe à `useForm` via l'option `resolver`. RHF prend en charge l'appel au bon moment — plus besoin de règles inline dans `register`.",
        "L'avantage principal : le schéma Zod est déclaré **une seule fois** dans `src/lib/validations/`, puis réutilisé côté client (RHF) et côté serveur (Server Action).",
      ],
      codeExample: {
        language: "tsx",
        code: `// src/lib/validations/contact.ts
import { z } from "zod"

export const contactSchema = z.object({
  name: z.string().min(2, "Nom trop court"),
  email: z.string().email("Email invalide"),
  message: z.string().min(10, "Message trop court").max(500),
})

export type ContactData = z.infer<typeof contactSchema>

// src/components/contact-form.tsx
"use client"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { contactSchema, type ContactData } from "@/lib/validations/contact"

export function ContactForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<ContactData>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", message: "" },
  })
  // ...
}`,
      },
    },
    {
      title: "Afficher les erreurs par champ",
      body: [
        "Quand la validation échoue, `formState.errors` est peuplé avec les messages d'erreur définis dans le schéma Zod.",
        "`errors.name?.message` retourne le message de la première règle violée sur le champ `name` — c'est une `string | undefined`.",
        "La convention habituelle : afficher un `<p>` avec `text-destructive` sous chaque champ. Les composants shadcn/ui `FormMessage` automatisent cela si on utilise le composant `Form`.",
      ],
      codeExample: {
        language: "tsx",
        code: `const { register, formState: { errors } } = useForm<ContactData>({
  resolver: zodResolver(contactSchema),
  defaultValues: { name: "", email: "", message: "" },
})

return (
  <form>
    <div>
      <label htmlFor="name">Nom</label>
      <input id="name" {...register("name")} />
      {errors.name && (
        <p className="text-sm text-destructive">{errors.name.message}</p>
      )}
    </div>

    <div>
      <label htmlFor="email">Email</label>
      <input id="email" type="email" {...register("email")} />
      {errors.email && (
        <p className="text-sm text-destructive">{errors.email.message}</p>
      )}
    </div>

    <div>
      <label htmlFor="message">Message</label>
      <textarea id="message" {...register("message")} />
      {errors.message && (
        <p className="text-sm text-destructive">{errors.message.message}</p>
      )}
    </div>
  </form>
)`,
      },
    },
    {
      title: "Mode de validation",
      body: [
        "Par défaut (`mode: 'onSubmit'`), la validation ne se déclenche qu'à la soumission. C'est le comportement le moins intrusif.",
        "`mode: 'onBlur'` valide quand l'utilisateur quitte un champ — bon compromis entre feedback rapide et sobriété.",
        "`mode: 'onChange'` valide à chaque frappe — feedback immédiat mais plus de re-renders. À réserver aux cas où l'UX l'exige.",
        "`reValidateMode` contrôle quand un champ déjà invalide est re-validé (par défaut `'onChange'` — dès que l'utilisateur corrige).",
      ],
      codeExample: {
        language: "tsx",
        code: `// Validation à la soumission (défaut) — recommandé
const form = useForm<ContactData>({
  resolver: zodResolver(contactSchema),
  defaultValues: { name: "", email: "", message: "" },
})

// Validation au blur
const form = useForm<ContactData>({
  resolver: zodResolver(contactSchema),
  defaultValues: { name: "", email: "", message: "" },
  mode: "onBlur",
})

// Validation en temps réel
const form = useForm<ContactData>({
  resolver: zodResolver(contactSchema),
  defaultValues: { name: "", email: "", message: "" },
  mode: "onChange",
})`,
      },
    },
    {
      title: "Schéma partagé client/serveur",
      body: [
        "Le même schéma Zod peut être importé dans le formulaire (pour `zodResolver`) et dans la Server Action (pour `safeParse`). C'est l'architecture recommandée : un seul endroit de vérité.",
        "Si le schéma change (nouvelle règle, nouveau champ), les deux côtés sont mis à jour automatiquement.",
        "La validation client (RHF + zodResolver) améliore l'UX. La validation serveur (safeParse dans l'action) protège l'application. Les deux sont obligatoires — ne jamais supprimer la validation serveur sous prétexte que RHF valide déjà.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/lib/validations/contact.ts — source de vérité unique
import { z } from "zod"

export const contactSchema = z.object({
  name: z.string().min(2, "Nom trop court"),
  email: z.string().email("Email invalide"),
  message: z.string().min(10, "Message trop court"),
})

export type ContactData = z.infer<typeof contactSchema>

// src/actions/contact.ts — validation côté serveur
"use server"
import { contactSchema } from "@/lib/validations/contact"

export async function sendContact(data: unknown) {
  const result = contactSchema.safeParse(data)
  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors }
  }
  // result.data est un ContactData typé et sûr
  await db.contact.create({ data: result.data })
  return { success: true }
}`,
      },
    },
  ],
  commonMistakes: [
    "Mélanger les règles inline de `register` avec `zodResolver` — les règles inline sont ignorées quand un resolver est présent. Tout doit être dans le schéma Zod.",
    "Oublier `defaultValues` quand on utilise zodResolver — sans valeurs par défaut, les champs partent `undefined` et Zod peut les rejeter comme `required`.",
    "Supprimer la validation serveur parce que RHF valide déjà — un attaquant peut contourner le JavaScript côté client. La validation serveur est non-négociable.",
    "Importer zodResolver depuis `@hookform/resolvers` au lieu de `@hookform/resolvers/zod` — le sous-chemin est requis.",
  ],
  bestPractices: [
    "Déclarer les schémas dans `src/lib/validations/` avec le suffixe `Schema` et exporter le type inféré juste à côté.",
    "Utiliser `mode: 'onBlur'` plutôt que `'onSubmit'` pour les formulaires longs — l'utilisateur reçoit un feedback sans attendre la soumission.",
    "Garder les messages d'erreur dans le schéma Zod, pas dans les composants — ils sont ainsi réutilisables partout.",
    "Avec shadcn/ui, utiliser les composants `Form`, `FormField`, `FormItem`, `FormMessage` qui s'intègrent nativement avec RHF.",
  ],
  exercise: {
    prompt:
      "Dans `src/lib/validations/register.ts`, crée un `registerSchema` avec : `username` (string, 3–20 chars), `email` (string, email), `password` (string, min 8), `confirmPassword` (string). Ajoute un `.refine()` qui vérifie que `password === confirmPassword`. Crée un composant `RegisterForm` qui utilise `useForm` avec `zodResolver(registerSchema)` et affiche les erreurs sous chaque champ, y compris l'erreur de `confirmPassword`.",
    correction: [
      "Définir le schéma avec `.refine(data => data.password === data.confirmPassword, { message: 'Mots de passe différents', path: ['confirmPassword'] })`.",
      "Exporter `type RegisterData = z.infer<typeof registerSchema>`.",
      "Dans le composant, passer `resolver: zodResolver(registerSchema)` et `defaultValues` pour les 4 champs.",
      "Pour le champ `confirmPassword`, afficher `{errors.confirmPassword && <p>{errors.confirmPassword.message}</p>}` — les erreurs de `.refine()` arrivent sur le chemin spécifié.",
    ],
  },
  quiz: [
    {
      id: "zodresolver-location",
      question: "Comment brancher zodResolver sur React Hook Form ?",
      options: [
        "En l'important et en appelant `zodResolver(schema)` directement dans `handleSubmit`",
        "En le passant à l'option `resolver` de `useForm` : `useForm({ resolver: zodResolver(schema) })`",
        "En l'appliquant dans chaque `register('field', { validate: zodResolver })`",
        "En enveloppant le formulaire dans un composant `<ZodProvider>`",
      ],
      correctOptionIndex: 1,
      explanation:
        "`resolver` est une option de `useForm` qui délègue toute la validation à un adaptateur externe. `zodResolver(schema)` retourne une fonction compatible avec ce contrat — RHF l'appelle automatiquement à la soumission ou selon le `mode` configuré.",
    },
    {
      id: "zodresolver-rules",
      question:
        "Que se passe-t-il si on passe à la fois `zodResolver` ET des règles inline dans `register` ?",
      options: [
        "Les deux validations s'exécutent et les erreurs s'accumulent",
        "Les règles inline prennent la priorité sur le resolver",
        "Les règles inline sont ignorées — le resolver prend le contrôle total",
        "Cela lève une erreur à la compilation",
      ],
      correctOptionIndex: 2,
      explanation:
        "Quand un `resolver` est configuré, RHF lui délègue entièrement la validation. Les règles inline de `register` (`required`, `minLength`, etc.) sont ignorées silencieusement. Toute la logique de validation doit être dans le schéma Zod.",
    },
    {
      id: "zodresolver-server",
      question:
        "Pourquoi doit-on valider avec le schéma Zod dans la Server Action même si RHF valide déjà côté client ?",
      options: [
        "Pour améliorer les performances côté serveur",
        "Parce qu'un attaquant peut envoyer une requête directe à la Server Action en contournant le JavaScript",
        "Parce que zodResolver ne fonctionne qu'avec des composants client",
        "Pour générer des messages d'erreur différents selon la langue",
      ],
      correctOptionIndex: 1,
      explanation:
        "La validation côté client est contournable — il suffit d'envoyer une requête HTTP directement à la Server Action sans passer par l'interface. La validation serveur (safeParse dans l'action) est la seule qui protège réellement l'application.",
    },
  ],
  checklist: [
    {
      id: "know-zodresolver",
      text: "Je sais installer `zodResolver` et le passer à l'option `resolver` de `useForm`.",
    },
    {
      id: "know-shared-schema",
      text: "Je place mon schéma Zod dans `src/lib/validations/` et l'importe dans le formulaire ET la Server Action.",
    },
    {
      id: "know-error-display",
      text: "Je lis `errors.field?.message` et l'affiche sous chaque champ avec `text-destructive`.",
    },
    {
      id: "know-no-inline-rules",
      text: "Je ne mélange pas les règles inline de `register` avec `zodResolver` — tout est dans le schéma.",
    },
    {
      id: "know-server-validation",
      text: "Je maintiens la validation Zod côté serveur dans chaque Server Action, même si le client valide déjà.",
    },
  ],
};
