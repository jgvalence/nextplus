"use client";

import { useState, useTransition } from "react";
import { cn } from "@/lib/utils";
import { upsertPersonalNote } from "@/actions/notes";

type PersonalNoteEditorProps = {
  lessonSlug: string;
  initialContent: string;
  labels: {
    title: string;
    placeholder: string;
    save: string;
    saving: string;
    saved: string;
    clear: string;
  };
};

export function PersonalNoteEditor({
  lessonSlug,
  initialContent,
  labels,
}: PersonalNoteEditorProps) {
  const [content, setContent] = useState(initialContent);
  const [savedContent, setSavedContent] = useState(initialContent);
  const [isPending, startTransition] = useTransition();

  const isDirty = content !== savedContent;

  function save() {
    startTransition(async () => {
      await upsertPersonalNote({ lessonSlug, content });
      setSavedContent(content);
    });
  }

  return (
    <section className="rounded-2xl border bg-card p-5 space-y-3">
      <h2 className="text-xl font-semibold">{labels.title}</h2>
      <label className="sr-only" htmlFor="personal-note-textarea">
        {labels.title}
      </label>
      <textarea
        id="personal-note-textarea"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={labels.placeholder}
        rows={4}
        className={cn(
          "w-full resize-y rounded-xl border bg-background p-3 text-sm leading-relaxed placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring",
        )}
      />
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={!isDirty || isPending}
          onClick={save}
          className="rounded-full border border-primary bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
        >
          {isPending ? labels.saving : labels.save}
        </button>
        {!isDirty && savedContent !== "" ? (
          <span className="text-xs text-muted-foreground">{labels.saved}</span>
        ) : null}
      </div>
    </section>
  );
}
