import type { Company } from "@/types/company";
import { isWithinDays } from "@/lib/utils/date";
import { filterActiveCompanies, isClosedCompany } from "@/lib/utils/company-status";

export type PortfolioBucket = "favorite" | "challenge" | "reasonable" | "safe" | "practice" | "unknown" | "closed";

export type ApplicationPortfolio = {
  buckets: Record<PortfolioBucket, number>;
  selectedCount: number;
  notAppliedCount: number;
  deadlineWithin7DaysCount: number;
  alerts: string[];
};

export function buildApplicationPortfolio(companies: Company[]): ApplicationPortfolio {
  const activeCompanies = filterActiveCompanies(companies);
  const buckets: Record<PortfolioBucket, number> = {
    favorite: activeCompanies.filter((company) => company.desire_rank === "s").length,
    challenge: activeCompanies.filter((company) => company.selection_difficulty === "challenge").length,
    reasonable: activeCompanies.filter((company) => company.selection_difficulty === "reasonable").length,
    safe: activeCompanies.filter((company) => company.selection_difficulty === "safe").length,
    practice: activeCompanies.filter((company) => company.selection_difficulty === "practice").length,
    unknown: activeCompanies.filter((company) => company.selection_difficulty === "unknown").length,
    closed: companies.filter(isClosedCompany).length,
  };

  const selectedCount = activeCompanies.filter(
    (company) => !["not_applied", "waiting_selection_start"].includes(company.selection_status),
  ).length;
  const notAppliedCount = activeCompanies.filter((company) => company.selection_status === "not_applied").length;
  const deadlineWithin7DaysCount = activeCompanies.filter((company) => isWithinDays(company.deadline_at, 7)).length;
  const alerts = buildPortfolioAlerts(activeCompanies, buckets, deadlineWithin7DaysCount);

  return {
    buckets,
    selectedCount,
    notAppliedCount,
    deadlineWithin7DaysCount,
    alerts,
  };
}

function buildPortfolioAlerts(companies: Company[], buckets: Record<PortfolioBucket, number>, deadlineWithin7DaysCount: number) {
  const alerts: string[] = [];
  const total = companies.length;

  if (total === 0) return alerts;

  if (buckets.challenge >= Math.max(3, Math.ceil(total * 0.45))) {
    alerts.push("チャレンジ企業に偏っています。妥当/安全企業も追加しましょう。");
  }

  if (companies.some((company) => company.desire_rank === "s" && isWithinDays(company.deadline_at, 7))) {
    alerts.push("本命企業の締切が近いです。優先的に対応してください。");
  }

  if (buckets.practice === 0 || buckets.safe === 0) {
    alerts.push("練習/安全企業が少なめです。面接経験を積む企業も追加してよいです。");
  }

  if (deadlineWithin7DaysCount >= 5) {
    alerts.push("締切7日以内の企業が多いです。今日やることを絞り込みましょう。");
  }

  return alerts;
}
