"use client";

import Link from "next/link";
import { Check, ExternalLink } from "lucide-react";

import { PriorityBadge } from "@/components/badges/priority-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TASK_STATUS, getOptionLabel } from "@/lib/constants";
import { formatDateJa, isBeforeToday, isSameDay } from "@/lib/utils/date";
import type { Company } from "@/types/company";
import type { Task } from "@/types/task";

export function TaskItem({
  task,
  company,
  onComplete,
}: {
  task: Task;
  company: Company | null;
  onComplete?: (task: Task) => void;
}) {
  const overdue = task.status !== "done" && task.status !== "skipped" && isBeforeToday(task.due_date);
  const dueToday = task.status !== "done" && task.status !== "skipped" && isSameDay(task.due_date);

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={task.status === "done" ? "emerald" : overdue ? "red" : dueToday ? "amber" : "slate"}>
              {getOptionLabel(TASK_STATUS, task.status)}
            </Badge>
            <span className={overdue ? "text-sm font-semibold text-red-600" : "text-sm text-muted-foreground"}>
              {formatDateJa(task.due_date)}
            </span>
          </div>
          <h3 className="mt-2 font-semibold text-slate-950">{task.title}</h3>
          {company ? (
            <Link
              className="mt-2 inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
              href={`/companies/${company.id}`}
            >
              {company.name}
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          ) : null}
          {task.memo ? <p className="mt-2 text-sm text-muted-foreground">{task.memo}</p> : null}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          <PriorityBadge priority={task.priority} />
          {task.status !== "done" && onComplete ? (
            <Button onClick={() => onComplete(task)} size="sm" variant="outline">
              <Check className="h-4 w-4" />
              完了
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
