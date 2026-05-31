"use client";

import { useId, useState } from "react";

type RevealAnswerProps = {
  buttonLabel: string;
  title: string;
  items: string[];
};

export function RevealAnswer({
  buttonLabel,
  title,
  items,
}: RevealAnswerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="space-y-4">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((current) => !current)}
        className="rounded-full border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {isOpen ? title : buttonLabel}
      </button>

      {isOpen ? (
        <div id={panelId} className="space-y-3">
          <h3 className="font-semibold">{title}</h3>
          <ul className="space-y-3 text-sm text-muted-foreground">
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
