"use client";

import { useState, useTransition } from "react";
import { ExternalLink, Circle, Clock, CheckCircle2, StickyNote } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type {
  ExternalCourse,
  ExternalCourseCategory,
  ExternalCourseLevel,
  ExternalCoursePhase,
  ExternalCourseStatus,
} from "@/content/external-courses";
import {
  updateExternalCourseStatus,
  updateExternalCourseNote,
} from "@/actions/external-course-progress";
import type { CourseProgressEntry } from "@/services/external-course-progress";

const categoryStyles: Record<ExternalCourseCategory, string> = {
  Fondations: "bg-slate-100 text-slate-800 dark:bg-slate-800/60 dark:text-slate-300",
  API: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  MCP: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  "Claude Code": "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
  Agent: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
  Cowork: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  Cloud: "bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-300",
};

const CATEGORIES: ExternalCourseCategory[] = [
  "Fondations",
  "API",
  "MCP",
  "Claude Code",
  "Agent",
  "Cowork",
  "Cloud",
];

const PHASES: ExternalCoursePhase[] = [1, 2, 3];

const STATUS_CYCLE: ExternalCourseStatus[] = ["NOT_STARTED", "IN_PROGRESS", "COMPLETED"];

function nextStatus(current: ExternalCourseStatus): ExternalCourseStatus {
  return STATUS_CYCLE[(STATUS_CYCLE.indexOf(current) + 1) % 3];
}

type AcademyCopy = {
  filterAll: string;
  eyebrow: string;
  course: string;
  free: string;
  certificate: string;
  open: string;
  beginner: string;
  intermediate: string;
  advanced: string;
  phases: Record<ExternalCoursePhase, { label: string; title: string }>;
  statusNotStarted: string;
  statusInProgress: string;
  statusCompleted: string;
  noteLabel: string;
  notePlaceholder: string;
  noteSave: string;
  noteCancel: string;
};

function CourseCard({
  course,
  initialProgress,
  isAuthenticated,
  copy,
}: {
  course: ExternalCourse;
  initialProgress: CourseProgressEntry | null;
  isAuthenticated: boolean;
  copy: AcademyCopy;
}) {
  const [status, setStatus] = useState<ExternalCourseStatus>(
    initialProgress?.status ?? "NOT_STARTED",
  );
  const [note, setNote] = useState(initialProgress?.note ?? "");
  const [noteOpen, setNoteOpen] = useState(!!initialProgress?.note);
  const [draftNote, setDraftNote] = useState(initialProgress?.note ?? "");
  const [isPending, startTransition] = useTransition();

  const statusConfig: Record<ExternalCourseStatus, { label: string; icon: React.ReactNode; className: string }> = {
    NOT_STARTED: {
      label: copy.statusNotStarted,
      icon: <Circle className="size-3.5" />,
      className: "text-muted-foreground",
    },
    IN_PROGRESS: {
      label: copy.statusInProgress,
      icon: <Clock className="size-3.5 text-amber-500" />,
      className: "text-amber-600 dark:text-amber-400",
    },
    COMPLETED: {
      label: copy.statusCompleted,
      icon: <CheckCircle2 className="size-3.5 text-emerald-500" />,
      className: "text-emerald-600 dark:text-emerald-400",
    },
  };

  const handleStatusClick = () => {
    if (!isAuthenticated) return;
    const next = nextStatus(status);
    setStatus(next);
    startTransition(async () => {
      await updateExternalCourseStatus({ courseSlug: course.slug, status: next });
    });
  };

  const handleNoteSave = () => {
    startTransition(async () => {
      await updateExternalCourseNote({ courseSlug: course.slug, note: draftNote });
      setNote(draftNote);
      setNoteOpen(false);
    });
  };

  const handleNoteCancel = () => {
    setDraftNote(note);
    setNoteOpen(false);
  };

  const levelLabel = (level: ExternalCourseLevel) => {
    if (level === "beginner") return copy.beginner;
    if (level === "advanced") return copy.advanced;
    return copy.intermediate;
  };

  const levelVariant = (level: ExternalCourseLevel) => {
    if (level === "advanced") return "default" as const;
    if (level === "intermediate") return "secondary" as const;
    return "outline" as const;
  };

  const config = statusConfig[status];

  return (
    <article className="rounded-2xl border bg-card p-6">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium",
              categoryStyles[course.category],
            )}
          >
            {course.category}
          </span>
          <Badge variant={levelVariant(course.level)}>{levelLabel(course.level)}</Badge>
          <Badge variant="outline">{copy.free}</Badge>
          <Badge variant="outline">{copy.certificate}</Badge>
        </div>

        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">
            {copy.eyebrow} · {copy.course} {course.position}
          </p>
          <h3 className="text-lg font-semibold">{course.title}</h3>
          <p className="text-sm leading-6 text-muted-foreground">{course.description}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <a
          href={course.url}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-2")}
        >
          {copy.open}
          <ExternalLink className="size-3.5" />
        </a>

        {isAuthenticated && (
          <button
            onClick={handleStatusClick}
            disabled={isPending}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors hover:bg-muted disabled:opacity-50",
              config.className,
            )}
          >
            {config.icon}
            {config.label}
          </button>
        )}

        {isAuthenticated && !noteOpen && (
          <button
            onClick={() => {
              setNoteOpen(true);
              setDraftNote(note);
            }}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <StickyNote className="size-3.5" />
            {note ? note.slice(0, 40) + (note.length > 40 ? "…" : "") : copy.noteLabel}
          </button>
        )}
      </div>

      {noteOpen && (
        <div className="mt-4 space-y-2">
          <textarea
            value={draftNote}
            onChange={(e) => setDraftNote(e.target.value)}
            placeholder={copy.notePlaceholder}
            rows={3}
            className="w-full rounded-lg border bg-background px-3 py-2 text-sm leading-relaxed placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <div className="flex gap-2">
            <button
              onClick={handleNoteSave}
              disabled={isPending}
              className={cn(buttonVariants({ size: "sm" }), "h-7 text-xs")}
            >
              {copy.noteSave}
            </button>
            <button
              onClick={handleNoteCancel}
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "h-7 text-xs")}
            >
              {copy.noteCancel}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}

export function AcademyCourseList({
  courses,
  progressMap,
  isAuthenticated,
  copy,
}: {
  courses: ExternalCourse[];
  progressMap: Record<string, CourseProgressEntry>;
  isAuthenticated: boolean;
  copy: AcademyCopy;
}) {
  const [activeCategory, setActiveCategory] = useState<ExternalCourseCategory | null>(null);

  const filtered = activeCategory ? courses.filter((c) => c.category === activeCategory) : courses;

  const byPhase = new Map<ExternalCoursePhase, ExternalCourse[]>();
  for (const course of filtered) {
    const existing = byPhase.get(course.phase) ?? [];
    byPhase.set(course.phase, [...existing, course]);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setActiveCategory(null)}
          className={cn(
            "rounded-md px-3 py-1 text-sm font-medium transition-colors",
            activeCategory === null
              ? "bg-foreground text-background"
              : "bg-muted text-muted-foreground hover:bg-muted/80",
          )}
        >
          {copy.filterAll}
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
            className={cn(
              "rounded-md px-3 py-1 text-sm font-medium transition-colors",
              activeCategory === cat
                ? categoryStyles[cat]
                : "bg-muted text-muted-foreground hover:bg-muted/80",
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="space-y-12">
        {PHASES.map((phase) => {
          const phaseCourses = byPhase.get(phase) ?? [];
          if (phaseCourses.length === 0) return null;
          const phaseInfo = copy.phases[phase];

          return (
            <section key={phase} className="space-y-4">
              <div className="flex items-baseline gap-3">
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {phaseInfo.label}
                </span>
                <h2 className="text-xl font-semibold tracking-tight">{phaseInfo.title}</h2>
              </div>

              <div className="grid gap-4">
                {phaseCourses.map((course) => (
                  <CourseCard
                    key={course.slug}
                    course={course}
                    initialProgress={progressMap[course.slug] ?? null}
                    isAuthenticated={isAuthenticated}
                    copy={copy}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
