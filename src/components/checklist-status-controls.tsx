"use client";

import { useTransition } from "react";
import { updateChecklistItemStatus } from "@/actions/checklist";
import { cn } from "@/lib/utils";

type ChecklistStatusControlsProps = {
  lessonSlug: string;
  checklistItemId: string;
  currentStatus?: "UNDERSTOOD" | "REVIEW";
  labels: {
    understood: string;
    review: string;
  };
};

export function ChecklistStatusControls({
  lessonSlug,
  checklistItemId,
  currentStatus,
  labels,
}: ChecklistStatusControlsProps) {
  const [isPending, startTransition] = useTransition();

  function setStatus(status: "UNDERSTOOD" | "REVIEW") {
    startTransition(async () => {
      await updateChecklistItemStatus({
        lessonSlug,
        checklistItemId,
        status,
      });
    });
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        disabled={isPending}
        aria-pressed={currentStatus === "UNDERSTOOD"}
        onClick={() => setStatus("UNDERSTOOD")}
        className={cn(
          "rounded-full border px-3 py-1 text-xs transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          currentStatus === "UNDERSTOOD"
            ? "border-primary bg-primary text-primary-foreground"
            : "bg-background hover:bg-muted",
        )}
      >
        {labels.understood}
      </button>
      <button
        type="button"
        disabled={isPending}
        aria-pressed={currentStatus === "REVIEW"}
        onClick={() => setStatus("REVIEW")}
        className={cn(
          "rounded-full border px-3 py-1 text-xs transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          currentStatus === "REVIEW"
            ? "border-primary bg-primary text-primary-foreground"
            : "bg-background hover:bg-muted",
        )}
      >
        {labels.review}
      </button>
    </div>
  );
}
