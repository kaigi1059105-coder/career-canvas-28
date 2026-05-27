import { TaskItem } from "@/components/tasks/task-item";
import type { Company } from "@/types/company";
import type { Task } from "@/types/task";

export function TaskList({
  tasks,
  companies,
  onComplete,
  emptyText = "表示するタスクがありません。",
}: {
  tasks: Task[];
  companies: Company[];
  onComplete?: (task: Task) => void;
  emptyText?: string;
}) {
  const companyById = new Map(companies.map((company) => [company.id, company]));

  if (tasks.length === 0) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">{emptyText}</div>;
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <TaskItem
          company={task.company_id ? companyById.get(task.company_id) ?? null : null}
          key={task.id}
          onComplete={onComplete}
          task={task}
        />
      ))}
    </div>
  );
}
