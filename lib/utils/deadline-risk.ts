import type { Company } from "@/types/company";
import { getDaysSince, getDaysUntil } from "@/lib/utils/date";
import { isClosedCompany } from "@/lib/utils/company-status";

export type DeadlineRiskLevel = "red" | "orange" | "yellow" | "blue";

export type DeadlineRisk = {
  level: DeadlineRiskLevel;
  label: string;
  score: number;
  reasons: string[];
};

const baseRiskScore: Record<DeadlineRiskLevel, number> = {
  red: 90,
  orange: 70,
  yellow: 50,
  blue: 20,
};

type DeadlineRiskCompany = Pick<
  Company,
  "deadline_at" | "next_action_type" | "application_decision" | "selection_status" | "desire_rank" | "last_touched_at"
>;

export function calculateDeadlineRisk(company: DeadlineRiskCompany): DeadlineRisk {
  if (isClosedCompany(company)) {
    return {
      level: "blue",
      label: "終了",
      score: 0,
      reasons: ["終了済み"],
    };
  }

  const daysUntil = getDaysUntil(company.deadline_at);
  const reasons: string[] = [];
  let score = 0;

  if (daysUntil === null) {
    score = baseRiskScore.blue;
    reasons.push("締切未設定");
  } else if (daysUntil < 0) {
    score = 100;
    reasons.push("締切超過");
  } else if (daysUntil <= 1) {
    score = baseRiskScore.red;
    reasons.push("24時間以内");
  } else if (daysUntil <= 3) {
    score = baseRiskScore.orange;
    reasons.push("3日以内");
  } else if (daysUntil <= 7) {
    score = baseRiskScore.yellow;
    reasons.push("7日以内");
  } else {
    score = baseRiskScore.blue;
    reasons.push("余裕あり");
  }

  if (!company.next_action_type) {
    score += 15;
    reasons.push("NEXT未設定");
  }

  if (daysUntil !== null && daysUntil <= 7 && company.application_decision === "hold") {
    score += 15;
    reasons.push("締切が近いが保留");
  }

  if (daysUntil !== null && daysUntil <= 7 && company.application_decision === "info_needed") {
    score += 15;
    reasons.push("締切が近いが情報不足");
  }

  if (daysUntil !== null && daysUntil <= 7 && ["not_applied", "waiting_selection_start", "es_drafting"].includes(company.selection_status)) {
    score += 10;
    reasons.push("応募準備が未完了");
  }

  if (daysUntil !== null && daysUntil <= 7 && company.selection_status === "web_test") {
    score += 10;
    reasons.push("Webテスト対応が必要");
  }

  const untouchedDays = getDaysSince(company.last_touched_at);
  if (untouchedDays !== null && untouchedDays >= 7 && ["s", "a"].includes(company.desire_rank ?? "")) {
    score += 15;
    reasons.push("志望度S/Aで放置");
  }

  const normalizedScore = Math.min(score, 100);
  const level = getRiskLevel(normalizedScore, daysUntil);

  return {
    level,
    label: getRiskLabel(level),
    score: normalizedScore,
    reasons,
  };
}

export function getHighDeadlineRiskCompanies<T extends DeadlineRiskCompany>(companies: T[], limit = 6) {
  return [...companies]
    .map((company) => ({ company, risk: calculateDeadlineRisk(company) }))
    .filter(({ risk }) => risk.level === "red" || risk.level === "orange")
    .sort((a, b) => b.risk.score - a.risk.score)
    .slice(0, limit);
}

function getRiskLevel(score: number, daysUntil: number | null): DeadlineRiskLevel {
  if (daysUntil !== null && daysUntil <= 1) return "red";
  if (score >= 85) return "red";
  if (score >= 65) return "orange";
  if (score >= 45) return "yellow";
  return "blue";
}

function getRiskLabel(level: DeadlineRiskLevel) {
  switch (level) {
    case "red":
      return "赤";
    case "orange":
      return "橙";
    case "yellow":
      return "黄";
    case "blue":
      return "青";
  }
}
