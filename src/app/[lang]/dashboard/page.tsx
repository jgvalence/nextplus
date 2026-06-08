import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { hasLocale } from "@/i18n/locales";
import { getOptionalSession, isAuthConfigured } from "@/lib/optional-auth";
import { getModulesWithLessonCounts } from "@/services/modules";
import { getReviewChecklistItems } from "@/services/checklist";
import { getUserProgressStats } from "@/services/progress";
import { getUserFavoriteLessons } from "@/services/favorites";
import { getUserPersonalNotes } from "@/services/notes";
import { getRecentQuizAttempts } from "@/services/quiz-attempts";
import { getExternalCourseProgressSummary } from "@/services/external-course-progress";
import { getExternalCourses } from "@/content/external-courses";
import { getAllLessonContents } from "@/content/lessons";
import { getCourseModules } from "@/content/courses";

export async function generateMetadata(
  props: PageProps<"/[lang]/dashboard">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "Dashboard",
    description:
      lang === "fr"
        ? "Suivi de ta progression, favoris et notions à revoir."
        : "Track your progress, favorites, and concepts to review.",
    robots: { index: false, follow: false },
  };
}

export default async function DashboardPage(
  props: PageProps<"/[lang]/dashboard">,
) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();

  const session = await getOptionalSession();
  const modules = getModulesWithLessonCounts(lang);
  const authConfigured = isAuthConfigured();
  const lessonCount = modules.reduce(
    (total, module) => total + module.lessonCount,
    0,
  );
  const lessonContents = getAllLessonContents(lang);
  const courseModules = getCourseModules(lang);
  const externalCourses = getExternalCourses(lang);

  const [reviewItems, progressStats, favoriteLessons, personalNotes, recentQuizAttempts, externalProgress] =
    session?.user?.id
      ? await Promise.all([
          getReviewChecklistItems(session.user.id),
          getUserProgressStats(session.user.id),
          getUserFavoriteLessons(session.user.id),
          getUserPersonalNotes(session.user.id),
          getRecentQuizAttempts(session.user.id),
          getExternalCourseProgressSummary(session.user.id),
        ])
      : [[], { completedCount: 0 }, [], [], [], []];

  const localizedReviewItems = reviewItems
    .map((reviewItem) => {
      const lessonContent = lessonContents.find(
        (content) => content.slug === reviewItem.lessonSlug,
      );
      const checklistItem = lessonContent?.checklist.find(
        (item) => item.id === reviewItem.checklistItemId,
      );

      if (!lessonContent || !checklistItem) return null;

      return {
        lessonSlug: lessonContent.slug,
        checklistItemId: checklistItem.id,
        text: checklistItem.text,
      };
    })
    .filter(
      (
        item,
      ): item is {
        lessonSlug: string;
        checklistItemId: string;
        text: string;
      } => item !== null,
    );

  const progressPercent =
    lessonCount > 0
      ? Math.round((progressStats.completedCount / lessonCount) * 100)
      : 0;

  const copy =
    lang === "fr"
      ? {
          title: session?.user
            ? `Bonjour ${session.user.name ?? "toi"}`
            : "Ta progression bientôt ici",
          modules: "Modules disponibles",
          lessons: "Leçons disponibles",
          progress: "Progression",
          completed: "Leçons terminées",
          reviewTitle: "Notions à revoir",
          reviewEmpty: "Aucune notion marquée à revoir pour le moment.",
          favoritesTitle: "Leçons favorites",
          favoritesEmpty: "Aucun favori pour le moment.",
          notesTitle: "Mes notes récentes",
          notesEmpty: "Aucune note personnelle pour le moment.",
          quizTitle: "Historique des quiz",
          quizEmpty: "Aucune tentative de quiz pour le moment.",
          quizAttempt: "Tentative",
          academyTitle: "Anthropic Academy",
          academyInProgress: "En cours",
          academyCompleted: "Terminé",
          academyEmpty: "Aucun cours Anthropic commencé pour le moment.",
          localTitle: "Mode local sans compte",
          localDescription:
            "Le site reste consultable sans authentification. La connexion sera utile plus tard pour enregistrer la progression, les favoris et les quiz.",
          signIn: "Se connecter avec GitHub",
        }
      : {
          title: session?.user
            ? `Hello ${session.user.name ?? ""}`
            : "Your progress will live here soon",
          modules: "Available modules",
          lessons: "Available lessons",
          progress: "Progress",
          completed: "Completed lessons",
          reviewTitle: "Concepts to review",
          reviewEmpty: "No concepts marked for review yet.",
          favoritesTitle: "Favorite lessons",
          favoritesEmpty: "No favorites yet.",
          notesTitle: "My recent notes",
          notesEmpty: "No personal notes yet.",
          quizTitle: "Quiz history",
          quizEmpty: "No quiz attempts yet.",
          quizAttempt: "Attempt",
          academyTitle: "Anthropic Academy",
          academyInProgress: "In progress",
          academyCompleted: "Completed",
          academyEmpty: "No Anthropic courses started yet.",
          localTitle: "Local mode without an account",
          localDescription:
            "The site remains usable without authentication. Sign-in will matter later for saving progress, favorites, and quizzes.",
          signIn: "Sign in with GitHub",
        };

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="text-sm font-medium text-muted-foreground">Dashboard</p>
        <h1 className="text-3xl font-semibold tracking-tight">{copy.title}</h1>
      </header>

      <section className="grid gap-4 md:grid-cols-4">
        <article className="rounded-2xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">{copy.modules}</p>
          <p className="mt-2 text-3xl font-semibold">{modules.length}</p>
        </article>
        <article className="rounded-2xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">{copy.lessons}</p>
          <p className="mt-2 text-3xl font-semibold">{lessonCount}</p>
        </article>
        {session?.user ? (
          <>
            <article className="rounded-2xl border bg-card p-5">
              <p className="text-sm text-muted-foreground">{copy.completed}</p>
              <p className="mt-2 text-3xl font-semibold">
                {progressStats.completedCount}
              </p>
            </article>
            <article className="rounded-2xl border bg-card p-5">
              <p className="text-sm text-muted-foreground">{copy.progress}</p>
              <p className="mt-2 text-3xl font-semibold">{progressPercent}%</p>
            </article>
          </>
        ) : (
          <article className="rounded-2xl border bg-card p-5 md:col-span-2">
            <p className="text-sm text-muted-foreground">{copy.progress}</p>
            <p className="mt-2 text-3xl font-semibold">—</p>
          </article>
        )}
      </section>

      {!session?.user && authConfigured ? (
        <Link href={`/${lang}/login`} className={buttonVariants()}>
          {copy.signIn}
        </Link>
      ) : null}

      {session?.user ? (
        <>
          {favoriteLessons.length > 0 ? (
            <section className="rounded-2xl border bg-card p-6">
              <h2 className="text-xl font-semibold">{copy.favoritesTitle}</h2>
              <ul className="mt-4 space-y-2">
                {favoriteLessons.map((fav) => {
                  const courseModule = courseModules.find(
                    (m) => m.slug === fav.lesson.module.slug,
                  );
                  const lessonTitle =
                    courseModule?.lessons.find(
                      (l) => l.slug === fav.lesson.slug,
                    )?.title ?? fav.lesson.title;
                  const moduleTitle =
                    courseModule?.title ?? fav.lesson.module.title;

                  return (
                    <li key={fav.id}>
                      <Link
                        href={`/${lang}/modules/${fav.lesson.module.slug}/${fav.lesson.slug}`}
                        className="flex items-center justify-between rounded-xl border p-4 text-sm transition-colors hover:bg-muted"
                      >
                        <span className="font-medium">{lessonTitle}</span>
                        <span className="text-muted-foreground">
                          {moduleTitle}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}

          <section className="rounded-2xl border bg-card p-6">
            <h2 className="text-xl font-semibold">{copy.reviewTitle}</h2>
            {localizedReviewItems.length > 0 ? (
              <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
                {localizedReviewItems.map((item) => (
                  <li
                    key={`${item.lessonSlug}-${item.checklistItemId}`}
                    className="rounded-xl border p-4"
                  >
                    {item.text}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {copy.reviewEmpty}
              </p>
            )}
          </section>

          <section className="rounded-2xl border bg-card p-6">
            <h2 className="text-xl font-semibold">{copy.notesTitle}</h2>
            {personalNotes.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {personalNotes.slice(0, 5).map((note) => {
                  const courseModule = courseModules.find((m) =>
                    m.lessons.some((l) => l.slug === note.lessonSlug),
                  );
                  const lessonTitle =
                    courseModule?.lessons.find((l) => l.slug === note.lessonSlug)?.title ??
                    note.lessonSlug;
                  return (
                    <li key={note.lessonSlug} className="rounded-xl border p-4 space-y-1">
                      <p className="text-xs font-medium text-muted-foreground">
                        {lessonTitle}
                        {courseModule ? ` — ${courseModule.title}` : ""}
                      </p>
                      <p className="text-sm leading-relaxed line-clamp-3">{note.content}</p>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {copy.notesEmpty}
              </p>
            )}
          </section>

          {recentQuizAttempts.length > 0 ? (
            <section className="rounded-2xl border bg-card p-6">
              <h2 className="text-xl font-semibold">{copy.quizTitle}</h2>
              <ul className="mt-4 space-y-2">
                {recentQuizAttempts.map((attempt, i) => {
                  const attemptModule = courseModules.find((m) =>
                    m.lessons.some((l) => l.slug === attempt.lessonSlug),
                  );
                  const attemptLessonTitle =
                    attemptModule?.lessons.find((l) => l.slug === attempt.lessonSlug)?.title ??
                    attempt.lessonSlug;
                  return (
                    <li
                      key={i}
                      className="flex items-center justify-between rounded-xl border p-4 text-sm"
                    >
                      <span className="text-muted-foreground">
                        {attemptLessonTitle}
                      </span>
                      <span className="font-medium tabular-nums">
                        {attempt.score} / {attempt.total}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}

          <section className="rounded-2xl border bg-card p-6">
            <h2 className="text-xl font-semibold">{copy.academyTitle}</h2>
            {externalProgress.length > 0 ? (
              <ul className="mt-4 space-y-2">
                {externalProgress.map((entry) => {
                  const course = externalCourses.find((c) => c.slug === entry.courseSlug);
                  if (!course) return null;
                  return (
                    <li
                      key={entry.courseSlug}
                      className="flex items-center justify-between rounded-xl border p-4 text-sm"
                    >
                      <span className="font-medium">{course.title}</span>
                      <span
                        className={
                          entry.status === "COMPLETED"
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-amber-600 dark:text-amber-400"
                        }
                      >
                        {entry.status === "COMPLETED"
                          ? copy.academyCompleted
                          : copy.academyInProgress}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{copy.academyEmpty}</p>
            )}
          </section>
        </>
      ) : null}

      {!authConfigured ? (
        <section className="rounded-2xl border bg-muted/40 p-6">
          <h2 className="text-xl font-semibold">{copy.localTitle}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            {copy.localDescription}
          </p>
        </section>
      ) : null}
    </div>
  );
}
