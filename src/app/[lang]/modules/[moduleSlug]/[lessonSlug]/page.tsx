import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOptionalSession, isAuthConfigured } from "@/lib/optional-auth";
import { getLessonContent } from "@/content/lessons";
import { hasLocale } from "@/i18n/locales";
import { getLessonWithModule } from "@/services/modules";
import { getChecklistStatusesForLesson } from "@/services/checklist";
import { ChecklistStatusControls } from "@/components/checklist-status-controls";
import { getLessonCompletionStatus } from "@/services/progress";
import { LessonCompletionToggle } from "@/components/lesson-completion-toggle";
import { FavoriteToggle } from "@/components/favorite-toggle";
import { isFavoriteLesson } from "@/services/favorites";
import { LessonQuiz } from "@/components/lesson-quiz";
import { PersonalNoteEditor } from "@/components/personal-note-editor";
import { RichText } from "@/components/rich-text";
import { CodeBlock } from "@/components/code-block";
import { RevealAnswer } from "@/components/reveal-answer";
import { DownloadPdfButton } from "@/components/download-pdf-button";
import { getPersonalNoteForLesson } from "@/services/notes";
import { getQuizAttemptsForLesson } from "@/services/quiz-attempts";

export async function generateMetadata(
  props: PageProps<"/[lang]/modules/[moduleSlug]/[lessonSlug]">,
): Promise<Metadata> {
  const { lang, moduleSlug, lessonSlug } = await props.params;
  if (!hasLocale(lang)) return {};
  const lesson = getLessonWithModule(lang, lessonSlug);
  if (!lesson || lesson.module.slug !== moduleSlug) return {};
  return {
    title: lesson.title,
    description: lesson.summary,
  };
}

export default async function LessonPage(
  props: PageProps<"/[lang]/modules/[moduleSlug]/[lessonSlug]">,
) {
  const { lang, moduleSlug, lessonSlug } = await props.params;
  if (!hasLocale(lang)) notFound();

  const [lesson, session] = await Promise.all([
    Promise.resolve(getLessonWithModule(lang, lessonSlug)),
    getOptionalSession(),
  ]);
  const content = getLessonContent(lang, lessonSlug);
  if (!lesson || !content || lesson.module.slug !== moduleSlug) notFound();
  const currentLessonIndex = lesson.module.lessons.findIndex(
    (candidate) => candidate.slug === lesson.slug,
  );
  const previousLesson = lesson.module.lessons[currentLessonIndex - 1];
  const nextLesson = lesson.module.lessons[currentLessonIndex + 1];
  const authConfigured = isAuthConfigured();
  const [checklistStatuses, isLessonCompleted, isFavorite, personalNote, quizAttempts] =
    await Promise.all([
      session?.user?.id
        ? getChecklistStatusesForLesson(session.user.id, lesson.slug)
        : Promise.resolve({} as Record<string, "UNDERSTOOD" | "REVIEW">),
      session?.user?.id
        ? getLessonCompletionStatus(session.user.id, lesson.slug)
        : Promise.resolve(false),
      session?.user?.id
        ? isFavoriteLesson(session.user.id, lesson.slug)
        : Promise.resolve(false),
      session?.user?.id
        ? getPersonalNoteForLesson(session.user.id, lesson.slug)
        : Promise.resolve(null),
      session?.user?.id && content.quiz && content.quiz.length > 0
        ? getQuizAttemptsForLesson(session.user.id, lesson.slug)
        : Promise.resolve([]),
    ]);

  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <header className="space-y-3">
        <Link
          href={`/${lang}/modules/${lesson.module.slug}`}
          className="text-sm font-medium text-muted-foreground underline-offset-4 hover:underline"
        >
          {lesson.module.title}
        </Link>
        <p className="text-sm text-muted-foreground">
          {lang === "fr" ? "Leçon" : "Lesson"} {currentLessonIndex + 1}{" "}
          {lang === "fr" ? "sur" : "of"} {lesson.module.lessons.length}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">{lesson.title}</h1>
        <p className="leading-7 text-muted-foreground">{lesson.summary}</p>
        <div className="flex flex-wrap gap-3">
          {session?.user?.id ? (
            <>
              <LessonCompletionToggle
                lessonSlug={lesson.slug}
                completed={isLessonCompleted}
                labels={{
                  markComplete:
                    lang === "fr" ? "Marquer comme terminée" : "Mark as completed",
                  completed:
                    lang === "fr" ? "Leçon terminée" : "Lesson completed",
                }}
              />
              <FavoriteToggle
                lessonSlug={lesson.slug}
                isFavorite={isFavorite}
                labels={{
                  add: lang === "fr" ? "Ajouter aux favoris" : "Add to favorites",
                  remove:
                    lang === "fr" ? "Retirer des favoris" : "Remove from favorites",
                }}
              />
            </>
          ) : null}
          <DownloadPdfButton
            lang={lang}
            lessonSlug={lesson.slug}
            label={lang === "fr" ? "Télécharger PDF" : "Download PDF"}
          />
        </div>
      </header>

      <nav className="border-y py-4">
        <Link
          href={`/${lang}/modules/${lesson.module.slug}`}
          className="text-sm font-medium underline-offset-4 hover:underline"
        >
          {lang === "fr" ? "Retour aux leçons" : "Back to lessons"}
        </Link>
      </nav>

      <section className="rounded-2xl border bg-muted/40 p-5">
        <p className="text-sm font-medium text-muted-foreground">
          {lang === "fr" ? "Résumé" : "Summary"}
        </p>
        <p className="mt-2 leading-7">{content.mentalModel}</p>
      </section>

      {content.sections.map((section) => (
        <section key={section.title} className="space-y-3">
          <h2 className="text-xl font-semibold">{section.title}</h2>
          {section.body.map((paragraph) => (
            <p key={paragraph} className="leading-7 text-muted-foreground">
              <RichText text={paragraph} />
            </p>
          ))}
          {section.codeExample ? (
            <CodeBlock
              language={section.codeExample.language}
              code={section.codeExample.code}
            />
          ) : null}
        </section>
      ))}

      {content.commonMistakes && content.bestPractices ? (
      <section className="grid gap-4 md:grid-cols-2">
        <article className="rounded-2xl border bg-card p-5">
          <h2 className="text-xl font-semibold">
            {lang === "fr" ? "Erreurs fréquentes" : "Common mistakes"}
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            {content.commonMistakes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
        <article className="rounded-2xl border bg-card p-5">
          <h2 className="text-xl font-semibold">
            {lang === "fr" ? "Bonnes pratiques" : "Best practices"}
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            {content.bestPractices.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      </section>
      ) : null}

      {content.whenToUse && content.whenToAvoid ? (
      <section className="grid gap-4 md:grid-cols-2">
        <article className="rounded-2xl border bg-card p-5">
          <h2 className="text-xl font-semibold">
            {lang === "fr" ? "Quand l'utiliser" : "When to use it"}
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            {content.whenToUse.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
        <article className="rounded-2xl border bg-card p-5">
          <h2 className="text-xl font-semibold">
            {lang === "fr" ? "Quand l'éviter" : "When to avoid it"}
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            {content.whenToAvoid.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      </section>
      ) : null}

      {content.exercise ? (
      <section className="rounded-2xl border bg-muted/40 p-5">
        <h2 className="text-xl font-semibold">
          {lang === "fr" ? "Mini-exercice" : "Mini exercise"}
        </h2>
        <p className="mt-3 leading-7 text-muted-foreground">
          {content.exercise.prompt}
        </p>
        <div className="mt-5">
          <RevealAnswer
            buttonLabel={
              lang === "fr" ? "Voir la correction" : "Show correction"
            }
            title={
              lang === "fr" ? "Correction expliquée" : "Explained correction"
            }
            items={content.exercise.correction}
          />
        </div>
      </section>
      ) : null}

      {content.quiz && content.quiz.length > 0 ? (
        <LessonQuiz
          questions={content.quiz}
          lessonSlug={session?.user?.id ? lesson.slug : undefined}
          pastAttempts={quizAttempts}
          labels={{
            title: lang === "fr" ? "Quiz" : "Quiz",
            submit: lang === "fr" ? "Soumettre" : "Submit",
            score: lang === "fr" ? "Score" : "Score",
            correct: lang === "fr" ? "Correct" : "Correct",
            incorrect: lang === "fr" ? "Incorrect" : "Incorrect",
            retry: lang === "fr" ? "Recommencer" : "Try again",
            unanswered:
              lang === "fr"
                ? "Réponds à toutes les questions pour soumettre."
                : "Answer all questions to submit.",
            history: lang === "fr" ? "Historique" : "History",
            attempt: lang === "fr" ? "Tentative" : "Attempt",
          }}
        />
      ) : null}

      <section className="rounded-2xl border bg-card p-5">
        <h2 className="text-xl font-semibold">
          {lang === "fr" ? "Checklist de compréhension" : "Understanding checklist"}
        </h2>
        <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
          {content.checklist.map((item) => (
            <li key={item.id} className="space-y-3 rounded-xl border p-4">
              <div className="flex gap-3">
                <span aria-hidden="true">□</span>
                <span>
                  <RichText text={item.text} />
                </span>
              </div>
              {session?.user?.id ? (
                <ChecklistStatusControls
                  lessonSlug={lesson.slug}
                  checklistItemId={item.id}
                  currentStatus={checklistStatuses[item.id]}
                  labels={{
                    understood: lang === "fr" ? "Compris" : "Understood",
                    review: lang === "fr" ? "À revoir" : "Review",
                  }}
                />
              ) : authConfigured ? (
                <p className="text-xs text-muted-foreground">
                  {lang === "fr"
                    ? "Connecte-toi pour sauvegarder ton évaluation."
                    : "Sign in to save your assessment."}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  {lang === "fr"
                    ? "Mode local : la sauvegarde sera disponible avec un compte."
                    : "Local mode: saving will be available with an account."}
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>

      {session?.user?.id ? (
        <PersonalNoteEditor
          lessonSlug={lesson.slug}
          initialContent={personalNote?.content ?? ""}
          labels={{
            title: lang === "fr" ? "Mes notes" : "My notes",
            placeholder:
              lang === "fr"
                ? "Ajoute tes notes personnelles sur cette leçon…"
                : "Add your personal notes on this lesson…",
            save: lang === "fr" ? "Enregistrer" : "Save",
            saving: lang === "fr" ? "Enregistrement…" : "Saving…",
            saved: lang === "fr" ? "Enregistré" : "Saved",
            clear: lang === "fr" ? "Effacer" : "Clear",
          }}
        />
      ) : null}

      {content.resources ? (
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">
          {lang === "fr" ? "Liens utiles" : "Useful resources"}
        </h2>
        <ul className="space-y-2 text-sm text-muted-foreground">
          {content.resources.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      ) : null}

      {previousLesson || nextLesson ? (
        <nav className="flex flex-col gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
          {previousLesson ? (
            <Link
              href={`/${lang}/modules/${lesson.module.slug}/${previousLesson.slug}`}
              className="inline-flex items-center text-sm font-medium underline-offset-4 hover:underline"
            >
              ← {lang === "fr" ? "Leçon précédente" : "Previous lesson"}
            </Link>
          ) : (
            <span />
          )}

          {nextLesson ? (
            <Link
              href={`/${lang}/modules/${lesson.module.slug}/${nextLesson.slug}`}
              className="inline-flex items-center text-sm font-medium underline-offset-4 hover:underline"
            >
              {lang === "fr" ? "Leçon suivante" : "Next lesson"} →
            </Link>
          ) : null}
        </nav>
      ) : null}
    </article>
  );
}
