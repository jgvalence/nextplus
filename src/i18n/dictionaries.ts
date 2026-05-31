import type { Locale } from "@/i18n/locales";

const dictionaries = {
  fr: () => import("./dictionaries/fr").then((module) => module.dictionary),
  en: () => import("./dictionaries/en").then((module) => module.dictionary),
};

export async function getDictionary(locale: Locale) {
  return dictionaries[locale]();
}
