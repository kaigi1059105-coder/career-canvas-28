"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { TaskList } from "@/components/tasks/task-list";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { PRIORITY, TASK_STATUS, type Priority, type TaskStatus } from "@/lib/constants";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { getOverdueTasks, getTodayTasks, getTomorrowTasks } from "@/lib/utils/dashboard-filters";
import { isWithinDays } from "@/lib/utils/date";
import type { Company } from "@/types/company";
import type { Task } from "@/types/task";

type TaskFilter = "today" | "by_tomorrow" | "this_week" | "overdue" | "done" | "all";

const filters: { value: TaskFilter; label: string }[] = [
  { value: "today", label: "今日" },
  { value: "by_tomorrow", label: "明日まで" },
  { value: "this_week", label: "今週" },
  { value: "overdue", label: "期限切れ" },
  { value: "done", label: "完了済み" },
  { value: "all", label: "すべて" },
];

export function TaskPageClient() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<TaskFilter>("today");
  const [title, setTitle] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<Priority | "">("medium");
  const [status, setStatus] = useState<TaskStatus>("not_started");
  const [memo, setMemo] = useState("");
  const [saving, setSaving] = useState(false);
  const [configError, setConfigError] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);

    if (!isSupabaseConfigured) {
      setConfigError(true);
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      router.replace("/login");
      setLoading(false);
      return;
    }

    setUserId(user.id);

    const [companiesResult, tasksResult] = await Promise.all([
      supabase.from("companies").select("*").eq("user_id", user.id).order("name", { ascending: true }),
      supabase.from("tasks").select("*").eq("user_id", user.id).order("due_date", { ascending: true }),
    ]);

    if (companiesResult.error || tasksResult.error) {
      toast.error("タスク情報の取得に失敗しました");
    }

    setCompanies(companiesResult.data ?? []);
    setTasks(tasksResult.data ?? []);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const filteredTasks = useMemo(() => {
    if (filter === "today") return getTodayTasks(tasks);
    if (filter === "by_tomorrow") return getTomorrowTasks(tasks);
    if (filter === "this_week") {
      return tasks.filter((task) => task.status !== "done" && task.status !== "skipped" && isWithinDays(task.due_date, 7));
    }
    if (filter === "overdue") return getOverdueTasks(tasks);
    if (filter === "done") return tasks.filter((task) => task.status === "done");
    return tasks;
  }, [filter, tasks]);

  async function handleCreateTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!userId || !title.trim()) return;

    setSaving(true);
    const supabase = createClient();
    const { error } = await supabase.from("tasks").insert({
      user_id: userId,
      company_id: companyId || null,
      title: title.trim(),
      due_date: dueDate || null,
      priority: priority || null,
      status,
      memo: memo.trim() || null,
    });
    setSaving(false);

    if (error) {
      toast.error("タスクの追加に失敗しました");
      return;
    }

    toast.success("タスクを追加しました");
    setTitle("");
    setCompanyId("");
    setDueDate("");
    setPriority("medium");
    setStatus("not_started");
    setMemo("");
    await fetchData();
  }

  async function handleCompleteTask(task: Task) {
    if (!userId) return;
    const supabase = createClient();
    const { error } = await supabase.from("tasks").update({ status: "done" }).eq("id", task.id).eq("user_id", userId);

    if (error) {
      toast.error("タスクの更新に失敗しました");
      return;
    }

    toast.success("タスクを完了しました");
    await fetchData();
  }

  if (loading) {
    return (
      <section className="mx-auto max-w-6xl space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-32 w-full" />
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <div>
        <p className="text-sm font-medium text-blue-700">Phase 2</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-normal text-slate-950">タスク管理</h2>
        <p className="mt-2 text-sm text-muted-foreground">企業に紐づく作業を、今日・明日まで・今週・期限切れで絞り込めます。</p>
      </div>

      {configError ? (
        <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Supabase環境変数が未設定です。タスク管理を使うには `.env.local` を設定してください。
        </div>
      ) : null}

      <form className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" onSubmit={handleCreateTask}>
        <div className="flex items-center gap-2">
          <Plus className="h-4 w-4 text-blue-700" />
          <h3 className="font-semibold">タスクを追加</h3>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="task-title">タスク名</Label>
            <Input
              disabled={saving}
              id="task-title"
              onChange={(event) => setTitle(event.target.value)}
              placeholder="例：ES下書きを作る"
              value={title}
            />
          </div>
          <div className="grid gap-2">
            <Label>企業</Label>
            <select
              className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm shadow-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
              disabled={saving}
              onChange={(event) => setCompanyId(event.target.value)}
              value={companyId}
            >
              <option value="">企業なし</option>
              {companies.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="task-due-date">期限</Label>
            <Input disabled={saving} id="task-due-date" onChange={(event) => setDueDate(event.target.value)} type="date" value={dueDate} />
          </div>
          <div className="grid gap-2">
            <Label>優先度</Label>
            <Select
              disabled={saving}
              onChange={(event) => setPriority(event.target.value as Priority | "")}
              options={PRIORITY}
              value={priority}
            />
          </div>
          <div className="grid gap-2">
            <Label>ステータス</Label>
            <Select
              disabled={saving}
              onChange={(event) => setStatus((event.target.value || "not_started") as TaskStatus)}
              options={TASK_STATUS}
              value={status}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="task-memo">メモ</Label>
            <Textarea disabled={saving} id="task-memo" onChange={(event) => setMemo(event.target.value)} value={memo} />
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <Button disabled={saving || !title.trim()} type="submit">
            {saving ? "追加中..." : "追加する"}
          </Button>
        </div>
      </form>

      <div className="flex flex-wrap gap-2">
        {filters.map((item) => (
          <Button
            key={item.value}
            onClick={() => setFilter(item.value)}
            size="sm"
            type="button"
            variant={filter === item.value ? "secondary" : "outline"}
          >
            {item.label}
          </Button>
        ))}
      </div>

      <TaskList companies={companies} onComplete={handleCompleteTask} tasks={filteredTasks} />
    </section>
  );
}
