"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/i18n/locales";

export function LanguageSwitcher({ locale }: { locale: Locale }) {
  const nextLocale = locale === "fr" ? "en" : "fr";
  const pathname = usePathname();
  const nextPathname = pathname.replace(/^\/(fr|en)(?=\/|$)/, `/${nextLocale}`);

  const ariaLabel =
    nextLocale === "en" ? "Switch to English" : "Passer en français";

  return (
    <Link
      href={nextPathname}
      aria-label={ariaLabel}
      className="text-sm font-medium text-muted-foreground underline-offset-4 hover:underline"
    >
      {nextLocale.toUpperCase()}
    </Link>
  );
}
