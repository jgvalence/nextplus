# Ajouter un module

Ajoute un nouveau module de cours à la plateforme. Arguments attendus : `$ARGUMENTS` = slug du module (ex: `react-patterns`).

## Étapes

1. **Déclarer le module dans `src/content/courses.ts`** pour les deux locales (`fr` et `en`) :
   - `slug` unique en kebab-case
   - `position` = dernier position + 1
   - `title` et `description` traduits
   - `lessons: []` pour commencer

2. **Créer la migration Prisma** pour le nouveau Module :
   ```bash
   npx prisma migrate dev --name add_module_<slug>
   ```

3. **Ajouter au moins une première leçon** avec `/add-lesson <slug-du-module>` pour que le module ait du contenu.

4. **Vérifier** :
   ```bash
   npm run build
   ```
   Naviguer vers `http://localhost:3000/fr/modules/<slug>` pour valider la page du module.

## Rappels

- Le `slug` doit être identique dans `courses.ts` et en base Prisma.
- Un module sans leçon affichera "0 leçons" sur la page modules — ajouter du contenu immédiatement.
- Respecter la cohérence thématique : un module = un concept clairement délimité.
