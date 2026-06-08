import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getModulesWithLessonCounts } from "@/services/modules";
import { getExternalCourses } from "@/content/external-courses";
import { buttonVariants } from "@/components/ui/button";
import { hasLocale } from "@/i18n/locales";

export async function generateMetadata(props: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: {
      absolute: "Next.js Learning Lab",
    },
    description:
      lang === "fr"
        ? "Apprendre Next.js avec des cours clairs et de la pratique."
        : "Learn Next.js with clear lessons and hands-on practice.",
  };
}

export default async function HomePage(props: PageProps<"/[lang]">) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();

  const modules = getModulesWithLessonCounts(lang);
  const lessonCount = modules.reduce(
    (total, module) => total + module.lessonCount,
    0,
  );
  const academyCourses = getExternalCourses(lang);
  const copy =
    lang === "fr"
      ? {
          eyebrow: "Cours interactifs",
          title: "Apprendre Next.js avec des cours clairs et de la pratique.",
          description:
            "Des modules structurés pour comprendre les concepts importants, voir des exemples concrets, pratiquer et suivre sa progression.",
          modules: "Voir les modules",
          dashboard: "Ouvrir le dashboard",
          progress: "Programme disponible",
          lessons: "leçons de départ",
          academyLabel: "Anthropic Academy",
          academyDescription: `${academyCourses.length} cours officiels · 3 phases · Gratuits avec certificat`,
          academyCta: "Voir l'Academy",
        }
      : {
          eyebrow: "Interactive courses",
          title: "Learn Next.js with clear lessons and hands-on practice.",
          description:
            "Structured modules to understand key concepts, explore practical examples, practice, and track your progress.",
          modules: "See modules",
          dashboard: "Open dashboard",
          progress: "Available program",
          lessons: "starter lessons",
          academyLabel: "Anthropic Academy",
          academyDescription: `${academyCourses.length} official courses · 3 phases · Free with certificate`,
          academyCta: "Go to Academy",
        };

  return (
    <div className="space-y-10">
      <section className="rounded-3xl border bg-card p-8 shadow-sm">
        <div className="max-w-3xl space-y-5">
          <p className="text-sm font-medium text-muted-foreground">
            {copy.eyebrow}
          </p>
          <h1 className="text-4xl font-semibold tracking-tight">
            {copy.title}
          </h1>
          <p className="text-base leading-7 text-muted-foreground">
            {copy.description}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href={`/${lang}/modules`} className={buttonVariants({ size: "lg" })}>
              {copy.modules}
            </Link>
            <Link
              href={`/${lang}/dashboard`}
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              {copy.dashboard}
            </Link>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border bg-muted/40 p-6">
        <p className="text-sm font-medium text-muted-foreground">
          {copy.progress}
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">
          {modules.length} modules · {lessonCount} {copy.lessons}
        </h2>
      </section>

      <section className="rounded-2xl border bg-card p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">
              {copy.academyLabel}
            </p>
            <p className="text-sm text-muted-foreground">{copy.academyDescription}</p>
          </div>
          <Link
            href={`/${lang}/academy`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            {copy.academyCta}
          </Link>
        </div>
      </section>
    </div>
  );
}
