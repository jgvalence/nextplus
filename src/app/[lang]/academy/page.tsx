import type { Metadata } from "next";
import { Info } from "lucide-react";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { getDictionary } from "@/i18n/dictionaries";
import { hasLocale } from "@/i18n/locales";
import { getExternalCourses } from "@/content/external-courses";
import { getExternalCourseProgressMap } from "@/services/external-course-progress";
import { AcademyCourseList } from "./academy-course-list";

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

  const [dictionary, session] = await Promise.all([getDictionary(lang), auth()]);
  const copy = dictionary.academy;
  const courses = getExternalCourses(lang);
  const phaseCount = new Set(courses.map((c) => c.phase)).size;

  const progressMap = session?.user?.id
    ? await getExternalCourseProgressMap(session.user.id)
    : {};

  return (
    <div className="space-y-10">
      <header className="space-y-3">
        <p className="text-sm font-medium text-muted-foreground">{copy.eyebrow}</p>
        <h1 className="text-3xl font-semibold tracking-tight">{copy.title}</h1>
        <p className="max-w-2xl text-base leading-7 text-muted-foreground">
          {copy.description}
        </p>
        <p className="text-sm text-muted-foreground">
          {courses.length} {copy.statsCoursesLabel} · {phaseCount} {copy.statsPhasesLabel}
        </p>
      </header>

      <div className="flex items-start gap-3 rounded-xl border bg-muted/40 p-4 text-sm text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0" />
        <p>{copy.externalNote}</p>
      </div>

      <AcademyCourseList
        courses={courses}
        progressMap={progressMap}
        isAuthenticated={!!session?.user?.id}
        copy={copy}
      />
    </div>
  );
}
