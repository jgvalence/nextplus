# Next+ — Plateforme d'apprentissage Next.js

Plateforme personnelle de progression sur Next.js 15 — contenu structuré en modules, suivi de progression, quiz, et intégration de cours Anthropic Academy.

## Stack technique

- **Next.js 15** — App Router, Server Components, Server Actions
- **TypeScript** — typage strict end-to-end
- **Prisma 7** — ORM TypeScript-first, SQLite via libSQL adapter
- **next-auth v5** — authentification JWT (GitHub OAuth)
- **TanStack Query v5** — cache et synchronisation des données côté client
- **Zustand** — état UI partagé
- **shadcn/ui + Tailwind CSS v4** — design system cohérent avec tokens sémantiques
- **Zod v4** — validation côté client et serveur
- **React Hook Form** — formulaires typés

## Fonctionnalités

- **14 modules Next.js** couvrant App Router, Server Components, data fetching, auth, optimisation, déploiement
- **Suivi de progression** par leçon avec persistance en base
- **Favoris** par leçon
- **Quiz interactifs** avec révélation progressive des réponses
- **Checklist personnalisée** par leçon
- **Export PDF** des leçons
- **Section Academy** — référencement des cours Anthropic (Skilljar)
- **Bilingue FR / EN** — routes localisées `/{lang}/...`
- **Thème clair / sombre**
- **Sidebar collapsible** avec navigation persistante

## Architecture

```
src/
├── app/[lang]/          # Routes localisées (fr, en)
├── components/          # Composants métier
├── components/ui/       # Primitives shadcn/ui
├── actions/             # Server Actions (mutations)
├── content/             # Contenu statique des cours
├── i18n/                # Dictionnaires de traduction
├── lib/                 # Prisma, auth, utils
└── store/               # Zustand stores
```

**Data flow :** Server Components → Prisma direct. Client Components → TanStack Query → Server Actions → Prisma → SQLite.

## Démarrage

```bash
# Installer les dépendances
npm install

# Configurer l'environnement
cp .env.example .env.local
# Renseigner DATABASE_URL et AUTH_SECRET

# Initialiser la base de données
npx prisma migrate dev
npx prisma db seed

# Lancer le serveur de développement
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

## Variables d'environnement

| Variable | Description |
|---|---|
| `DATABASE_URL` | URL SQLite — ex. `file:./dev.db` |
| `AUTH_SECRET` | Secret JWT — `openssl rand -base64 32` |
| `AUTH_GITHUB_ID` | GitHub OAuth App ID |
| `AUTH_GITHUB_SECRET` | GitHub OAuth App Secret |
