import Link from "next/link";
import { Bell, CalendarClock, CheckSquare, MoveRight } from "lucide-react";

import { GoogleCalendarButton } from "@/components/calendar/google-calendar-button";
import { IcsDownloadButton } from "@/components/calendar/ics-download-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateJa } from "@/lib/utils/date";
import type { Company } from "@/types/company";
import type { Reminder } from "@/types/reminder";
import type { Task } from "@/types/task";

type CalendarEvent = {
  id: string;
  type: "deadline" | "next_action" | "task" | "reminder";
  title: string;
  date: string | null;
  companyId: string | null;
  companyName: string | null;
};

const eventTone: Record<CalendarEvent["type"], "slate" | "blue" | "emerald" | "amber" | "red" | "violet"> = {
  deadline: "red",
  next_action: "blue",
  task: "emerald",
  reminder: "amber",
};

const eventLabel: Record<CalendarEvent["type"], string> = {
  deadline: "締切",
  next_action: "NEXT",
  task: "タスク",
  reminder: "リマインド",
};

export function CalendarListView({
  companies,
  tasks,
  reminders,
}: {
  companies: Company[];
  tasks: Task[];
  reminders: Reminder[];
}) {
  const companyById = new Map(companies.map((company) => [company.id, company]));
  const events: CalendarEvent[] = [
    ...companies
      .filter((company) => company.deadline_at)
      .map((company) => ({
        id: `${company.id}-deadline`,
        type: "deadline" as const,
        title: "応募・選考締切",
        date: company.deadline_at,
        companyId: company.id,
        companyName: company.name,
      })),
    ...companies
      .filter((company) => company.next_action_due_date)
      .map((company) => ({
        id: `${company.id}-next-action`,
        type: "next_action" as const,
        title: "NEXTアクション期限",
        date: company.next_action_due_date,
        companyId: company.id,
        companyName: company.name,
      })),
    ...tasks
      .filter((task) => task.due_date)
      .map((task) => {
        const company = task.company_id ? companyById.get(task.company_id) : null;
        return {
          id: task.id,
          type: "task" as const,
          title: task.title,
          date: task.due_date,
          companyId: task.company_id,
          companyName: company?.name ?? null,
        };
      }),
    ...reminders
      .filter((reminder) => reminder.status === "active" && reminder.remind_at)
      .map((reminder) => {
        const company = reminder.company_id ? companyById.get(reminder.company_id) : null;
        return {
          id: reminder.id,
          type: "reminder" as const,
          title: reminder.title,
          date: reminder.remind_at,
          companyId: reminder.company_id,
          companyName: company?.name ?? null,
        };
      }),
  ].sort((a, b) => {
    const aTime = a.date ? new Date(a.date).getTime() : Number.MAX_SAFE_INTEGER;
    const bTime = b.date ? new Date(b.date).getTime() : Number.MAX_SAFE_INTEGER;
    return aTime - bTime;
  });

  if (events.length === 0) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">表示する予定はありません。</div>;
  }

  return (
    <div className="space-y-3">
      {events.map((event) => (
        <article
          className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:bg-slate-50"
          key={event.id}
        >
          <div className="flex min-w-0 items-start gap-3">
            <EventIcon type={event.type} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={eventTone[event.type]}>{eventLabel[event.type]}</Badge>
                <span className="text-sm text-muted-foreground">{formatDateJa(event.date)}</span>
              </div>
              <p className="mt-2 font-semibold text-slate-950">{event.title}</p>
              {event.companyName ? <p className="mt-1 text-sm text-muted-foreground">{event.companyName}</p> : null}
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            <GoogleCalendarButton
              date={event.date}
              details={event.companyName ? `${event.companyName} / ${eventLabel[event.type]}` : eventLabel[event.type]}
              title={event.companyName ? `${event.companyName}: ${event.title}` : event.title}
            />
            <IcsDownloadButton
              date={event.date}
              details={event.companyName ? `${event.companyName} / ${eventLabel[event.type]}` : eventLabel[event.type]}
              title={event.companyName ? `${event.companyName}: ${event.title}` : event.title}
            />
            <Button asChild size="sm" variant="ghost">
              <Link href={event.companyId ? `/companies/${event.companyId}` : "/tasks"}>
                詳細
                <MoveRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </article>
      ))}
    </div>
  );
}

function EventIcon({ type }: { type: CalendarEvent["type"] }) {
  const className = "mt-1 h-4 w-4 shrink-0 text-blue-700";
  if (type === "task") return <CheckSquare className={className} />;
  if (type === "reminder") return <Bell className={className} />;
  return <CalendarClock className={className} />;
}
