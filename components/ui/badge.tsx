import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

type BadgeTone = "slate" | "blue" | "emerald" | "amber" | "red" | "violet" | "indigo" | "rose";

const toneClass: Record<BadgeTone, string> = {
  slate: "bg-slate-100 text-slate-700 ring-slate-200",
  blue: "bg-blue-50 text-blue-700 ring-blue-200/70",
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-200/70",
  amber: "bg-amber-50 text-amber-800 ring-amber-200/70",
  red: "bg-red-50 text-red-700 ring-red-200/70",
  violet: "bg-violet-50 text-violet-700 ring-violet-200/70",
  indigo: "bg-indigo-50 text-indigo-700 ring-indigo-200/70",
  rose: "bg-rose-50 text-rose-700 ring-rose-200/70",
};

export function Badge({
  children,
  tone = "slate",
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 max-w-full items-center gap-1 whitespace-nowrap rounded-md px-2 text-xs font-medium ring-1 ring-inset",
        toneClass[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
