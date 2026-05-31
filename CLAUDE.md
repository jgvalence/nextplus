# CLAUDE.md

@doc/bonnes-pratiques.md
@doc/design-system.md

---

## Référence complète

- `doc/fichierprincipal.md` — vision projet, objectifs, concept, catalogue des 14 modules Next.js
- `doc/todo.md` — roadmap MVP → V1 → V2

> **Règle** : dès qu'une tâche de `doc/todo.md` est terminée, la cocher immédiatement (`- [ ]` → `- [x]`).

---

## Commands

```bash
npm run dev        # Start dev server on http://localhost:3000
npm run build      # Production build (also runs TypeScript check)
npm run lint       # ESLint
npm run start      # Start production server

npx prisma migrate dev --name <name>   # Create and apply a migration
npx prisma generate                     # Regenerate Prisma client after schema changes
npx prisma studio                       # Open Prisma Studio GUI
npx shadcn@latest add <component>       # Add a shadcn/ui component
```

---

## Architecture — Contraintes de versions

- **Prisma 7** — générateur TypeScript-first `prisma-client`. Client généré dans `src/generated/prisma/`. Toujours importer depuis `@/generated/prisma/client`, jamais depuis `@prisma/client`. Requiert un driver adapter : `src/lib/prisma.ts` utilise `@prisma/adapter-libsql` + `@libsql/client`. Après tout changement de schema, lancer `prisma generate`.
- **next-auth v5 beta** — API Auth.js v5 : `export const { handlers, auth, signIn, signOut } = NextAuth({...})`. Pas le style v4.
- **Zod v4** — quelques APIs diffèrent de Zod v3.
- **TanStack Query v5** — `useQuery` prend obligatoirement un objet `{ queryKey, queryFn }`.

### Data flow

```
Client components → TanStack Query (useQuery/useMutation)
                  → Server Actions ou API Routes
                  → src/lib/prisma.ts (singleton Prisma)
                  → SQLite via libsql adapter
```

Server Components appellent `prisma` directement. Client Components passent par TanStack Query. `getQueryClient()` dans `src/lib/query-client.ts` retourne un singleton côté client et une instance fraîche côté serveur.

### Auth

Config dans `src/lib/auth.ts`. Stratégie de session : JWT. `session.user.id` typé via `src/types/next-auth.d.ts`. Route handler dans `src/app/api/auth/[...nextauth]/route.ts` qui ré-exporte `{ GET, POST }` depuis `handlers`.

Protéger une page ou une Server Action : `const session = await auth()`.

### State management

- État serveur (données DB) : TanStack Query
- État UI client : Zustand — stores dans `src/store/`

### Formulaires

React Hook Form + `zodResolver` + `z.infer<typeof schema>`. Schémas dans `src/lib/validations/`.

### Environnement

Variables requises dans `.env.local` :
- `DATABASE_URL` — ex. `file:./dev.db` pour SQLite local
- `AUTH_SECRET` — générer avec `openssl rand -base64 32`
- Variables OAuth selon les providers (`AUTH_GITHUB_ID`, etc.)

L'URL de datasource pour les migrations Prisma est dans `prisma.config.ts`, pas dans `prisma/schema.prisma`.

---

## Skills Claude Code

Des slash commands sont disponibles dans `.claude/commands/` :

- `/add-lesson <moduleSlug>` — ajouter une leçon (contenu, index, courses.ts, migration)
- `/add-module <slug>` — créer un nouveau module
- `/add-external-course <titre>` — référencer un nouveau cours Anthropic Academy

---

## Section Anthropic Academy

Les cours externes Anthropic sont dans `src/content/external-courses.ts` (type `ExternalCourse`).
Page : `/{lang}/academy`. Organisée en 3 phases : Fondations · Cœur technique · Cloud.
Ces cours sont des liens externes (Skilljar) — ne jamais reproduire leur contenu.
