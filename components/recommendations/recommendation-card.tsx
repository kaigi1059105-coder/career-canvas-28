"use client";

import { ExternalLink, Plus } from "lucide-react";

import { GoogleCalendarButton } from "@/components/calendar/google-calendar-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { MockRecommendation } from "@/lib/ai/types";
import { getRecommendationDeadlineTone } from "@/lib/recommendations/recommendation-company";
import { formatDateJa } from "@/lib/utils/date";

type RecommendationCardProps = {
  recommendation: MockRecommendation;
  saving: boolean;
  onAdd: (recommendation: MockRecommendation) => void;
  actionLabel?: string;
  compact?: boolean;
};

const categoryLabel: Record<MockRecommendation["category"], string> = {
  challenge: "チャレンジ枠",
  same_level: "同格候補",
  backup: "滑り止め候補",
};

const categoryTone: Record<MockRecommendation["category"], "blue" | "emerald" | "amber"> = {
  challenge: "blue",
  same_level: "emerald",
  backup: "amber",
};

export function RecommendationCard({
  recommendation,
  saving,
  onAdd,
  actionLabel = "企業管理に追加",
  compact = false,
}: RecommendationCardProps) {
  const deadlineTone = getRecommendationDeadlineTone(recommendation);

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold">{recommendation.companyName}</h3>
            <Badge tone={categoryTone[recommendation.category]}>{categoryLabel[recommendation.category]}</Badge>
            <Badge tone={deadlineTone.tone}>{deadlineTone.label}</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {recommendation.industry} / {recommendation.role}
          </p>
        </div>
        <Badge tone={recommendation.matchScore >= 80 ? "red" : "blue"}>相性 {recommendation.matchScore}</Badge>
      </div>

      <p className="mt-4 text-sm leading-6 text-slate-700">{recommendation.reason}</p>

      {!compact ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {recommendation.tags.map((tag) => (
            <Badge key={tag} tone="slate">
              {tag}
            </Badge>
          ))}
        </div>
      ) : null}

      <div className="mt-4 grid gap-2 text-sm text-muted-foreground">
        <p>仮締切: {formatDateJa(recommendation.deadline_at)}</p>
        <p>比較元: {recommendation.baseCompanyName ?? "応募群全体"}</p>
      </div>

      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <GoogleCalendarButton
          date={recommendation.deadline_at}
          details={`${recommendation.companyName} / おすすめ応募候補\n${recommendation.url}`}
          title={`${recommendation.companyName}: 応募検討`}
        />
        <Button asChild variant="outline">
          <a href={recommendation.url} rel="noreferrer" target="_blank">
            <ExternalLink className="h-4 w-4" />
            公式サイト
          </a>
        </Button>
        <Button disabled={saving} onClick={() => onAdd(recommendation)}>
          <Plus className="h-4 w-4" />
          {saving ? "追加中..." : actionLabel}
        </Button>
      </div>
    </article>
  );
}
