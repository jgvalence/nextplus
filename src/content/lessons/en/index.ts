import { appRouterIntroduction } from "./app-router-introduction";
import { clientBoundary } from "./frontiere-client";
import { introductionTestsNextjs } from "./introduction-tests-nextjs";
import { introductionZod } from "./introduction-zod";
import { layoutsAndPages } from "./layouts-et-pages";
import { firstServerAction } from "./premiere-server-action";
import { prismaQueries } from "./requetes-prisma";
import { revalidationCache } from "./revalidation-cache";
import { schemaAndModels } from "./schema-et-modeles";
import { serverComponentsByDefault } from "./server-components-par-defaut";
import { nextjsDirectives } from "./directives-nextjs";
import { testerComposantsReact } from "./tester-composants-react";
import { testerSchemasZod } from "./tester-schemas-zod";
import { testerServerActions } from "./tester-server-actions";
import { testsE2ePlaywright } from "./tests-e2e-playwright";
import { usestateFundamentals } from "./usestate-fondamentaux";
import { whichStateTool } from "./quel-outil-de-state";
import { authenticationNextauth } from "./authentification-nextauth";
import { architectureBestPractices } from "./architecture-bonnes-pratiques";
import { internationalisationNextjs as i18nNextjs } from "./internationalisation-nextjs";
import { commonNextjsErrors } from "./erreurs-frequentes-nextjs";
import { integratingAiNextjs } from "./integrer-ia-nextjs";
import { accessibilityNextjs } from "./accessibilite-nextjs";
import { seoMetadataNextjs } from "./seo-metadata-nextjs";
import type { LessonContent } from "../types";

export const lessonContentBySlug: Record<string, LessonContent> = {
  [appRouterIntroduction.slug]: appRouterIntroduction,
  [layoutsAndPages.slug]: layoutsAndPages,
  [serverComponentsByDefault.slug]: serverComponentsByDefault,
  [clientBoundary.slug]: clientBoundary,
  [nextjsDirectives.slug]: nextjsDirectives,
  [firstServerAction.slug]: firstServerAction,
  [usestateFundamentals.slug]: usestateFundamentals,
  [whichStateTool.slug]: whichStateTool,
  [authenticationNextauth.slug]: authenticationNextauth,
  [architectureBestPractices.slug]: architectureBestPractices,
  [i18nNextjs.slug]: i18nNextjs,
  [commonNextjsErrors.slug]: commonNextjsErrors,
  [integratingAiNextjs.slug]: integratingAiNextjs,
  [accessibilityNextjs.slug]: accessibilityNextjs,
  [seoMetadataNextjs.slug]: seoMetadataNextjs,
  [revalidationCache.slug]: revalidationCache,
  [schemaAndModels.slug]: schemaAndModels,
  [prismaQueries.slug]: prismaQueries,
  [introductionZod.slug]: introductionZod,
  [introductionTestsNextjs.slug]: introductionTestsNextjs,
  [testerSchemasZod.slug]: testerSchemasZod,
  [testerServerActions.slug]: testerServerActions,
  [testerComposantsReact.slug]: testerComposantsReact,
  [testsE2ePlaywright.slug]: testsE2ePlaywright,
};
