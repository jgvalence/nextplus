type CodeBlockProps = {
  code: string;
  language?: string;
};

export function CodeBlock({ code, language }: CodeBlockProps) {
  return (
    <figure className="overflow-hidden rounded-2xl border bg-card">
      {language ? (
        <figcaption className="border-b px-4 py-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {language}
        </figcaption>
      ) : null}
      <pre className="overflow-x-auto p-4 font-mono text-sm leading-6">
        <code>{code}</code>
      </pre>
    </figure>
  );
}
