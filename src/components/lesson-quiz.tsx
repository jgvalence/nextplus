"use client";

import { useState, useTransition, useId } from "react";
import { cn } from "@/lib/utils";
import { saveQuizAttempt } from "@/actions/quiz-attempts";
import type { QuizQuestion } from "@/content/lessons/types";

type PastAttempt = { score: number; total: number; createdAt: Date };

type LessonQuizProps = {
  questions: QuizQuestion[];
  lessonSlug?: string;
  pastAttempts?: PastAttempt[];
  labels: {
    title: string;
    submit: string;
    score: string;
    correct: string;
    incorrect: string;
    retry: string;
    unanswered: string;
    history: string;
    attempt: string;
  };
};

export function LessonQuiz({ questions, lessonSlug, pastAttempts, labels }: LessonQuizProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();
  const quizId = useId();

  const allAnswered = questions.every((q) => answers[q.id] !== undefined);

  function select(questionId: string, optionIndex: number) {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  }

  function retry() {
    setAnswers({});
    setSubmitted(false);
  }

  const correctCount = submitted
    ? questions.filter((q) => answers[q.id] === q.correctOptionIndex).length
    : null;

  function submit() {
    const score = questions.filter((q) => answers[q.id] === q.correctOptionIndex).length;
    setSubmitted(true);
    if (lessonSlug) {
      startTransition(async () => {
        await saveQuizAttempt({ lessonSlug, score, total: questions.length });
      });
    }
  }

  return (
    <div className="space-y-4">
      {/* Live region pour annoncer le score aux lecteurs d'écran */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {submitted && correctCount !== null
          ? `${labels.score} : ${correctCount} / ${questions.length}`
          : null}
      </div>

      <section className="space-y-6 rounded-2xl border bg-muted/40 p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">{labels.title}</h2>
          {submitted && correctCount !== null ? (
            <p className="text-sm font-medium" aria-hidden="true">
              {labels.score} : {correctCount} / {questions.length}
            </p>
          ) : null}
        </div>

        <ol className="space-y-6">
          {questions.map((question, qIndex) => {
            const selectedIndex = answers[question.id];
            const isCorrect =
              submitted && selectedIndex === question.correctOptionIndex;
            const headingId = `${quizId}-q${qIndex}`;
            const feedbackId = `${quizId}-q${qIndex}-feedback`;

            return (
              <li key={question.id} className="space-y-3">
                <p id={headingId} className="font-medium">
                  {qIndex + 1}. {question.question}
                </p>
                <ul
                  role="group"
                  aria-labelledby={headingId}
                  className="space-y-2"
                >
                  {question.options.map((option, oIndex) => {
                    const isSelected = selectedIndex === oIndex;
                    const isRight =
                      submitted && oIndex === question.correctOptionIndex;
                    const isWrong = submitted && isSelected && !isRight;

                    return (
                      <li key={oIndex}>
                        <button
                          type="button"
                          disabled={submitted}
                          aria-pressed={isSelected}
                          aria-describedby={submitted ? feedbackId : undefined}
                          onClick={() => select(question.id, oIndex)}
                          className={cn(
                            "w-full rounded-xl border p-3 text-left text-sm transition-colors disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            !submitted &&
                              isSelected &&
                              "border-primary bg-primary/10",
                            !submitted && !isSelected && "hover:bg-muted",
                            isRight &&
                              "border-green-600 bg-green-50 dark:bg-green-950/30",
                            isWrong && "border-destructive bg-destructive/10",
                          )}
                        >
                          {option}
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {submitted ? (
                  <p
                    id={feedbackId}
                    className={cn(
                      "text-sm",
                      isCorrect
                        ? "text-green-700 dark:text-green-400"
                        : "text-destructive",
                    )}
                  >
                    <span aria-hidden="true">{isCorrect ? "✓" : "✗"}</span>{" "}
                    {isCorrect ? labels.correct : labels.incorrect} —{" "}
                    {question.explanation}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ol>

        {!submitted ? (
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={!allAnswered || isPending}
              onClick={submit}
              className="rounded-full border border-primary bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {labels.submit}
            </button>
            {!allAnswered ? (
              <p className="text-xs text-muted-foreground">{labels.unanswered}</p>
            ) : null}
          </div>
        ) : (
          <button
            type="button"
            onClick={retry}
            className="rounded-full border px-4 py-2 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {labels.retry}
          </button>
        )}
      </section>

      {pastAttempts && pastAttempts.length > 0 ? (
        <section className="rounded-2xl border bg-card p-5 space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground">{labels.history}</h3>
          <ol className="space-y-2">
            {pastAttempts.map((attempt, i) => (
              <li key={i} className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {labels.attempt} {pastAttempts.length - i}
                </span>
                <span className={cn(
                  "font-medium",
                  attempt.score === attempt.total
                    ? "text-green-700 dark:text-green-400"
                    : attempt.score >= attempt.total / 2
                    ? "text-foreground"
                    : "text-destructive",
                )}>
                  {attempt.score} / {attempt.total}
                </span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </div>
  );
}
