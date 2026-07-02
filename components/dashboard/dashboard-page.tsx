"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, Bell, Building2, CalendarClock, CheckCircle2, Gauge, Plus, Sunrise, Target } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { DeadlineCard } from "@/components/dashboard/deadline-card";
import { WelcomeGuide } from "@/components/onboarding/welcome-guide";
import { DashboardCard } from "@/components/dashboard/dashboard-card";
import { ReminderManager, type ReminderInput } from "@/components/dashboard/reminder-manager";
import { TodayTaskCard } from "@/components/dashboard/today-task-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { buildApplicationPortfolio } from "@/lib/utils/application-portfolio";
import {
  buildDashboardActionItems,
  getCompaniesWithDeadlineWithin,
  getCompaniesWithoutNextAction,
  getHighPriorityCompanies,
  getResultWaitingStaleCompanies,
  getUntouchedCompanies,
} from "@/lib/utils/dashboard-filters";
import { buildDailyFocusItems } from "@/lib/utils/daily-focus";
import { getHighDeadlineRiskCompanies } from "@/lib/utils/deadline-risk";
import { calculatePriorityScore } from "@/lib/utils/priority-score";
import { filterActiveCompanies } from "@/lib/utils/company-status";
import type { Company } from "@/types/company";
import type { Reminder } from "@/types/reminder";
import type { Task } from "@/types/task";

export function DashboardPageClient() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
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

    setUserId(user.id);

    const [companiesResult, tasksResult, remindersResult] = await Promise.all([
      supabase.from("companies").select("*").eq("user_id", user.id).order("deadline_at", { ascending: true }),
      supabase.from("tasks").select("*").eq("user_id", user.id).order("due_date", { ascending: true }),
      supabase.from("reminders").select("*").eq("user_id", user.id).order("remind_at", { ascending: true }),
    ]);

    if (companiesResult.error || tasksResult.error || remindersResult.error) {
      toast.error("ダッシュボードの取得に失敗しました");
    }

    setCompanies(companiesResult.data ?? []);
    setTasks(tasksResult.data ?? []);
    setReminders(remindersResult.data ?? []);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const dashboard = useMemo(() => {
    const activeCompanies = filterActiveCompanies(companies);
    const todayMorning = buildDashboardActionItems({ companies: activeCompanies, tasks, reminders, target: "today_morning" });
    const today = buildDashboardActionItems({ companies: activeCompanies, tasks, reminders, target: "today" });
    const byTomorrow = buildDashboardActionItems({ companies: activeCompanies, tasks, reminders, target: "by_tomorrow" });
    const deadlineSoon = getCompaniesWithDeadlineWithin(activeCompanies, 7);
    const untouched = getUntouchedCompanies(activeCompanies);
    const withoutNextAction = getCompaniesWithoutNextAction(activeCompanies);
    const resultWaitingStale = getResultWaitingStaleCompanies(activeCompanies);
    const highPriority = getHighPriorityCompanies(activeCompanies, 5);
    const highDeadlineRisk = getHighDeadlineRiskCompanies(activeCompanies, 6);
    const dailyFocusItems = buildDailyFocusItems({ companies, tasks, reminders }).slice(0, 4);
    const portfolio = buildApplicationPortfolio(companies);
    const selected = activeCompanies.filter((company) => !["not_applied"].includes(company.selection_status));
    const notApplied = activeCompanies.filter((company) => company.selection_status === "not_applied");

    return {
      todayMorning,
      today,
      byTomorrow,
      deadlineSoon,
      untouched,
      withoutNextAction,
      resultWaitingStale,
      highPriority,
      highDeadlineRisk,
      dailyFocusItems,
      portfolio,
      selected,
      notApplied,
      closedCount: companies.length - activeCompanies.length,
    };
  }, [companies, tasks, reminders]);

  async function handleCreateReminder(input: ReminderInput) {
    if (!userId) return;
    const supabase = createClient();
    const { error } = await supabase.from("reminders").insert({
      user_id: userId,
      company_id: input.company_id,
      task_id: null,
      title: input.title,
      remind_type: input.remind_type,
      remind_at: input.remind_at,
      status: "active",
      memo: input.memo,
    });

    if (error) {
      toast.error("リマインドの追加に失敗しました");
      return;
    }

    toast.success("リマインドを追加しました");
    await fetchData();
  }

  async function handleCompleteReminder(reminder: Reminder) {
    if (!userId) return;
    const supabase = createClient();
    const { error } = await supabase.from("reminders").update({ status: "done" }).eq("id", reminder.id).eq("user_id", userId);

    if (error) {
      toast.error("リマインドの更新に失敗しました");
      return;
    }

    toast.success("リマインドを完了しました");
    await fetchData();
  }

  if (loading) {
    return (
      <section className="space-y-5">
        <Skeleton className="h-36 w-full rounded-3xl" />
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-56 w-full rounded-2xl" />
          <Skeleton className="h-56 w-full rounded-2xl" />
          <Skeleton className="h-56 w-full rounded-2xl" />
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-medium text-primary">Dashboard</p>
          <h2 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">今日の次アクションを迷わない</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            締切、タスク、リマインド、放置企業をまとめて見て、今日やることだけに集中できます。
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/focus">
              <Sunrise className="h-4 w-4" />
              今日の優先対応
            </Link>
          </Button>
          <Button asChild>
            <Link href="/companies">
              <Plus className="h-4 w-4" />
              企業を追加
            </Link>
          </Button>
        </div>
      </div>

      {configError ? (
        <Card className="border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Supabase環境変数が未設定です。ログイン後のダッシュボード確認には `.env.local` が必要です。
        </Card>
      ) : null}

      {companies.length === 0 && !configError ? <WelcomeGuide /> : null}

      <Card className="overflow-hidden border-indigo-100 bg-gradient-to-br from-white to-indigo-50/60 p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Sunrise className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold text-slate-950">今日これだけやればいい</h3>
            </div>
            <p className="mt-1 text-sm text-slate-500">危険度、志望度、NEXT期限、放置日数から上位だけ表示しています。</p>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link href="/focus">全部見る</Link>
          </Button>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {dashboard.dailyFocusItems.length === 0 ? (
            <p className="rounded-2xl bg-white/80 p-4 text-sm text-slate-500 md:col-span-2 xl:col-span-4">
              今日すぐ対応すべきものはありません。
            </p>
          ) : (
            dashboard.dailyFocusItems.map((item) => (
              <Link className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:shadow-pop" href={item.href} key={item.id}>
                <Badge tone={item.tone}>{item.kind}</Badge>
                <p className="mt-3 font-semibold text-slate-950">{item.title}</p>
                <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-500">{item.detail}</p>
              </Link>
            ))
          )}
        </div>
      </Card>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        <DashboardCard description="選考中の企業数" icon={Building2} title="選考中" value={dashboard.selected.length} />
        <DashboardCard description="まだ応募していない企業" icon={Target} title="未応募" value={dashboard.notApplied.length} />
        <DashboardCard description="締切7日以内" icon={CalendarClock} title="危ない締切" value={dashboard.deadlineSoon.length} />
        <DashboardCard description="NEXTアクション未設定" icon={AlertTriangle} title="迷子企業" value={dashboard.withoutNextAction.length} />
        <DashboardCard description="7日以上更新なし" icon={Bell} title="放置企業" value={dashboard.untouched.length} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_0.9fr]">
        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-slate-950">応募ポートフォリオ</h3>
              <p className="mt-1 text-sm text-slate-500">本命、チャレンジ、妥当、安全、練習の偏りを確認します。</p>
            </div>
            <Target className="h-5 w-5 text-primary" />
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            <MiniStat label="本命" value={dashboard.portfolio.buckets.favorite} />
            <MiniStat label="チャレンジ" value={dashboard.portfolio.buckets.challenge} />
            <MiniStat label="妥当" value={dashboard.portfolio.buckets.reasonable} />
            <MiniStat label="安全" value={dashboard.portfolio.buckets.safe} />
            <MiniStat label="練習" value={dashboard.portfolio.buckets.practice} />
            <MiniStat label="不明" value={dashboard.portfolio.buckets.unknown} />
            <MiniStat label="終了済み" value={dashboard.portfolio.buckets.closed} />
          </div>
          {dashboard.portfolio.alerts.length > 0 ? (
            <div className="mt-4 space-y-2">
              {dashboard.portfolio.alerts.map((alert) => (
                <p className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900" key={alert}>
                  {alert}
                </p>
              ))}
            </div>
          ) : null}
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-slate-950">締切危険度が高い企業</h3>
              <p className="mt-1 text-sm text-slate-500">赤・橙の企業を優先して表示します。</p>
            </div>
            <AlertTriangle className="h-5 w-5 text-red-600" />
          </div>
          <div className="mt-4 space-y-3">
            {dashboard.highDeadlineRisk.length === 0 ? (
              <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">危険度の高い企業はありません。</p>
            ) : (
              dashboard.highDeadlineRisk.map(({ company, risk }) => (
                <Link
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 p-3 text-sm transition hover:bg-slate-50"
                  href={`/companies/${company.id}`}
                  key={company.id}
                >
                  <div>
                    <p className="font-medium text-slate-950">{company.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{risk.reasons.slice(0, 2).join(" / ")}</p>
                  </div>
                  <Badge tone={risk.level === "red" ? "red" : "amber"}>危険度 {risk.label}</Badge>
                </Link>
              ))
            )}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <TodayTaskCard emptyText="朝に確認すべきリマインドはありません。" items={dashboard.todayMorning} title="今日の朝やること" />
        <TodayTaskCard emptyText="今日中のタスクはありません。" items={dashboard.today} title="今日中にやること" />
        <TodayTaskCard emptyText="明日までに必要な対応はありません。" items={dashboard.byTomorrow} title="明日までにやること" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-slate-950">優先度が高い企業</h3>
              <p className="mt-1 text-sm text-slate-500">志望度、締切、選考フェーズ、放置日数から自動計算しています。</p>
            </div>
            <Gauge className="h-5 w-5 text-primary" />
          </div>
          <div className="mt-4 space-y-3">
            {dashboard.highPriority.length === 0 ? (
              <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">企業がまだ登録されていません。</p>
            ) : (
              dashboard.highPriority.map((company) => (
                <Link
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 p-3 transition hover:bg-slate-50"
                  href={`/companies/${company.id}`}
                  key={company.id}
                >
                  <div>
                    <p className="font-medium text-slate-950">{company.name}</p>
                    <p className="mt-1 text-sm text-slate-500">{company.industry ?? "業界未設定"}</p>
                  </div>
                  <Badge tone={calculatePriorityScore(company) >= 70 ? "red" : "blue"}>{calculatePriorityScore(company)}</Badge>
                </Link>
              ))
            )}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-slate-950">放置アラート</h3>
              <p className="mt-1 text-sm text-slate-500">更新が止まっている企業を拾います。</p>
            </div>
            <AlertTriangle className="h-5 w-5 text-amber-700" />
          </div>
          <div className="mt-4 space-y-3">
            {[...dashboard.untouched, ...dashboard.resultWaitingStale]
              .filter((company, index, array) => array.findIndex((item) => item.id === company.id) === index)
              .slice(0, 8)
              .map((company) => (
                <Link
                  className="flex items-center justify-between rounded-2xl border border-slate-200 p-3 text-sm transition hover:bg-slate-50"
                  href={`/companies/${company.id}`}
                  key={company.id}
                >
                  <span className="font-medium text-slate-950">{company.name}</span>
                  <span className="text-amber-700">確認する</span>
                </Link>
              ))}
            {dashboard.untouched.length === 0 && dashboard.resultWaitingStale.length === 0 ? (
              <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">放置アラートはありません。</p>
            ) : null}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-slate-950">締切7日以内</h3>
              <p className="mt-1 text-sm text-slate-500">ES、Webテスト、応募締切を確認します。</p>
            </div>
            <CheckCircle2 className="h-5 w-5 text-emerald-700" />
          </div>
          <div className="mt-4 space-y-3">
            {dashboard.deadlineSoon.length === 0 ? (
              <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">直近7日以内の締切はありません。</p>
            ) : (
              dashboard.deadlineSoon.map((company) => <DeadlineCard company={company} key={company.id} />)
            )}
          </div>
        </Card>

        <ReminderManager companies={companies} onComplete={handleCompleteReminder} onCreate={handleCreateReminder} reminders={reminders} />
      </div>
    </section>
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-950">{value}</p>
    </div>
  );
}
