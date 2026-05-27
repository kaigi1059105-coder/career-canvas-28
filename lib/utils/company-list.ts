import type { CompanyListItem } from "@/types/company";
import { getDaysSince, getDaysUntil, isWithinDays } from "@/lib/utils/date";
import { calculateDeadlineRisk } from "@/lib/utils/deadline-risk";
import { isClosedCompany } from "@/lib/utils/company-status";

export type CompanyQuickFilter = "all" | "favorite" | "deadline_week" | "risky" | "untouched" | "interview" | "hold" | "closed";

const desireRankPriority: Record<string, number> = {
  s: 5,
  a: 4,
  b: 3,
  c: 2,
  pending: 1,
};

const deadlineRiskPriority = {
  red: 4,
  orange: 3,
  yellow: 2,
  blue: 1,
} as const;

const interviewStatuses = ["first_interview", "second_interview", "final_interview"];
const interviewActions = ["prepare_first_interview", "prepare_second_interview", "prepare_final_interview", "make_reverse_questions", "attend_interview"];

export function isInterviewCompany(company: CompanyListItem) {
  if (isClosedCompany(company)) return false;
  return interviewStatuses.includes(company.selection_status) || (company.next_action_type ? interviewActions.includes(company.next_action_type) : false);
}

export function isUntouchedCompany(company: CompanyListItem) {
  if (isClosedCompany(company)) return false;
  const untouchedDays = getDaysSince(company.last_touched_at);
  return untouchedDays !== null && untouchedDays >= 7;
}

export function isRiskyCompany(company: CompanyListItem) {
  if (isClosedCompany(company)) return false;
  const risk = calculateDeadlineRisk(company);
  return risk.level === "red" || risk.level === "orange";
}

export function matchesCompanyQuickFilter(company: CompanyListItem, filter: CompanyQuickFilter) {
  switch (filter) {
    case "favorite":
      return !isClosedCompany(company) && company.desire_rank === "s";
    case "deadline_week":
      return !isClosedCompany(company) && isWithinDays(company.deadline_at, 7);
    case "risky":
      return isRiskyCompany(company);
    case "untouched":
      return isUntouchedCompany(company);
    case "interview":
      return isInterviewCompany(company);
    case "hold":
      return !isClosedCompany(company) && company.application_decision === "hold";
    case "closed":
      return isClosedCompany(company);
    case "all":
    default:
      return true;
  }
}

export function sortCompaniesByActionPriority(companies: CompanyListItem[]) {
  return [...companies].sort((a, b) => {
    const placementDiff = getListPlacement(a) - getListPlacement(b);
    if (placementDiff !== 0) return placementDiff;

    const aKey = getActionPriorityKey(a);
    const bKey = getActionPriorityKey(b);

    for (let index = 0; index < aKey.length; index += 1) {
      if (aKey[index] !== bKey[index]) return bKey[index] - aKey[index];
    }

    return a.name.localeCompare(b.name, "ja");
  });
}

function getListPlacement(company: CompanyListItem) {
  if (company.selection_status === "waiting_selection_start") return 1;
  if (company.selection_status === "offer") return 2;
  if (isClosedCompany(company)) return 3;
  return 0;
}

function getActionPriorityKey(company: CompanyListItem) {
  const risk = calculateDeadlineRisk(company);
  const nextActionDays = getDaysUntil(company.next_action_due_date);
  const deadlineDays = getDaysUntil(company.deadline_at);
  const untouchedDays = getDaysSince(company.last_touched_at) ?? 0;
  const updatedAtTime = company.updated_at ? new Date(company.updated_at).getTime() : 0;

  return [
    deadlineRiskPriority[risk.level] * 100 + risk.score,
    desireRankPriority[company.desire_rank ?? ""] ?? 0,
    getNearDateScore(nextActionDays),
    isInterviewCompany(company) ? getNearDateScore(nextActionDays ?? deadlineDays) + 10 : 0,
    Math.min(untouchedDays, 30),
    Math.floor(updatedAtTime / 1000),
  ];
}

function getNearDateScore(days: number | null) {
  if (days === null) return 0;
  if (days < 0) return 35;
  if (days === 0) return 30;
  if (days <= 3) return 20;
  if (days <= 7) return 10;
  return 0;
}
