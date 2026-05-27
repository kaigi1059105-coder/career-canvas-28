import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

type DashboardCardProps = {
  title: string;
  value?: string | number;
  description?: string;
  icon?: LucideIcon;
  children?: ReactNode;
  className?: string;
};

export function DashboardCard({ title, value, description, icon: Icon, children, className }: DashboardCardProps) {
  return (
    <Card className={cn("p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-medium text-slate-500">{title}</h3>
          {value !== undefined ? <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">{value}</p> : null}
          {description ? <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p> : null}
        </div>
        {Icon ? (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
            <Icon className="h-5 w-5" />
          </div>
        ) : null}
      </div>
      {children ? <div className="mt-4">{children}</div> : null}
    </Card>
  );
}
