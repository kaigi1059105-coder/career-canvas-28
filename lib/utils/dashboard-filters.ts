import type { Company } from "@/types/company";
import type { Reminder } from "@/types/reminder";
import type { Task } from "@/types/task";
import {
  addDays,
  endOfDay,
  getDaysSince,
  getDaysUntil,
  isBeforeToday,
  isDateTimeInRange,
  isOnOrBefore,
  isSameDay,
  isWithinDays,
  startOfDay,
} from "@/lib/utils/date";
import { calculatePriorityScore } from "@/lib/utils/priority-score";
import { filterActiveCompanies, isClosedCompany } from "@/lib/utils/company-status";

export type DashboardActionItem = {
  id: string;
  kind: "task" | "reminder" | "company_next_action" | "company_deadline";
  title: string;
  companyId: string | null;
  companyName: string | null;
  dueAt: string | null;
  priority: string | null;
  status: string | null;
  href: string | null;
};

export function getCompaniesWithDeadlineWithin(companies: Company[], days: number, baseDate = new Date()) {
  return filterActiveCompanies(companies).filter((company) => isWithinDays(company.deadline_at, days, baseDate));
}

export function getUntouchedCompanies(companies: Company[], days = 7, baseDate = new Date()) {
  return filterActiveCompanies(companies).filter((company) => {
    const untouchedDays = getDaysSince(company.last_touched_at, baseDate);
    return untouchedDays !== null && untouchedDays >= days;
  });
}

export function getCompaniesWithoutNextAction(companies: Company[]) {
  return filterActiveCompanies(companies).filter((company) => !company.next_action_type);
}

export function getResultWaitingStaleCompanies(companies: Company[], baseDate = new Date()) {
  return filterActiveCompanies(companies).filter((company) => {
    if (
      company.selection_status !== "es_submitted" &&
      company.selection_status !== "waiting_company_reply" &&
      company.next_action_type !== "waiting_result"
    ) {
      return false;
    }
    const untouchedDays = getDaysSince(company.last_touched_at, baseDate);
    return untouchedDays !== null && untouchedDays >= 10;
  });
}

export function getHighPriorityCompanies(companies: Company[], limit = 5) {
  return filterActiveCompanies(companies)
    .sort((a, b) => calculatePriorityScore(b) - calculatePriorityScore(a))
    .slice(0, limit);
}

export function getTodayTasks(tasks: Task[], baseDate = new Date()) {
  return tasks.filter((task) => task.status !== "done" && task.status !== "skipped" && isSameDay(task.due_date, baseDate));
}

export function getTomorrowTasks(tasks: Task[], baseDate = new Date()) {
  const tomorrow = addDays(baseDate, 1);
  return tasks.filter((task) => {
    if (task.status === "done" || task.status === "skipped") return false;
    return task.due_date ? isOnOrBefore(task.due_date, tomorrow) : false;
  });
}

export function getOverdueTasks(tasks: Task[], baseDate = new Date()) {
  return tasks.filter((task) => task.status !== "done" && task.status !== "skipped" && isBeforeToday(task.due_date, baseDate));
}

export function getTodayMorningReminders(reminders: Reminder[], baseDate = new Date()) {
  const start = startOfDay(baseDate);
  start.setHours(6, 0, 0, 0);
  const end = startOfDay(baseDate);
  end.setHours(10, 0, 0, 0);

  return reminders.filter((reminder) => {
    if (reminder.status !== "active") return false;
    if (reminder.remind_type === "today_morning") {
      return reminder.remind_at ? isSameDay(reminder.remind_at, baseDate) : true;
    }
    return isDateTimeInRange(reminder.remind_at, start, end);
  });
}

export function getTodayReminders(reminders: Reminder[], baseDate = new Date()) {
  return reminders.filter((reminder) => {
    if (reminder.status !== "active") return false;
    if (reminder.remind_type === "today") {
      return reminder.remind_at ? isSameDay(reminder.remind_at, baseDate) : true;
    }
    return isDateTimeInRange(reminder.remind_at, startOfDay(baseDate), endOfDay(baseDate));
  });
}

export function getByTomorrowReminders(reminders: Reminder[], baseDate = new Date()) {
  const tomorrowEnd = endOfDay(addDays(baseDate, 1));
  return reminders.filter((reminder) => {
    if (reminder.status !== "active") return false;
    if (reminder.remind_type === "by_tomorrow" || reminder.remind_type === "tomorrow_morning") {
      return reminder.remind_at ? new Date(reminder.remind_at) <= tomorrowEnd : true;
    }
    if (!reminder.remind_at) return false;
    return new Date(reminder.remind_at) <= tomorrowEnd;
  });
}

export function buildDashboardActionItems({
  companies,
  tasks,
  reminders,
  target,
  baseDate = new Date(),
}: {
  companies: Company[];
  tasks: Task[];
  reminders: Reminder[];
  target: "today_morning" | "today" | "by_tomorrow";
  baseDate?: Date;
}) {
  const companyById = new Map(companies.map((company) => [company.id, company]));
  const activeCompanies = filterActiveCompanies(companies);
  const items: DashboardActionItem[] = [];

  const targetTasks = target === "today" ? getTodayTasks(tasks, baseDate) : target === "by_tomorrow" ? getTomorrowTasks(tasks, baseDate) : [];
  const targetReminders =
    target === "today_morning"
      ? getTodayMorningReminders(reminders, baseDate)
      : target === "today"
        ? getTodayReminders(reminders, baseDate)
        : getByTomorrowReminders(reminders, baseDate);

  targetTasks.forEach((task) => {
    const company = task.company_id ? companyById.get(task.company_id) : null;
    if (company && isClosedCompany(company)) return;
    items.push({
      id: task.id,
      kind: "task",
      title: task.title,
      companyId: task.company_id,
      companyName: company?.name ?? null,
      dueAt: task.due_date,
      priority: task.priority,
      status: task.status,
      href: task.company_id ? `/companies/${task.company_id}` : "/tasks",
    });
  });

  targetReminders.forEach((reminder) => {
    const company = reminder.company_id ? companyById.get(reminder.company_id) : null;
    if (company && isClosedCompany(company)) return;
    items.push({
      id: reminder.id,
      kind: "reminder",
      title: reminder.title,
      companyId: reminder.company_id,
      companyName: company?.name ?? null,
      dueAt: reminder.remind_at,
      priority: null,
      status: reminder.status,
      href: reminder.company_id ? `/companies/${reminder.company_id}` : "/dashboard",
    });
  });

  if (target === "today" || target === "by_tomorrow") {
    activeCompanies.forEach((company) => {
      const nextActionDays = getDaysUntil(company.next_action_due_date, baseDate);
      const deadlineDays = getDaysUntil(company.deadline_at, baseDate);

      if (nextActionDays !== null && nextActionDays >= 0 && nextActionDays <= (target === "today" ? 0 : 1)) {
        items.push({
          id: `${company.id}-next-action`,
          kind: "company_next_action",
          title: "NEXTアクションを進める",
          companyId: company.id,
          companyName: company.name,
          dueAt: company.next_action_due_date,
          priority: company.next_action_priority,
          status: company.next_action_status,
          href: `/companies/${company.id}`,
        });
      }

      if (deadlineDays !== null && deadlineDays >= 0 && deadlineDays <= (target === "today" ? 0 : 1)) {
        items.push({
          id: `${company.id}-deadline`,
          kind: "company_deadline",
          title: "応募・選考締切を確認する",
          companyId: company.id,
          companyName: company.name,
          dueAt: company.deadline_at,
          priority: company.priority,
          status: company.selection_status,
          href: `/companies/${company.id}`,
        });
      }
    });
  }

  return items.sort((a, b) => {
    const aTime = a.dueAt ? new Date(a.dueAt).getTime() : Number.MAX_SAFE_INTEGER;
    const bTime = b.dueAt ? new Date(b.dueAt).getTime() : Number.MAX_SAFE_INTEGER;
    return aTime - bTime;
  });
}
