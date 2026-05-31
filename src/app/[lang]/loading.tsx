export default function Loading() {
  return (
    <div className="mx-auto max-w-3xl animate-pulse space-y-8">
      <div className="space-y-3">
        <div className="h-3 w-1/4 rounded-full bg-muted" />
        <div className="h-8 w-2/3 rounded-lg bg-muted" />
        <div className="h-4 w-full rounded-full bg-muted" />
        <div className="h-4 w-5/6 rounded-full bg-muted" />
      </div>
      <div className="h-px bg-muted" />
      <div className="rounded-2xl bg-muted p-5">
        <div className="h-4 w-1/5 rounded-full bg-muted-foreground/10" />
        <div className="mt-3 space-y-2">
          <div className="h-3 w-full rounded-full bg-muted-foreground/10" />
          <div className="h-3 w-4/5 rounded-full bg-muted-foreground/10" />
        </div>
      </div>
      <div className="space-y-3">
        <div className="h-5 w-1/3 rounded-lg bg-muted" />
        <div className="h-3 w-full rounded-full bg-muted" />
        <div className="h-3 w-5/6 rounded-full bg-muted" />
        <div className="h-3 w-4/6 rounded-full bg-muted" />
      </div>
      <div className="h-48 rounded-2xl bg-muted" />
    </div>
  );
}
