import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { hasLocale, locales } from "@/i18n/locales";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function LocaleLayout(props: LayoutProps<"/[lang]">) {
  const { lang } = await props.params;

  if (!hasLocale(lang)) notFound();

  return <AppShell locale={lang}>{props.children}</AppShell>;
}
