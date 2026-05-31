import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { hasLocale } from "@/i18n/locales";
import { isAuthConfigured } from "@/lib/optional-auth";
import { notFound } from "next/navigation";

export async function generateMetadata(
  props: PageProps<"/[lang]/login">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: lang === "fr" ? "Connexion" : "Sign in",
    robots: { index: false, follow: false },
  };
}

export default async function LoginPage(props: PageProps<"/[lang]/login">) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();

  const authConfigured = isAuthConfigured();
  const copy =
    lang === "fr"
      ? {
          title: "Se connecter",
          description:
            "Connecte-toi avec GitHub pour suivre ta progression et retrouver tes favoris.",
          action: "Continuer avec GitHub",
          unavailable:
            "L'authentification n'est pas configurée en local. Tu peux quand même parcourir les cours sans compte.",
        }
      : {
          title: "Sign in",
          description:
            "Sign in with GitHub to track your progress and keep your favorites.",
          action: "Continue with GitHub",
          unavailable:
            "Authentication is not configured locally. You can still browse the lessons without an account.",
        };

  return (
    <main className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-6">
      <section className="w-full max-w-md rounded-2xl border bg-card p-8 shadow-sm">
        <div className="space-y-3">
          <p className="text-sm font-medium text-muted-foreground">
            Next.js Learning Lab
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">
            {copy.title}
          </h1>
          <p className="text-sm text-muted-foreground">{copy.description}</p>
        </div>

        {authConfigured ? (
          <form
            action={async () => {
              "use server";
              const { signIn } = await import("@/lib/auth");
              await signIn("github", { redirectTo: `/${lang}` });
            }}
            className="mt-6"
          >
            <Button type="submit" size="lg" className="w-full">
              {copy.action}
            </Button>
          </form>
        ) : (
          <p className="mt-6 text-sm leading-6 text-muted-foreground">
            {copy.unavailable}
          </p>
        )}
      </section>
    </main>
  );
}
