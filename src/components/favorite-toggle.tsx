"use client";

import { useTransition } from "react";
import { Heart } from "lucide-react";
import { toggleFavorite } from "@/actions/favorites";
import { cn } from "@/lib/utils";

type FavoriteToggleProps = {
  lessonSlug: string;
  isFavorite: boolean;
  labels: { add: string; remove: string };
};

export function FavoriteToggle({
  lessonSlug,
  isFavorite,
  labels,
}: FavoriteToggleProps) {
  const [isPending, startTransition] = useTransition();

  function toggle() {
    startTransition(async () => {
      await toggleFavorite({ lessonSlug });
    });
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={toggle}
      aria-label={isFavorite ? labels.remove : labels.add}
      aria-pressed={isFavorite}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        isFavorite
          ? "border-primary bg-primary text-primary-foreground"
          : "bg-background hover:bg-muted",
      )}
    >
      <Heart aria-hidden="true" className={cn("size-4", isFavorite && "fill-current")} />
      {isFavorite ? labels.remove : labels.add}
    </button>
  );
}
