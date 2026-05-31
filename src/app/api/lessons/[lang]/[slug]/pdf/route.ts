import { NextResponse } from "next/server";
import { hasLocale } from "@/i18n/locales";
import { getLessonWithModule } from "@/services/modules";
import { getLessonContent } from "@/content/lessons";
import { generateLessonPdf } from "@/lib/pdf/lesson-pdf";

export async function GET(
  _req: Request,
  props: { params: Promise<{ lang: string; slug: string }> },
) {
  const { lang, slug } = await props.params;

  if (!hasLocale(lang)) {
    return new NextResponse("Not found", { status: 404 });
  }

  const lesson = getLessonWithModule(lang, slug);
  const content = getLessonContent(lang, slug);

  if (!lesson || !content) {
    return new NextResponse("Not found", { status: 404 });
  }

  const locale = lang as "fr" | "en";
  const pdfBytes = await generateLessonPdf(lesson, content, locale);

  const filename = `${slug}.pdf`;

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Length": pdfBytes.byteLength.toString(),
    },
  });
}
