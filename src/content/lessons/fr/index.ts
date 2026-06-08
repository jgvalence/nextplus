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
