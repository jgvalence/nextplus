import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/locales";
import { getModuleWithLessons } from "@/services/modules";

export async function generateMetadata(
  props: PageProps<"/[lang]/modules/[moduleSlug]">,
): Promise<Metadata> {
  const { lang, moduleSlug } = await props.params;
  if (!hasLocale(lang)) return {};
  const learningModule = getModuleWithLessons(lang, moduleSlug);
  if (!learningModule) return {};
  return {
    title: learningModule.title,
    description: learningModule.description,
  };
}

export default async function ModulePage(
  props: PageProps<"/[lang]/modules/[moduleSlug]">,
) {
  const { lang, moduleSlug } = await props.params;
  if (!hasLocale(lang)) notFound();

  const learningModule = getModuleWithLessons(lang, moduleSlug);
  if (!learningModule) notFound();

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="text-sm font-medium text-muted-foreground">
          Module {learningModule.position}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">
          {learningModule.title}
        </h1>
        <p className="leading-7 text-muted-foreground">
          {learningModule.description}
        </p>
      </header>

      <section className="space-y-3">
        {learningModule.lessons.map((lesson) => (
          <Link
            key={lesson.slug}
            href={`/${lang}/modules/${learningModule.slug}/${lesson.slug}`}
            className="block rounded-2xl border bg-card p-5 transition-colors hover:bg-muted/40"
          >
            <p className="text-sm font-medium text-muted-foreground">
              {lang === "fr" ? "Leçon" : "Lesson"} {lesson.position}
            </p>
            <h2 className="mt-2 text-xl font-semibold">{lesson.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {lesson.summary}
            </p>
          </Link>
        ))}
      </section>
    </div>
  );
}
