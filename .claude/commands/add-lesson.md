# Ajouter une leçon

Ajoute une nouvelle leçon au module `$ARGUMENTS` (slug du module, ex: `app-router`).

## Étapes

1. **Identifier le module cible** dans `src/content/courses.ts` — vérifier le slug et la liste des leçons existantes pour choisir le bon `position`.

2. **Créer le fichier de contenu français** dans `src/content/lessons/fr/<slug>.ts` en suivant le type `LessonContent` défini dans `src/content/lessons/types.ts`. Remplir au minimum : `slug`, `mentalModel`, `sections` (avec au moins une section + exemple de code si pertinent), `checklist`.

3. **Créer le fichier de contenu anglais** dans `src/content/lessons/en/<slug>.ts` — traduction fidèle du contenu français.

4. **Enregistrer la leçon dans les index** :
   - `src/content/lessons/fr/index.ts` — ajouter l'import et l'export
   - `src/content/lessons/en/index.ts` — idem

5. **Déclarer la leçon dans courses.ts** :
   - Ajouter l'entrée `CourseLesson` dans le tableau `lessons` du module cible, pour `fr` et `en`.
   - Respecter l'ordre des `position`.

6. **Ajouter la leçon en base** via migration Prisma :
   ```bash
   npx prisma migrate dev --name add_lesson_<slug>
   ```
   Ou via `prisma/seed.ts` si les données de seed sont utilisées.

7. **Vérifier** :
   ```bash
   npm run build
   ```
   Puis naviguer vers `http://localhost:3000/fr/modules/<moduleSlug>/<lessonSlug>` pour valider le rendu.

## Rappels

- Respecter le type `LessonContent` — pas de `any`, pas de champs optionnels laissés vides sans raison.
- Le `slug` doit être identique dans `courses.ts`, les fichiers de contenu, et Prisma.
- `checklist` est obligatoire (minimum 3 items).
- `exercise` est fortement recommandé.
