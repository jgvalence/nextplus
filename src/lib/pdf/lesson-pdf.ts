import { PDFDocument, PDFFont, PDFPage, StandardFonts, rgb } from "pdf-lib";
import type { LessonContent } from "@/content/lessons/types";

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 50;
const CONTENT_W = PAGE_W - 2 * MARGIN;
const BOTTOM_MARGIN = MARGIN + 30;

const SIZE_TITLE = 22;
const SIZE_MODULE = 10;
const SIZE_SUMMARY = 11;
const SIZE_H2 = 13;
const SIZE_H3 = 11;
const SIZE_BODY = 10;
const SIZE_CODE = 9;
const SIZE_FOOTER = 8;

const COLOR_BLACK = rgb(0, 0, 0);
const COLOR_BODY = rgb(0.15, 0.15, 0.15);
const COLOR_MUTED = rgb(0.45, 0.45, 0.45);
const COLOR_RULE = rgb(0.8, 0.8, 0.8);

type Fonts = {
  regular: PDFFont;
  bold: PDFFont;
  mono: PDFFont;
  monoBold: PDFFont;
};

type State = {
  doc: PDFDocument;
  fonts: Fonts;
  page: PDFPage;
  y: number;
};

// WinAnsiEncoding covers U+0000-U+00FF plus these Windows-1252 extension codepoints.
// Characters outside this set cause pdf-lib to throw; we strip them before rendering.
const WIN_ANSI_EXTRAS = new Set([
  0x0152, 0x0153, 0x0160, 0x0161, 0x0178, 0x017d, 0x017e, 0x0192,
  0x02c6, 0x02dc, 0x2013, 0x2014, 0x2018, 0x2019, 0x201a, 0x201c,
  0x201d, 0x201e, 0x2020, 0x2021, 0x2022, 0x2026, 0x2030, 0x2039,
  0x203a, 0x20ac, 0x2122,
]);

function sanitize(text: string): string {
  return (
    text
      .replace(/`([^`]+)`/g, "$1")
      .replace(/→|➜|➡/g, "->")
      .replace(/←|⬅/g, "<-")
      .replace(/↑/g, "^")
      .replace(/↓/g, "v")
      .replace(/…/g, "...")
      .replace(/□|☐/g, "[ ]")
      .replace(/✓|✔|☑/g, "[v]")
      .replace(/✗|✘|☒/g, "[x]")
      .replace(/✅/g, "[OK]")
      .replace(/❌/g, "[X]")
      .replace(/⚠|️/g, "[!]")
      .replace(/ℹ/g, "[i]")
      .replace(/\u{1F50D}|\u{1F50E}/gu, "[?]")
      .replace(/\u{1F4CC}|\u{1F4CD}/gu, "-")
      .replace(/\u{1F680}/gu, ">>")
      .replace(/\u{1F4A1}/gu, "[*]")
      .replace(/ /g, " ")
      // Remove any remaining codepoints not covered by WinAnsiEncoding
      .split("")
      .filter((ch) => {
        const cp = ch.codePointAt(0) ?? 0;
        return cp <= 0xff || WIN_ANSI_EXTRAS.has(cp);
      })
      .join("")
  );
}

function wrapText(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number,
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [""];
}

function newPage(state: State): void {
  state.page = state.doc.addPage([PAGE_W, PAGE_H]);
  state.y = PAGE_H - MARGIN;
}

function ensureSpace(state: State, height: number): void {
  if (state.y - height < BOTTOM_MARGIN) {
    newPage(state);
  }
}

function drawWrappedText(
  state: State,
  text: string,
  opts: {
    font: PDFFont;
    size: number;
    color?: ReturnType<typeof rgb>;
    x?: number;
    maxWidth?: number;
    lineHeight?: number;
  },
): void {
  const {
    font,
    size,
    color = COLOR_BODY,
    x = MARGIN,
    maxWidth = CONTENT_W,
    lineHeight,
  } = opts;
  const lh = lineHeight ?? size * 1.5;
  const clean = sanitize(text);
  if (!clean.trim()) {
    state.y -= lh;
    return;
  }
  const lines = wrapText(clean, font, size, maxWidth);
  for (const line of lines) {
    ensureSpace(state, lh);
    state.page.drawText(line, { x, y: state.y, font, size, color });
    state.y -= lh;
  }
}

function addSpacer(state: State, h: number): void {
  state.y -= h;
  if (state.y < BOTTOM_MARGIN) newPage(state);
}

function addHRule(state: State): void {
  ensureSpace(state, 8);
  state.page.drawLine({
    start: { x: MARGIN, y: state.y },
    end: { x: PAGE_W - MARGIN, y: state.y },
    thickness: 0.5,
    color: COLOR_RULE,
  });
  state.y -= 8;
}

function addBulletList(state: State, items: string[], font: PDFFont): void {
  for (const item of items) {
    drawWrappedText(state, `• ${item}`, {
      font,
      size: SIZE_BODY,
      color: COLOR_BODY,
      x: MARGIN + 10,
      maxWidth: CONTENT_W - 10,
      lineHeight: SIZE_BODY * 1.5,
    });
    addSpacer(state, 2);
  }
}

function addCodeBlock(
  state: State,
  fonts: Fonts,
  code: string,
  lang: string,
): void {
  const lines = code.split("\n");
  const lineH = SIZE_CODE * 1.4;

  drawWrappedText(state, lang.toUpperCase(), {
    font: fonts.monoBold,
    size: SIZE_FOOTER,
    color: COLOR_MUTED,
    lineHeight: SIZE_FOOTER * 1.4,
  });
  addSpacer(state, 2);

  for (const raw of lines) {
    ensureSpace(state, lineH);
    let line = sanitize(raw.replace(/\t/g, "  "));
    const expanded = raw.replace(/\t/g, "  ");
    while (
      line.length > 0 &&
      fonts.mono.widthOfTextAtSize(line, SIZE_CODE) > CONTENT_W - 10
    ) {
      line = line.slice(0, -1);
    }
    if (line !== sanitize(expanded)) line += "~";
    state.page.drawText(line || " ", {
      x: MARGIN + 6,
      y: state.y,
      font: fonts.mono,
      size: SIZE_CODE,
      color: COLOR_BODY,
    });
    state.y -= lineH;
  }
}

export async function generateLessonPdf(
  lesson: { title: string; summary: string; module: { title: string } },
  content: LessonContent,
  locale: "fr" | "en",
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();

  const [regular, bold, mono, monoBold] = await Promise.all([
    doc.embedFont(StandardFonts.Helvetica),
    doc.embedFont(StandardFonts.HelveticaBold),
    doc.embedFont(StandardFonts.Courier),
    doc.embedFont(StandardFonts.CourierBold),
  ]);

  const fonts: Fonts = { regular, bold, mono, monoBold };
  const state: State = {
    doc,
    fonts,
    page: doc.addPage([PAGE_W, PAGE_H]),
    y: PAGE_H - MARGIN,
  };

  // Module breadcrumb
  drawWrappedText(state, lesson.module.title, {
    font: fonts.regular,
    size: SIZE_MODULE,
    color: COLOR_MUTED,
    lineHeight: SIZE_MODULE * 1.3,
  });
  addSpacer(state, 5);

  // Lesson title
  drawWrappedText(state, lesson.title, {
    font: fonts.bold,
    size: SIZE_TITLE,
    color: COLOR_BLACK,
    lineHeight: SIZE_TITLE * 1.25,
  });
  addSpacer(state, 5);

  // Lesson summary
  drawWrappedText(state, lesson.summary, {
    font: fonts.regular,
    size: SIZE_SUMMARY,
    color: COLOR_MUTED,
    lineHeight: SIZE_SUMMARY * 1.4,
  });
  addSpacer(state, 14);
  addHRule(state);
  addSpacer(state, 12);

  // Mental model
  const mentalLabel = locale === "fr" ? "Resume cle" : "Key summary";
  drawWrappedText(state, mentalLabel, {
    font: fonts.bold,
    size: SIZE_H3,
    color: COLOR_BLACK,
    lineHeight: SIZE_H3 * 1.4,
  });
  addSpacer(state, 4);
  drawWrappedText(state, content.mentalModel, {
    font: fonts.regular,
    size: SIZE_BODY,
    color: COLOR_BODY,
    lineHeight: SIZE_BODY * 1.6,
  });
  addSpacer(state, 16);

  // Content sections
  for (const section of content.sections) {
    ensureSpace(state, SIZE_H2 * 1.5 + SIZE_BODY * 3);
    drawWrappedText(state, section.title, {
      font: fonts.bold,
      size: SIZE_H2,
      color: COLOR_BLACK,
      lineHeight: SIZE_H2 * 1.4,
    });
    addSpacer(state, 4);

    for (const para of section.body) {
      drawWrappedText(state, para, {
        font: fonts.regular,
        size: SIZE_BODY,
        color: COLOR_BODY,
        lineHeight: SIZE_BODY * 1.6,
      });
      addSpacer(state, 4);
    }

    if (section.codeExample) {
      addSpacer(state, 4);
      addCodeBlock(
        state,
        fonts,
        section.codeExample.code,
        section.codeExample.language,
      );
      addSpacer(state, 4);
    }

    addSpacer(state, 10);
  }

  // Common mistakes + best practices
  if (content.commonMistakes || content.bestPractices) {
    addHRule(state);
    addSpacer(state, 10);

    if (content.commonMistakes && content.commonMistakes.length > 0) {
      const label = locale === "fr" ? "Erreurs frequentes" : "Common mistakes";
      drawWrappedText(state, label, {
        font: fonts.bold,
        size: SIZE_H3,
        color: COLOR_BLACK,
        lineHeight: SIZE_H3 * 1.4,
      });
      addSpacer(state, 4);
      addBulletList(state, content.commonMistakes, fonts.regular);
      addSpacer(state, 8);
    }

    if (content.bestPractices && content.bestPractices.length > 0) {
      const label = locale === "fr" ? "Bonnes pratiques" : "Best practices";
      drawWrappedText(state, label, {
        font: fonts.bold,
        size: SIZE_H3,
        color: COLOR_BLACK,
        lineHeight: SIZE_H3 * 1.4,
      });
      addSpacer(state, 4);
      addBulletList(state, content.bestPractices, fonts.regular);
      addSpacer(state, 8);
    }
  }

  // When to use / avoid
  if (content.whenToUse || content.whenToAvoid) {
    addHRule(state);
    addSpacer(state, 10);

    if (content.whenToUse && content.whenToUse.length > 0) {
      const label = locale === "fr" ? "Quand l'utiliser" : "When to use it";
      drawWrappedText(state, label, {
        font: fonts.bold,
        size: SIZE_H3,
        color: COLOR_BLACK,
        lineHeight: SIZE_H3 * 1.4,
      });
      addSpacer(state, 4);
      addBulletList(state, content.whenToUse, fonts.regular);
      addSpacer(state, 8);
    }

    if (content.whenToAvoid && content.whenToAvoid.length > 0) {
      const label = locale === "fr" ? "Quand l'eviter" : "When to avoid it";
      drawWrappedText(state, label, {
        font: fonts.bold,
        size: SIZE_H3,
        color: COLOR_BLACK,
        lineHeight: SIZE_H3 * 1.4,
      });
      addSpacer(state, 4);
      addBulletList(state, content.whenToAvoid, fonts.regular);
      addSpacer(state, 8);
    }
  }

  // Exercise
  if (content.exercise) {
    addHRule(state);
    addSpacer(state, 10);
    const exLabel = locale === "fr" ? "Mini-exercice" : "Mini exercise";
    drawWrappedText(state, exLabel, {
      font: fonts.bold,
      size: SIZE_H3,
      color: COLOR_BLACK,
      lineHeight: SIZE_H3 * 1.4,
    });
    addSpacer(state, 4);
    drawWrappedText(state, content.exercise.prompt, {
      font: fonts.regular,
      size: SIZE_BODY,
      color: COLOR_BODY,
      lineHeight: SIZE_BODY * 1.6,
    });
    addSpacer(state, 6);
    const corrLabel = locale === "fr" ? "Correction :" : "Answer:";
    drawWrappedText(state, corrLabel, {
      font: fonts.bold,
      size: SIZE_BODY,
      color: COLOR_BODY,
      lineHeight: SIZE_BODY * 1.5,
    });
    addSpacer(state, 3);
    addBulletList(state, content.exercise.correction, fonts.regular);
    addSpacer(state, 8);
  }

  // Checklist
  addHRule(state);
  addSpacer(state, 10);
  const checkLabel =
    locale === "fr"
      ? "Checklist de comprehension"
      : "Understanding checklist";
  drawWrappedText(state, checkLabel, {
    font: fonts.bold,
    size: SIZE_H3,
    color: COLOR_BLACK,
    lineHeight: SIZE_H3 * 1.4,
  });
  addSpacer(state, 6);
  for (const item of content.checklist) {
    drawWrappedText(state, `[ ]  ${item.text}`, {
      font: fonts.regular,
      size: SIZE_BODY,
      color: COLOR_BODY,
      x: MARGIN + 4,
      maxWidth: CONTENT_W - 8,
      lineHeight: SIZE_BODY * 1.5,
    });
    addSpacer(state, 5);
  }

  // Resources
  if (content.resources && content.resources.length > 0) {
    addSpacer(state, 6);
    addHRule(state);
    addSpacer(state, 10);
    const resLabel = locale === "fr" ? "Liens utiles" : "Useful resources";
    drawWrappedText(state, resLabel, {
      font: fonts.bold,
      size: SIZE_H3,
      color: COLOR_BLACK,
      lineHeight: SIZE_H3 * 1.4,
    });
    addSpacer(state, 4);
    addBulletList(state, content.resources, fonts.regular);
  }

  // Page numbers
  const pageCount = doc.getPageCount();
  for (let i = 0; i < pageCount; i++) {
    const p = doc.getPage(i);
    p.drawText("Next.js Learning Lab", {
      x: MARGIN,
      y: 22,
      font: fonts.regular,
      size: SIZE_FOOTER,
      color: COLOR_MUTED,
    });
    const pageNum = `${i + 1} / ${pageCount}`;
    const numW = fonts.regular.widthOfTextAtSize(pageNum, SIZE_FOOTER);
    p.drawText(pageNum, {
      x: PAGE_W - MARGIN - numW,
      y: 22,
      font: fonts.regular,
      size: SIZE_FOOTER,
      color: COLOR_MUTED,
    });
  }

  return doc.save();
}
