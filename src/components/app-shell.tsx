import Link from "next/link";
import { getOptionalSession, isAuthConfigured } from "@/lib/optional-auth";
import { getModulesWithLessonCounts } from "@/services/modules";
import { buttonVariants } from "@/components/ui/button";
import { getDictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/locales";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { CollapsibleSidebar } from "@/components/collapsible-sidebar";

export async function AppShell({
  children,
  locale,
}: {
  children: React.ReactNode;
  locale: Locale;
}) {
  const session = await getOptionalSession();
  const dictionary = await getDictionary(locale);
  const modules = getModulesWithLessonCounts(locale);
  const authConfigured = isAuthConfigured();
  const primaryLinks = [
    { href: `/${locale}`, label: dictionary.shell.home, icon: "home" as const },
    {
      href: `/${locale}/modules`,
      label: dictionary.shell.modules,
      icon: "modules" as const,
    },
    {
      href: `/${locale}/dashboard`,
      label: dictionary.shell.dashboard,
      icon: "dashboard" as const,
    },
    {
      href: `/${locale}/academy`,
      label: dictionary.shell.academy,
      icon: "academy" as const,
    },
  ];
  const sidebarModules = modules.map((module) => ({
    href: `/${locale}/modules/${module.slug}`,
    title: module.title,
    lessonCount: module.lessonCount,
  }));

  return (
    <div className="min-h-screen bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:ring-2 focus:ring-ring"
      >
        Aller au contenu principal
      </a>
      <CollapsibleSidebar
        primaryLinks={primaryLinks}
        modules={sidebarModules}
        pathLabel={dictionary.shell.path}
      />

      <div className="transition-[padding] lg:pl-72 peer-data-[collapsed=true]:lg:pl-20">
        <header className="border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
          <div className="flex h-16 items-center justify-between gap-4 px-6">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                {dictionary.shell.learningByBuilding}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <ThemeToggle />
              <LanguageSwitcher locale={locale} />
            </div>

            {session?.user ? (
              <p className="text-sm text-muted-foreground">
                {session.user.name ?? session.user.email}
              </p>
            ) : authConfigured ? (
              <Link href={`/${locale}/login`} className={buttonVariants()}>
                {dictionary.shell.signIn}
              </Link>
            ) : (
              <p className="text-sm text-muted-foreground">
                {dictionary.shell.localMode}
              </p>
            )}
          </div>
        </header>

        <main id="main-content" className="px-6 py-8">{children}</main>
      </div>
    </div>
  );
}
