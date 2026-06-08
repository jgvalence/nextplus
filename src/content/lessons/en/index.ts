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
import { introductionRhf } from "./introduction-rhf";
import { validationZodRhf } from "./validation-zod-rhf";
import { rhfServerAction } from "./rhf-server-action";
import { useeffectDependances } from "./useeffect-dependances";
import { usememoUsecallback } from "./usememo-usecallback";
import { userefDom } from "./useref-dom";
import { hooksPersonnalises } from "./hooks-personnalises";
import { gestionErreursServerActions } from "./gestion-erreurs-server-actions";
import { securiteServerActions } from "./securite-server-actions";
import { zodTransformations } from "./zod-transformations";
import { zodAvance } from "./zod-avance";
import { zustandPratique } from "./zustand-pratique";
import { tanstackQueryPratique } from "./tanstack-query-pratique";
import { middlewareNextjs } from "./middleware-nextjs";
import { migrationsPrisma } from "./migrations-prisma";
import { outilsDebugNextjs } from "./outils-debug-nextjs";
import { routeHandlers } from "./route-handlers";
import { autorisationRoles } from "./autorisation-roles";
import { architectureIa } from "./architecture-ia";
import { organiserSkillsClaudeCode } from "./organiser-skills-claude-code";
import { ecrireClaudeMd } from "./ecrire-claude-md";
import { patternsMcp } from "./patterns-mcp";
import { claudeCommeReviewer } from "./claude-comme-reviewer";
import { settingsJsonClaude } from "./settings-json-claude";
import { gererContexteConversations } from "./gerer-contexte-conversations";
import { choisirSonModele } from "./choisir-son-modele";
import { structurerSystemPrompt } from "./structurer-system-prompt";
import { concevoirAgentSimple } from "./concevoir-agent-simple";
import { promptCaching } from "./prompt-caching";
import { toolUseFunctionCalling } from "./tool-use-function-calling";
import { subagentsDelegation } from "./subagents-delegation";
import { fewShotHallucinations } from "./few-shot-hallucinations";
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
  [introductionRhf.slug]: introductionRhf,
  [validationZodRhf.slug]: validationZodRhf,
  [rhfServerAction.slug]: rhfServerAction,
  [useeffectDependances.slug]: useeffectDependances,
  [usememoUsecallback.slug]: usememoUsecallback,
  [userefDom.slug]: userefDom,
  [hooksPersonnalises.slug]: hooksPersonnalises,
  [gestionErreursServerActions.slug]: gestionErreursServerActions,
  [securiteServerActions.slug]: securiteServerActions,
  [zodTransformations.slug]: zodTransformations,
  [zodAvance.slug]: zodAvance,
  [zustandPratique.slug]: zustandPratique,
  [tanstackQueryPratique.slug]: tanstackQueryPratique,
  [middlewareNextjs.slug]: middlewareNextjs,
  [migrationsPrisma.slug]: migrationsPrisma,
  [outilsDebugNextjs.slug]: outilsDebugNextjs,
  [routeHandlers.slug]: routeHandlers,
  [autorisationRoles.slug]: autorisationRoles,
  [architectureIa.slug]: architectureIa,
  [organiserSkillsClaudeCode.slug]: organiserSkillsClaudeCode,
  [ecrireClaudeMd.slug]: ecrireClaudeMd,
  [patternsMcp.slug]: patternsMcp,
  [claudeCommeReviewer.slug]: claudeCommeReviewer,
  [settingsJsonClaude.slug]: settingsJsonClaude,
  [gererContexteConversations.slug]: gererContexteConversations,
  [choisirSonModele.slug]: choisirSonModele,
  [structurerSystemPrompt.slug]: structurerSystemPrompt,
  [concevoirAgentSimple.slug]: concevoirAgentSimple,
  [promptCaching.slug]: promptCaching,
  [toolUseFunctionCalling.slug]: toolUseFunctionCalling,
  [subagentsDelegation.slug]: subagentsDelegation,
  [fewShotHallucinations.slug]: fewShotHallucinations,
};
