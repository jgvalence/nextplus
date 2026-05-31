import type { Locale } from "@/i18n/locales";
import type { LessonContent } from "@/content/lessons/types";
import { lessonContentBySlug as frenchLessons } from "@/content/lessons/fr";
import { lessonContentBySlug as englishLessons } from "@/content/lessons/en";

const lessonsByLocale: Record<Locale, Record<string, LessonContent>> = {
  fr: frenchLessons,
  en: englishLessons,
};

export function getLessonContent(locale: Locale, slug: string) {
  return lessonsByLocale[locale][slug];
}

export function getAllLessonContents(locale: Locale) {
  return Object.values(lessonsByLocale[locale]);
}
