"use client";

import { useTransition } from "react";
import { updateLessonCompletion } from "@/actions/progress";
import { cn } from "@/lib/utils";

type LessonCompletionToggleProps = {
  lessonSlug: string;
  completed: boolean;
  labels: {
    markComplete: string;
    completed: string;
  };
};

export function LessonCompletionToggle({
  lessonSlug,
  completed,
  labels,
}: LessonCompletionToggleProps) {
  const [isPending, startTransition] = useTransition();

  function toggleCompletion() {
    startTransition(async () => {
      await updateLessonCompletion({
        lessonSlug,
        completed: !completed,
      });
    });
  }

  return (
    <button
      type="button"
      disabled={isPending}
      aria-pressed={completed}
      onClick={toggleCompletion}
      className={cn(
        "rounded-full border px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        completed
          ? "border-primary bg-primary text-primary-foreground"
          : "bg-background hover:bg-muted",
      )}
    >
      {completed ? labels.completed : labels.markComplete}
    </button>
  );
}
