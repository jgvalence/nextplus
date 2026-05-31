import type { Metadata } from "next";
import { ExternalLink, Info } from "lucide-react";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { getDictionary } from "@/i18n/dictionaries";
import { hasLocale } from "@/i18n/locales";
import {
  getExternalCoursesByPhase,
  type ExternalCourseCategory,
  type ExternalCourseLevel,
  type ExternalCoursePhase,
} from "@/content/external-courses";
import { cn } from "@/lib/utils";

const categoryStyles: Record<ExternalCourseCategory, string> = {
  Fondations: "bg-slate-100 text-slate-800 dark:bg-slate-800/60 dark:text-slate-300",
  API: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  MCP: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  "Claude Code": "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
  Agent: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
  Cowork: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  Cloud: "bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-300",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: "Anthropic Academy",
    description:
      lang === "fr"
        ? "Ressources officielles Anthropic pour maîtriser l'API Claude, MCP, Claude Code et les plateformes cloud."
        : "Official Anthropic resources to master the Claude API, MCP, Claude Code, and cloud platforms.",
  };
}

export default async function AcademyPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dictionary = await getDictionary(lang);
  const copy = dictionary.academy;
  const coursesByPhase = getExternalCoursesByPhase(lang);
  const phases: ExternalCoursePhase[] = [1, 2, 3];

  const levelLabel = (level: ExternalCourseLevel) => {
    if (level === "beginner") return copy.beginner;
    if (level === "advanced") return copy.advanced;
    return copy.intermediate;
  };

  const levelVariant = (level: ExternalCourseLevel) => {
    if (level === "advanced") return "default" as const;
    if (level === "intermediate") return "secondary" as const;
    return "outline" as const;
  };

  return (
    <div className="space-y-10">
      <header className="space-y-3">
        <p className="text-sm font-medium text-muted-foreground">{copy.eyebrow}</p>
        <h1 className="text-3xl font-semibold tracking-tight">{copy.title}</h1>
        <p className="max-w-2xl text-base leading-7 text-muted-foreground">
          {copy.description}
        </p>
      </header>

      <div className="flex items-start gap-3 rounded-xl border bg-muted/40 p-4 text-sm text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0" />
        <p>{copy.externalNote}</p>
      </div>

      <div className="space-y-12">
        {phases.map((phase) => {
          const courses = coursesByPhase.get(phase) ?? [];
          if (courses.length === 0) return null;
          const phaseInfo = copy.phases[phase];

          return (
            <section key={phase} className="space-y-4">
              <div className="flex items-baseline gap-3">
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {phaseInfo.label}
                </span>
                <h2 className="text-xl font-semibold tracking-tight">
                  {phaseInfo.title}
                </h2>
              </div>

              <div className="grid gap-4">
                {courses.map((course) => (
                  <article key={course.slug} className="rounded-2xl border bg-card p-6">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium",
                            categoryStyles[course.category],
                          )}
                        >
                          {course.category}
                        </span>
                        <Badge variant={levelVariant(course.level)}>
                          {levelLabel(course.level)}
                        </Badge>
                        <Badge variant="outline">{copy.free}</Badge>
                        <Badge variant="outline">{copy.certificate}</Badge>
                      </div>

                      <div className="space-y-1">
                        <p className="text-xs font-medium text-muted-foreground">
                          {copy.eyebrow} · {copy.course} {course.position}
                        </p>
                        <h3 className="text-lg font-semibold">{course.title}</h3>
                        <p className="text-sm leading-6 text-muted-foreground">
                          {course.description}
                        </p>
                      </div>
                    </div>

                    <a
                      href={course.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        buttonVariants({ variant: "outline", size: "sm" }),
                        "mt-4 gap-2",
                      )}
                    >
                      {copy.open}
                      <ExternalLink className="size-3.5" />
                    </a>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
