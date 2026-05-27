import type { Company } from "@/types/company";
import { getDaysSince, getDaysUntil } from "@/lib/utils/date";

const desireRankScore: Record<string, number> = {
  s: 30,
  a: 20,
  b: 10,
  c: 0,
  pending: 0,
};

const priorityScore: Record<string, number> = {
  high: 20,
  medium: 10,
  low: 0,
};

const selectionStatusScore: Record<string, number> = {
  final_interview: 30,
  second_interview: 20,
  first_interview: 10,
  group_discussion: 8,
  web_test: 6,
  waiting_company_reply: 5,
  es_submitted: 4,
  es_drafting: 4,
  briefing_attended: 3,
  waiting_selection_start: 2,
};

export function calculatePriorityScore(company: Pick<
  Company,
  | "desire_rank"
  | "priority"
  | "deadline_at"
  | "selection_status"
  | "next_action_due_date"
  | "last_touched_at"
>) {
  let score = 0;

  if (company.desire_rank) score += desireRankScore[company.desire_rank] ?? 0;
  if (company.priority) score += priorityScore[company.priority] ?? 0;
  score += selectionStatusScore[company.selection_status] ?? 0;

  const deadlineDays = getDaysUntil(company.deadline_at);
  if (deadlineDays !== null && deadlineDays >= 0 && deadlineDays <= 3) {
    score += 30;
  } else if (deadlineDays !== null && deadlineDays >= 0 && deadlineDays <= 7) {
    score += 15;
  }

  const nextActionDays = getDaysUntil(company.next_action_due_date);
  if (nextActionDays === 0) score += 20;

  const untouchedDays = getDaysSince(company.last_touched_at);
  if (untouchedDays !== null && untouchedDays >= 7) score += 10;

  return score;
}
