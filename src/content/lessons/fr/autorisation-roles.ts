import type { LessonContent } from "../types";

export const autorisationRoles: LessonContent = {
  slug: "autorisation-roles",
  mentalModel:
    "L'**authentification** répond à « qui êtes-vous ? » (session, JWT). L'**autorisation** répond à « qu'avez-vous le droit de faire ? » (rôles, ownership). Next.js n'a pas de système d'autorisation intégré : vous le construisez en deux couches complémentaires. Le middleware bloque l'accès aux routes par rôle avant même que la page se rende. Les Server Actions vérifient le rôle ET l'ownership de la ressource avant chaque mutation. Les deux couches sont nécessaires — l'une ne remplace pas l'autre.",
  sections: [
    {
      title: "Deux questions distinctes",
      body: [
        "L'authentification et l'autorisation sont souvent confondues car elles apparaissent au même endroit dans le code, mais elles répondent à des questions différentes.",
        "**Authentification** : est-ce que cette personne est bien celle qu'elle prétend être ? → `auth()` retourne `null` si non connecté.",
        "**Autorisation** : est-ce que cette personne a le droit d'effectuer cette action sur cette ressource ? → à vous d'implémenter.",
        "Vérifier la session ne suffit pas : un utilisateur connecté n'a pas forcément le droit de tout faire. Un utilisateur peut être authentifié mais non autorisé à accéder à une ressource d'administration, ou à modifier la note d'un autre utilisateur.",
      ],
    },
    {
      title: "Ajouter des rôles : Prisma + JWT",
      body: [
        "La première étape est d'ajouter un champ `role` au modèle `User` dans Prisma avec un enum.",
        "Ensuite, propager ce rôle dans le token JWT via le callback `jwt` dans `src/lib/auth.ts` — sinon `session.user.role` sera toujours `undefined`.",
        "Enfin, déclarer `role` dans le type `Session` via le fichier `src/types/next-auth.d.ts` pour que TypeScript reconnaisse la propriété.",
      ],
      codeExample: {
        language: "ts",
        code: `// prisma/schema.prisma
enum Role {
  USER
  ADMIN
}

model User {
  id    String  @id @default(cuid())
  email String? @unique
  role  Role    @default(USER)
  // ... autres champs
}

// ---

// src/lib/auth.ts — propager le rôle dans le JWT
export const { handlers, auth, signIn, signOut } = NextAuth({
  // ...
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        // Lire le rôle depuis la base à la connexion
        const dbUser = await prisma.user.findUnique({
          where: { id: user.id },
          select: { role: true },
        })
        token.role = dbUser?.role ?? "USER"
      }
      return token
    },
    session({ session, token }) {
      if (token.id) session.user.id = token.id as string
      if (token.role) session.user.role = token.role as string
      return session
    },
  },
})

// ---

// src/types/next-auth.d.ts — augmenter le type Session
import "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role: "USER" | "ADMIN"
      name?: string | null
      email?: string | null
      image?: string | null
    }
  }
}`,
      },
    },
    {
      title: "Vérifier un rôle dans le middleware",
      body: [
        "Le middleware est la couche la plus efficace pour protéger des routes entières selon le rôle : il court-circuite la requête avant que la page ne commence à se rendre.",
        "Accéder au rôle via `req.auth?.user?.role` (Auth.js v5 expose la session dans `req.auth` quand le middleware wrapp `auth`).",
        "Le middleware protège l'accès aux routes. Il ne remplace pas la vérification dans les Server Actions — un attaquant peut toujours appeler une action directement sans passer par la route.",
      ],
      codeExample: {
        language: "ts",
        code: `// middleware.ts
import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"

export default auth((req) => {
  const { nextUrl, auth: session } = req

  // Protéger toutes les routes /admin
  if (nextUrl.pathname.startsWith("/admin")) {
    if (!session) {
      return NextResponse.redirect(new URL("/login", nextUrl))
    }
    if (session.user.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/403", nextUrl))
    }
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}`,
      },
    },
    {
      title: "Vérifier un rôle dans une Server Action",
      body: [
        "Le middleware bloque les routes, mais une Server Action est un endpoint HTTP appelable directement — même sans passer par la page protégée.",
        "Chaque Server Action sensible doit vérifier le rôle elle-même, indépendamment du middleware.",
        "L'ordre canonique reste : session → autorisation (rôle) → validation Zod → mutation.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/actions/admin.ts
"use server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

type ActionResult = { success: true } | { success: false; error: string }

export async function deleteLesson(lessonId: string): Promise<ActionResult> {
  // 1. Session
  const session = await auth()
  if (!session?.user?.id) {
    return { success: false, error: "Connexion requise" }
  }

  // 2. Rôle — seul un admin peut supprimer une leçon
  if (session.user.role !== "ADMIN") {
    return { success: false, error: "Action réservée aux administrateurs" }
  }

  // 3. Mutation
  await prisma.lesson.delete({ where: { id: lessonId } })
  return { success: true }
}`,
      },
    },
    {
      title: "Combiner rôle et ownership",
      body: [
        "Certaines actions sont permises soit parce que l'utilisateur est admin, soit parce que la ressource lui appartient. C'est le pattern le plus courant pour les outils avec modération.",
        "La règle : un admin peut tout faire ; un utilisateur standard ne peut agir que sur ses propres ressources.",
        "Extraire cette logique dans un helper réutilisable évite de dupliquer le `if` dans chaque action.",
      ],
      codeExample: {
        language: "ts",
        code: `// src/lib/auth-utils.ts
import type { Session } from "next-auth"

type OwnedResource = { userId: string }

// Retourne true si l'utilisateur peut agir sur la ressource
export function canModify(session: Session, resource: OwnedResource): boolean {
  return (
    session.user.role === "ADMIN" ||
    resource.userId === session.user.id
  )
}

// ---

// src/actions/notes.ts
"use server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { canModify } from "@/lib/auth-utils"

export async function deleteNote(noteId: string) {
  const session = await auth()
  if (!session?.user?.id) {
    return { success: false, error: "Connexion requise" }
  }

  const note = await prisma.personalNote.findUnique({
    where: { id: noteId },
  })
  if (!note) {
    return { success: false, error: "Introuvable" }
  }

  // Un admin peut supprimer n'importe quelle note
  // Un utilisateur ne peut supprimer que les siennes
  if (!canModify(session, note)) {
    return { success: false, error: "Action non autorisée" }
  }

  await prisma.personalNote.delete({ where: { id: noteId } })
  return { success: true }
}`,
      },
    },
  ],
  commonMistakes: [
    "Protéger uniquement dans le middleware et oublier la vérification dans la Server Action — le middleware bloque les routes, pas les appels directs à l'action.",
    "Oublier de propager le rôle dans le callback `jwt` — `session.user.role` restera `undefined` même si le champ existe en base.",
    "Stocker le rôle uniquement dans le token sans le relire depuis la base à la connexion — si le rôle change en base, l'ancien token garde l'ancien rôle jusqu'à expiration.",
    "Retourner des messages d'erreur différents pour 'non trouvé' et 'non autorisé' — cela révèle à un attaquant si la ressource existe.",
    "Vérifier le rôle côté client pour masquer un bouton, et supposer que c'est suffisant — le composant est du JavaScript, un utilisateur peut le contourner.",
  ],
  bestPractices: [
    "Deux couches obligatoires : middleware pour les routes, Server Action pour les données.",
    "Toujours lire le rôle depuis `session.user.role` (JWT) — ne jamais l'accepter depuis les données du formulaire.",
    "Extraire `canModify(session, resource)` dans `src/lib/auth-utils.ts` pour centraliser la logique de permission.",
    "Retourner le même message générique pour 'non trouvé' et 'non autorisé' afin de ne pas exposer l'existence de la ressource.",
    "Si le rôle d'un utilisateur peut changer sans reconnexion, préférer une vérification en base plutôt que de lire le JWT.",
  ],
  exercise: {
    prompt:
      "Crée un helper `requireAdmin(session)` dans `src/lib/auth-utils.ts` qui retourne `{ success: false, error: 'Réservé aux administrateurs' }` si l'utilisateur n'est pas ADMIN, et `null` sinon. Ensuite utilise-le dans une Server Action `publishLesson(lessonId: string)` qui marque une leçon comme publiée (champ `published: true`). L'action doit : vérifier la session, appeler `requireAdmin`, puis mettre à jour la leçon.",
    correction: [
      "`requireAdmin` vérifie `session?.user?.role !== 'ADMIN'` et retourne l'objet d'erreur si vrai, sinon `null`.",
      "`publishLesson` appelle `auth()` en premier.",
      "Elle appelle `requireAdmin(session)` et retourne immédiatement son résultat si non-null.",
      "Elle appelle `prisma.lesson.update({ where: { id: lessonId }, data: { published: true } })`.",
      "Elle retourne `{ success: true }` en cas de succès.",
    ],
  },
  quiz: [
    {
      id: "authz-vs-authn",
      question:
        "Un middleware redirige les non-connectés vers `/login`. Est-ce suffisant pour protéger une Server Action d'administration ?",
      options: [
        "Oui — si l'utilisateur ne peut pas accéder à la page, il ne peut pas appeler l'action",
        "Non — une Server Action est un endpoint HTTP appelable directement, sans passer par la page",
        "Oui — le middleware intercepte aussi les appels aux Server Actions",
        "Non — mais seulement si l'application est exposée sur Internet",
      ],
      correctOptionIndex: 1,
      explanation:
        "Le middleware protège les routes Next.js (pages, layouts). Une Server Action est un endpoint HTTP POST avec une URL propre — n'importe qui peut l'appeler avec `curl` ou `fetch` depuis l'extérieur, sans passer par la page. Chaque action doit vérifier session et rôle elle-même.",
    },
    {
      id: "role-in-jwt",
      question:
        "Vous avez ajouté `role` au modèle `User` en base. Pourtant `session.user.role` est `undefined`. Quelle est la cause probable ?",
      options: [
        "Le champ `role` n'a pas de valeur par défaut dans Prisma",
        "Le rôle n'est pas propagé dans le callback `jwt` de `src/lib/auth.ts`",
        "Il faut utiliser la stratégie de session `database` plutôt que `jwt`",
        "Le type `Session` n'a pas été augmenté dans `next-auth.d.ts`",
      ],
      correctOptionIndex: 1,
      explanation:
        "Le JWT est construit lors de la connexion via le callback `jwt`. Si vous n'y ajoutez pas `token.role`, la session n'aura jamais cette propriété même si elle existe en base. L'augmentation de type dans `next-auth.d.ts` est aussi nécessaire mais pour TypeScript seulement — sans le callback, la valeur sera `undefined` à l'exécution.",
    },
    {
      id: "canmodify-pattern",
      question:
        "Un utilisateur ADMIN et un utilisateur standard tentent de supprimer la même note. Avec `canModify(session, resource)`, que se passe-t-il ?",
      options: [
        "Les deux peuvent supprimer — la session est valide pour les deux",
        "L'admin peut supprimer, l'utilisateur standard ne peut pas car la note ne lui appartient pas",
        "L'admin peut supprimer, l'utilisateur standard peut aussi s'il connaît l'ID",
        "Ni l'un ni l'autre — `canModify` retourne toujours false par défaut",
      ],
      correctOptionIndex: 1,
      explanation:
        "`canModify` retourne `true` si le rôle est ADMIN (quel que soit le propriétaire) OU si `resource.userId === session.user.id`. Un admin contourne la vérification d'ownership. Un utilisateur standard doit posséder la ressource.",
    },
  ],
  checklist: [
    {
      id: "two-layers",
      text: "Je protège les routes sensibles dans le middleware (rôle) ET dans chaque Server Action concernée (rôle + ownership).",
    },
    {
      id: "role-in-jwt-callback",
      text: "Le rôle est propagé dans le callback `jwt` de `src/lib/auth.ts` et déclaré dans `src/types/next-auth.d.ts`.",
    },
    {
      id: "no-client-role",
      text: "Je ne lis jamais un rôle depuis les données du formulaire — uniquement depuis `session.user.role`.",
    },
    {
      id: "canmodify-helper",
      text: "La logique de permission (rôle + ownership) est centralisée dans un helper, pas dupliquée dans chaque action.",
    },
    {
      id: "generic-error",
      text: "Je retourne le même message pour 'non trouvé' et 'non autorisé' pour ne pas révéler l'existence d'une ressource.",
    },
  ],
};
