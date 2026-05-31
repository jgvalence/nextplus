"use client";

import { Download } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  lang: string;
  lessonSlug: string;
  label: string;
};

export function DownloadPdfButton({ lang, lessonSlug, label }: Props) {
  return (
    <a
      href={`/api/lessons/${lang}/${lessonSlug}/pdf`}
      download
      className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
    >
      <Download className="size-4" />
      {label}
    </a>
  );
}
