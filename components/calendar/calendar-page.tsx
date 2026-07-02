"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { CalendarListView } from "@/components/calendar/calendar-list-view";
import { ExternalCalendarPanel } from "@/components/calendar/external-calendar-panel";
import { Skeleton } from "@/components/ui/skeleton";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Company } from "@/types/company";
import type { Reminder } from "@/types/reminder";
import type { Task } from "@/types/task";

export function CalendarPageClient() {
  const router = useRouter();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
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

    const [companiesResult, tasksResult, remindersResult] = await Promise.all([
      supabase.from("companies").select("*").eq("user_id", user.id).order("deadline_at", { ascending: true }),
      supabase.from("tasks").select("*").eq("user_id", user.id).order("due_date", { ascending: true }),
      supabase.from("reminders").select("*").eq("user_id", user.id).order("remind_at", { ascending: true }),
    ]);

    if (companiesResult.error || tasksResult.error || remindersResult.error) {
      toast.error("締切リストの取得に失敗しました");
    }

    setCompanies(companiesResult.data ?? []);
    setTasks(tasksResult.data ?? []);
    setReminders(remindersResult.data ?? []);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <section className="mx-auto max-w-6xl space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <div>
        <p className="text-sm font-medium text-primary">Deadlines</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-normal text-slate-950">締切リスト</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          本格的な月表示は後回しにし、締切・NEXTアクション・タスク・リマインドを日付順で表示します。
        </p>
      </div>
      {configError ? (
        <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Supabase環境変数が未設定です。締切リストを使うには `.env.local` を設定してください。
        </div>
      ) : null}
      <ExternalCalendarPanel />
      <CalendarListView companies={companies} reminders={reminders} tasks={tasks} />
    </section>
  );
}
