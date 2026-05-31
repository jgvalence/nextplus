import { appRouterIntroduction } from "./app-router-introduction";
import { directivesNextjs } from "./directives-nextjs";
import { frontiereClient } from "./frontiere-client";
import { introductionZod } from "./introduction-zod";
import { introductionTestsNextjs } from "./introduction-tests-nextjs";
import { layoutsEtPages } from "./layouts-et-pages";
import { premiereServerAction } from "./premiere-server-action";
import { revalidationCache } from "./revalidation-cache";
import { requetesPrisma } from "./requetes-prisma";
import { schemaEtModeles } from "./schema-et-modeles";
import { serverComponentsParDefaut } from "./server-components-par-defaut";
import { testerComposantsReact } from "./tester-composants-react";
import { testerSchemasZod } from "./tester-schemas-zod";
import { testerServerActions } from "./tester-server-actions";
import { testsE2ePlaywright } from "./tests-e2e-playwright";
import { usestateFondamentaux } from "./usestate-fondamentaux";
import { quelOutilDeState } from "./quel-outil-de-state";
import { authentificationNextauth } from "./authentification-nextauth";
import { architectureBonnesPratiques } from "./architecture-bonnes-pratiques";
import { internationalisationNextjs } from "./internationalisation-nextjs";
import { erreursFrequentesNextjs } from "./erreurs-frequentes-nextjs";
import { integrerIaNextjs } from "./integrer-ia-nextjs";
import { accessibiliteNextjs } from "./accessibilite-nextjs";
import { seoMetadataNextjs } from "./seo-metadata-nextjs";
import type { LessonContent } from "../types";

export const lessonContentBySlug: Record<string, LessonContent> = {
  [appRouterIntroduction.slug]: appRouterIntroduction,
  [layoutsEtPages.slug]: layoutsEtPages,
  [serverComponentsParDefaut.slug]: serverComponentsParDefaut,
  [frontiereClient.slug]: frontiereClient,
  [directivesNextjs.slug]: directivesNextjs,
  [premiereServerAction.slug]: premiereServerAction,
  [usestateFondamentaux.slug]: usestateFondamentaux,
  [quelOutilDeState.slug]: quelOutilDeState,
  [authentificationNextauth.slug]: authentificationNextauth,
  [architectureBonnesPratiques.slug]: architectureBonnesPratiques,
  [internationalisationNextjs.slug]: internationalisationNextjs,
  [erreursFrequentesNextjs.slug]: erreursFrequentesNextjs,
  [integrerIaNextjs.slug]: integrerIaNextjs,
  [accessibiliteNextjs.slug]: accessibiliteNextjs,
  [seoMetadataNextjs.slug]: seoMetadataNextjs,
  [revalidationCache.slug]: revalidationCache,
  [schemaEtModeles.slug]: schemaEtModeles,
  [requetesPrisma.slug]: requetesPrisma,
  [introductionZod.slug]: introductionZod,
  [introductionTestsNextjs.slug]: introductionTestsNextjs,
  [testerSchemasZod.slug]: testerSchemasZod,
  [testerServerActions.slug]: testerServerActions,
  [testerComposantsReact.slug]: testerComposantsReact,
  [testsE2ePlaywright.slug]: testsE2ePlaywright,
};
