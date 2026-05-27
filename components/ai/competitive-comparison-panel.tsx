"use client";

import { Building2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { MockCompetitiveComparison } from "@/lib/ai/types";

type CompetitiveComparisonPanelProps = {
  comparison: MockCompetitiveComparison;
};

export function CompetitiveComparisonPanel({ comparison }: CompetitiveComparisonPanelProps) {
  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-medium text-blue-700">競合比較モック</p>
        <h3 className="mt-1 text-lg font-semibold">{comparison.companyName} と比較する観点</h3>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {comparison.competitors.map((competitor) => (
          <article className="rounded-md border bg-white p-4" key={competitor.name}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-blue-700" />
                <h4 className="font-semibold">{competitor.name}</h4>
              </div>
              <Badge tone="blue">比較</Badge>
            </div>
            <p className="mt-3 text-sm font-medium text-slate-800">{competitor.position}</p>
            <p className="mt-3 text-sm text-muted-foreground">{competitor.difference}</p>
            <div className="mt-4 rounded-md bg-blue-50 p-3 text-sm text-blue-900">
              {competitor.interviewAngle}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
