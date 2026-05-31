# Ajouter un cours externe Anthropic Academy

Ajoute un nouveau cours externe à la section Anthropic Academy. Arguments attendus : `$ARGUMENTS` = titre du cours.

## Étapes

1. **Vérifier l'URL Skilljar** — tous les cours sont sur `https://anthropic.skilljar.com/<slug>`. Confirmer que l'URL répond (pas de 404) avant de l'ajouter.

2. **Ouvrir `src/content/external-courses.ts`** et ajouter l'entrée dans les deux locales (`fr` et `en`) :
   - Choisir la bonne `phase` (1 = Fondations, 2 = Cœur technique, 3 = Cloud)
   - Choisir la bonne `category` parmi : `Fondations | API | MCP | Claude Code | Agent | Cowork | Cloud`
   - Choisir le bon `level` : `beginner | intermediate | advanced`
   - Définir `position` = dernier `position` de la phase + 1
   - Écrire une description de 2-3 phrases : ce qu'on apprend + pourquoi c'est utile

3. **Mettre à jour les dictionnaires** si une nouvelle catégorie ou un nouveau niveau est introduit :
   - `src/i18n/dictionaries/fr/academy.ts`
   - `src/i18n/dictionaries/en/academy.ts`

4. **Mettre à jour `categoryStyles`** dans `src/app/[lang]/academy/page.tsx` si une nouvelle catégorie est ajoutée.

5. **Vérifier** :
   ```bash
   npm run build
   ```

## Rappels

- Les cours sont des liens externes — ne pas reproduire leur contenu, juste les référencer.
- Les descriptions doivent être en français dans la locale `fr` et en anglais dans la locale `en`.
- Maintenir l'ordre de progression logique au sein de chaque phase.
