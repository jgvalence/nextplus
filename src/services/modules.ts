import { getCourseModules } from "@/content/courses";
import type { Locale } from "@/i18n/locales";

export function getModulesWithLessonCounts(locale: Locale) {
  return getCourseModules(locale)
    .sort((a, b) => a.position - b.position)
    .map((learningModule) => ({
      ...learningModule,
      lessonCount: learningModule.lessons.length,
    }));
}

export function getModuleWithLessons(locale: Locale, slug: string) {
  return getCourseModules(locale).find(
    (learningModule) => learningModule.slug === slug,
  );
}

export function getLessonWithModule(locale: Locale, slug: string) {
  for (const learningModule of getCourseModules(locale)) {
    const lesson = learningModule.lessons.find(
      (candidate) => candidate.slug === slug,
    );

    if (lesson) {
      return {
        ...lesson,
        module: learningModule,
      };
    }
  }

  return undefined;
}
