"use client";

import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";

type CanvasSectionProps = {
  title: string;
  description?: string;
  defaultOpen?: boolean;
  lazy?: boolean;
  children: ReactNode;
};

export function CanvasSection({ title, description, defaultOpen = true, lazy = false, children }: CanvasSectionProps) {
  const [hasOpened, setHasOpened] = useState(defaultOpen);

  return (
    <details
      className="group rounded-2xl border border-slate-200 bg-white shadow-sm"
      onToggle={(event) => {
        if (event.currentTarget.open) setHasOpened(true);
      }}
      open={defaultOpen}
    >
      <summary className="flex min-h-14 cursor-pointer list-none items-start justify-between gap-4 px-4 py-4 md:px-5">
        <div>
          <h3 className="text-base font-semibold text-slate-950">{title}</h3>
          {description ? <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p> : null}
        </div>
        <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-slate-400 transition group-open:rotate-180" />
      </summary>
      {lazy && !hasOpened ? null : <div className="border-t border-slate-100 px-4 py-4 md:px-5 md:py-5">{children}</div>}
    </details>
  );
}
