import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { DesireRankBadge } from "@/components/badges/desire-rank-badge";
import { PriorityBadge } from "@/components/badges/priority-badge";
import { StatusBadge } from "@/components/badges/status-badge";
import { Button } from "@/components/ui/button";
import { formatDateJa, getDaysUntil } from "@/lib/utils/date";
import type { Company } from "@/types/company";

export function DeadlineCard({ company }: { company: Company }) {
  const daysUntil = getDaysUntil(company.deadline_at);

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link className="font-semibold text-slate-950 transition hover:text-blue-700" href={`/companies/${company.id}`}>
            {company.name}
          </Link>
          <p className={daysUntil !== null && daysUntil <= 3 ? "mt-1 text-sm font-semibold text-red-600" : "mt-1 text-sm text-slate-500"}>
            締切 {formatDateJa(company.deadline_at)}
          </p>
        </div>
        <Button asChild size="icon" variant="ghost">
          <Link href={`/companies/${company.id}`} title={`${company.name}を開く`}>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <StatusBadge status={company.selection_status} />
        <DesireRankBadge desireRank={company.desire_rank} />
        <PriorityBadge priority={company.priority} />
      </div>
    </article>
  );
}
