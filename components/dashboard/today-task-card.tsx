import Link from "next/link";
import { ArrowRight, Bell, Building2, CheckSquare } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDateJa } from "@/lib/utils/date";
import type { DashboardActionItem } from "@/lib/utils/dashboard-filters";

const kindLabel: Record<DashboardActionItem["kind"], string> = {
  task: "タスク",
  reminder: "リマインド",
  company_next_action: "NEXT",
  company_deadline: "締切",
};

export function TodayTaskCard({
  title,
  items,
  emptyText,
}: {
  title: string;
  items: DashboardActionItem[];
  emptyText: string;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-slate-950">{title}</h3>
        <Badge tone={items.length > 0 ? "blue" : "slate"}>{items.length}件</Badge>
      </div>
      {items.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-500">{emptyText}</p>
      ) : (
        <div className="mt-4 space-y-3">
          {items.map((item) => (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3" key={`${item.kind}-${item.id}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={item.kind === "company_deadline" ? "red" : item.kind === "reminder" ? "amber" : "blue"}>
                      {kindLabel[item.kind]}
                    </Badge>
                    <span className="text-xs font-medium text-slate-500">{formatDateJa(item.dueAt)}</span>
                  </div>
                  <p className="mt-2 font-medium text-slate-900">{item.title}</p>
                  {item.companyName ? (
                    <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                      <Building2 className="h-3.5 w-3.5" />
                      {item.companyName}
                    </p>
                  ) : null}
                </div>
                {item.href ? (
                  <Button asChild size="icon" variant="ghost">
                    <Link href={item.href} title="詳細を開く">
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

export function TodayTaskIcon({ kind }: { kind: DashboardActionItem["kind"] }) {
  if (kind === "reminder") return <Bell className="h-4 w-4" />;
  return <CheckSquare className="h-4 w-4" />;
}
