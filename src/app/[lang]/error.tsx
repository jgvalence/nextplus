"use client";

import { useEffect } from "react";
import { Button, buttonVariants } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center gap-6 py-20 text-center">
      <p className="text-6xl font-bold text-destructive/20">!</p>
      <h2 className="text-2xl font-semibold">Une erreur est survenue</h2>
      <p className="text-muted-foreground">
        Quelque chose s&apos;est mal passé. Vous pouvez réessayer ou revenir
        plus tard.
      </p>
      <div className="flex gap-3">
        <Button onClick={reset} variant="outline">
          Réessayer
        </Button>
        <a href="/fr" className={buttonVariants({ variant: "ghost" })}>
          Retour à l&apos;accueil
        </a>
      </div>
    </div>
  );
}
