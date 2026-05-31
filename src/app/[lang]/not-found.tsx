import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-6 py-20 text-center">
      <p className="text-6xl font-bold text-muted-foreground/20">404</p>
      <h1 className="text-2xl font-semibold">Page introuvable</h1>
      <p className="text-muted-foreground">
        Cette page n&apos;existe pas ou a été déplacée.
      </p>
      <Link href="/fr" className={buttonVariants({ variant: "outline" })}>
        Retour à l&apos;accueil
      </Link>
    </div>
  );
}
