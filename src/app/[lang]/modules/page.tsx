import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/locales";
import { getModulesWithLessonCounts } from "@/services/modules";

export async function generateMetadata(props: PageProps<"/[lang]/modules">): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: lang === "fr" ? "Modules" : "Modules",
    description:
      lang === "fr"
        ? "Tous les modules du programme : App Router, Server Components, Server Actions…"
        : "All program modules: App Router, Server Components, Server Actions…",
  };
}

export default async function ModulesPage(props: PageProps<"/[lang]/modules">) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();

  const modules = getModulesWithLessonCounts(lang);
  const copy =
    lang === "fr"
      ? { eyebrow: "Programme", title: "Modules", open: "Ouvrir le module", lessons: "leçons" }
      : { eyebrow: "Curriculum", title: "Modules", open: "Open module", lessons: "lessons" };

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="text-sm font-medium text-muted-foreground">{copy.eyebrow}</p>
        <h1 className="text-3xl font-semibold tracking-tight">{copy.title}</h1>
      </header>

      <section className="grid gap-4">
        {modules.map((module) => (
          <article key={module.slug} className="rounded-2xl border bg-card p-6">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">
                Module {module.position}
              </p>
              <h2 className="text-xl font-semibold">{module.title}</h2>
              <p className="text-sm leading-6 text-muted-foreground">
                {module.description}
              </p>
              <p className="text-sm text-muted-foreground">
                {module.lessonCount} {copy.lessons}
              </p>
            </div>
            <Link
              href={`/${lang}/modules/${module.slug}`}
              className="mt-4 inline-block text-sm font-medium underline-offset-4 hover:underline"
            >
              {copy.open}
            </Link>
          </article>
        ))}
      </section>
    </div>
  );
}
