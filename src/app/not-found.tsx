import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 p-8 text-center">
      <p className="text-6xl font-bold text-muted-foreground/20">404</p>
      <h1 className="text-2xl font-semibold">
        Page introuvable · Page not found
      </h1>
      <p className="max-w-sm text-muted-foreground">
        Cette page n&apos;existe pas ou a été déplacée.
      </p>
      <Link href="/fr" className={buttonVariants()}>
        Retour à l&apos;accueil
      </Link>
    </div>
  );
}
