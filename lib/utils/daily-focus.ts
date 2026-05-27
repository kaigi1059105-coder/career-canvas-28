import { APPLICATION_DECISION, getOptionLabel } from "@/lib/constants";
import { getDaysUntil, isOnOrBefore, isSameDay } from "@/lib/utils/date";
import { calculateDeadlineRisk } from "@/lib/utils/deadline-risk";
import { filterActiveCompanies } from "@/lib/utils/company-status";
import type { Company } from "@/types/company";
import type { Reminder } from "@/types/reminder";
import type { InterviewChecklist, SelectionEvent } from "@/types/strategy";
import type { Task } from "@/types/task";

export type DailyFocusItem = {
  id: string;
  kind: "deadline" | "next_action" | "task" | "reminder" | "waiting" | "decision";
  title: string;
  detail: string;
  companyId: string | null;
  companyName: string | null;
  dueDate: string | null;
  score: number;
  tone: "red" | "amber" | "blue" | "slate";
  href: string;
};

export type InterviewPrepFocus = {
  company: Company;
  eventTitle: string;
  eventDate: string | null;
  checkedCount: number;
  totalCount: number;
  missingLabels: string[];
};

export const INTERVIEW_CHECKLIST_ITEMS: { key: keyof InterviewChecklist; label: string }[] = [
  { key: "understand_business", label: "事業内容を30秒で説明できる" },
  { key: "can_explain_why_company", label: "なぜこの会社か言える" },
  { key: "can_explain_why_industry", label: "なぜこの業界か言える" },
  { key: "connected_with_experience", label: "自分の経験と接続できる" },
  { key: "prepared_reverse_questions", label: "逆質問を3つ用意した" },
  { key: "can_explain_after_joining", label: "入社後にやりたいことを言える" },
  { key: "can_compare_competitors", label: "競合他社との差分を言える" },
  { key: "prepared_final_message", label: "面接で絶対に言う一言を決めた" },
  { key: "prepared_concern_responses", label: "懸念への返しを用意した" },
];

export function buildDailyFocusItems({
  companies,
  tasks,
  reminders,
}: {
  companies: Company[];
  tasks: Task[];
  reminders: Reminder[];
}) {
  const activeCompanies = filterActiveCompanies(companies);
  const companyById = new Map(activeCompanies.map((company) => [company.id, company]));
  const items: DailyFocusItem[] = [];

  for (const company of activeCompanies) {
    const risk = calculateDeadlineRisk(company);
    const daysUntilDeadline = getDaysUntil(company.deadline_at);

    if (risk.level === "red" || risk.level === "orange") {
      items.push({
        id: `deadline-${company.id}`,
        kind: "deadline",
        title: `${company.name}の締切を確認`,
        detail: risk.reasons.slice(0, 3).join(" / "),
        companyId: company.id,
        companyName: company.name,
        dueDate: company.deadline_at,
        score: risk.score + 20,
        tone: risk.level === "red" ? "red" : "amber",
        href: `/companies/${company.id}`,
      });
    }

    if (company.next_action_due_date && company.next_action_status !== "done" && isOnOrBefore(company.next_action_due_date, new Date())) {
      items.push({
        id: `next-${company.id}`,
        kind: "next_action",
        title: `${company.name}のNEXTアクション`,
        detail: company.next_action_memo || "次にやることを進める",
        companyId: company.id,
        companyName: company.name,
        dueDate: company.next_action_due_date,
        score: 80 + (daysUntilDeadline !== null && daysUntilDeadline <= 3 ? 15 : 0),
        tone: "red",
        href: `/companies/${company.id}`,
      });
    }

    if (
      company.application_decision !== "apply" &&
      company.deadline_at &&
      getDaysUntil(company.deadline_at) !== null &&
      (getDaysUntil(company.deadline_at) ?? 999) <= 7
    ) {
      items.push({
        id: `decision-${company.id}`,
        kind: "decision",
        title: `${company.name}の応募判断を決める`,
        detail: `現在: ${getOptionLabel(APPLICATION_DECISION, company.application_decision)}`,
        companyId: company.id,
        companyName: company.name,
        dueDate: company.deadline_at,
        score: company.application_decision === "info_needed" ? 78 : 70,
        tone: "amber",
        href: `/companies/${company.id}`,
      });
    }

    if (company.selection_status === "waiting_company_reply" && company.next_action_due_date && isOnOrBefore(company.next_action_due_date, new Date())) {
      items.push({
        id: `waiting-${company.id}`,
        kind: "waiting",
        title: `${company.name}の返信待ちを確認`,
        detail: "マイページやメールを確認する",
        companyId: company.id,
        companyName: company.name,
        dueDate: company.next_action_due_date,
        score: 68,
        tone: "blue",
        href: `/companies/${company.id}`,
      });
    }
  }

  for (const task of tasks) {
    if (task.status === "done" || task.status === "skipped") continue;
    if (!task.due_date || !isOnOrBefore(task.due_date, new Date())) continue;

    const company = task.company_id ? companyById.get(task.company_id) ?? null : null;
    if (task.company_id && !company) continue;
    items.push({
      id: `task-${task.id}`,
      kind: "task",
      title: task.title,
      detail: task.memo || "期限が来ているタスク",
      companyId: task.company_id,
      companyName: company?.name ?? null,
      dueDate: task.due_date,
      score: task.priority === "high" ? 85 : task.priority === "medium" ? 72 : 58,
      tone: task.priority === "high" ? "red" : "amber",
      href: task.company_id ? `/companies/${task.company_id}` : "/tasks",
    });
  }

  for (const reminder of reminders) {
    if (reminder.status !== "active") continue;
    if (!isSameDay(reminder.remind_at) && reminder.remind_type !== "today_morning" && reminder.remind_type !== "today") continue;

    const company = reminder.company_id ? companyById.get(reminder.company_id) ?? null : null;
    if (reminder.company_id && !company) continue;
    items.push({
      id: `reminder-${reminder.id}`,
      kind: "reminder",
      title: reminder.title,
      detail: reminder.memo || "今日のリマインド",
      companyId: reminder.company_id,
      companyName: company?.name ?? null,
      dueDate: reminder.remind_at,
      score: reminder.remind_type === "today_morning" ? 82 : 70,
      tone: reminder.remind_type === "today_morning" ? "red" : "blue",
      href: reminder.company_id ? `/companies/${reminder.company_id}` : "/dashboard",
    });
  }

  return items.sort((a, b) => b.score - a.score);
}

export function buildInterviewPrepFocus({
  companies,
  selectionEvents,
  checklists,
}: {
  companies: Company[];
  selectionEvents: SelectionEvent[];
  checklists: InterviewChecklist[];
}) {
  const activeCompanies = filterActiveCompanies(companies);
  const companyById = new Map(activeCompanies.map((company) => [company.id, company]));
  const checklistByCompanyId = new Map(checklists.map((checklist) => [checklist.company_id, checklist]));
  const interviewStatuses = new Set(["first_interview", "second_interview", "final_interview"]);
  const interviewEventTypes = new Set(["first_interview", "second_interview", "final_interview", "group_discussion"]);

  const fromEvents = selectionEvents
    .filter((event) => interviewEventTypes.has(event.event_type) && isWithinPrepWindow(event.event_date))
    .map((event) => {
      const company = companyById.get(event.company_id);
      if (!company) return null;
      return buildInterviewPrepItem(company, checklistByCompanyId.get(company.id) ?? null, event.event_date, event.event_type);
    })
    .filter(Boolean) as InterviewPrepFocus[];

  const eventCompanyIds = new Set(fromEvents.map((item) => item.company.id));
  const fromStatuses = activeCompanies
    .filter((company) => !eventCompanyIds.has(company.id))
    .filter((company) => interviewStatuses.has(company.selection_status) && isWithinPrepWindow(company.next_action_due_date))
    .map((company) => buildInterviewPrepItem(company, checklistByCompanyId.get(company.id) ?? null, company.next_action_due_date, company.selection_status));

  return [...fromEvents, ...fromStatuses].sort((a, b) => {
    const aDate = a.eventDate ? new Date(a.eventDate).getTime() : Number.MAX_SAFE_INTEGER;
    const bDate = b.eventDate ? new Date(b.eventDate).getTime() : Number.MAX_SAFE_INTEGER;
    return aDate - bDate;
  });
}

function buildInterviewPrepItem(
  company: Company,
  checklist: InterviewChecklist | null,
  eventDate: string | null,
  eventType: string,
): InterviewPrepFocus {
  const checkedCount = checklist ? INTERVIEW_CHECKLIST_ITEMS.filter((item) => Boolean(checklist[item.key])).length : 0;
  const missingLabels = checklist
    ? INTERVIEW_CHECKLIST_ITEMS.filter((item) => !checklist[item.key]).map((item) => item.label)
    : INTERVIEW_CHECKLIST_ITEMS.map((item) => item.label);

  return {
    company,
    eventTitle: getInterviewEventLabel(eventType),
    eventDate,
    checkedCount,
    totalCount: INTERVIEW_CHECKLIST_ITEMS.length,
    missingLabels,
  };
}

function isWithinPrepWindow(value: string | null) {
  const daysUntil = getDaysUntil(value);
  return daysUntil !== null && daysUntil >= 0 && daysUntil <= 3;
}

function getInterviewEventLabel(eventType: string) {
  switch (eventType) {
    case "first_interview":
      return "1次面接";
    case "second_interview":
      return "2次面接";
    case "final_interview":
      return "最終面接";
    case "group_discussion":
      return "GD";
    default:
      return "面接";
  }
}
