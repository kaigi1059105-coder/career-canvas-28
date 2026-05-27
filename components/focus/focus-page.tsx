"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, CalendarClock, CheckCircle2, ClipboardCheck, RefreshCw, Sunrise, Target } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { StatusBadge } from "@/components/badges/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { APPLICATION_DECISION } from "@/lib/constants";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { buildApplicationPortfolio } from "@/lib/utils/application-portfolio";
import { buildDailyFocusItems, buildInterviewPrepFocus, type DailyFocusItem, type InterviewPrepFocus } from "@/lib/utils/daily-focus";
import { formatDateJa } from "@/lib/utils/date";
import { calculateDeadlineRisk } from "@/lib/utils/deadline-risk";
import { calculatePriorityScore } from "@/lib/utils/priority-score";
import type { Company } from "@/types/company";
import type { Reminder } from "@/types/reminder";
import type { InterviewChecklist, SelectionEvent } from "@/types/strategy";
import type { Task } from "@/types/task";

export function FocusPage() {
  const router = useRouter();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [selectionEvents, setSelectionEvents] = useState<SelectionEvent[]>([]);
  const [checklists, setChecklists] = useState<InterviewChecklist[]>([]);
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

    const [companiesResult, tasksResult, remindersResult, eventsResult, checklistsResult] = await Promise.all([
      supabase.from("companies").select("*").eq("user_id", user.id).order("deadline_at", { ascending: true }),
      supabase.from("tasks").select("*").eq("user_id", user.id).order("due_date", { ascending: true }),
      supabase.from("reminders").select("*").eq("user_id", user.id).order("remind_at", { ascending: true }),
      supabase.from("selection_events").select("*").eq("user_id", user.id).order("event_date", { ascending: true }),
      supabase.from("interview_checklists").select("*").eq("user_id", user.id),
    ]);

    if (companiesResult.error || tasksResult.error || remindersResult.error || eventsResult.error || checklistsResult.error) {
      toast.error("今日の優先対応の取得に失敗しました");
    }

    setCompanies(companiesResult.data ?? []);
    setTasks(tasksResult.data ?? []);
    setReminders(remindersResult.data ?? []);
    setSelectionEvents(eventsResult.data ?? []);
    setChecklists(checklistsResult.data ?? []);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const focus = useMemo(() => {
    const focusItems = buildDailyFocusItems({ companies, tasks, reminders });
    const interviewPrep = buildInterviewPrepFocus({ companies, selectionEvents, checklists });
    const portfolio = buildApplicationPortfolio(companies);
    const decisionGroups = APPLICATION_DECISION.map((decision) => ({
      decision,
      companies: companies
        .filter((company) => company.application_decision === decision.value)
        .sort((a, b) => calculatePriorityScore(b) - calculatePriorityScore(a)),
    }));

    return {
      focusItems,
      interviewPrep,
      portfolio,
      decisionGroups,
    };
  }, [checklists, companies, reminders, selectionEvents, tasks]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full rounded-3xl" />
        <Skeleton className="h-72 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {configError ? (
        <Card className="border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Supabase環境変数が未設定です。`.env.local` を確認してください。
        </Card>
      ) : null}

      <Card className="overflow-hidden bg-gradient-to-br from-white to-slate-50 p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Sunrise className="h-5 w-5 text-blue-700" />
              <p className="text-sm font-medium text-blue-700">Morning Focus</p>
            </div>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">今日の優先対応</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              締切、NEXTアクション、タスク、リマインド、応募判断をまとめて、今日触るべき順に並べます。
            </p>
          </div>
          <Button onClick={fetchData} variant="outline">
            <RefreshCw className="h-4 w-4" />
            更新
          </Button>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-slate-950">最優先リスト</h3>
              <p className="mt-1 text-sm text-slate-500">上から順に片付ければ大丈夫です。</p>
            </div>
            <Badge tone={focus.focusItems.length > 0 ? "red" : "blue"}>{focus.focusItems.length}件</Badge>
          </div>

          <div className="mt-4 space-y-3">
            {focus.focusItems.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">今日すぐ対応すべきものはありません。</div>
            ) : (
              focus.focusItems.slice(0, 10).map((item) => <FocusItemRow item={item} key={item.id} />)
            )}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-slate-950">応募ポートフォリオ警告</h3>
              <p className="mt-1 text-sm text-slate-500">応募バランスの偏りを確認します。</p>
            </div>
            <Target className="h-5 w-5 text-blue-700" />
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <MiniCount label="本命" value={focus.portfolio.buckets.favorite} />
            <MiniCount label="チャレンジ" value={focus.portfolio.buckets.challenge} />
            <MiniCount label="妥当" value={focus.portfolio.buckets.reasonable} />
            <MiniCount label="安全" value={focus.portfolio.buckets.safe} />
            <MiniCount label="練習" value={focus.portfolio.buckets.practice} />
            <MiniCount label="不明" value={focus.portfolio.buckets.unknown} />
          </div>

          <div className="mt-4 space-y-2">
            {focus.portfolio.alerts.length === 0 ? (
              <p className="rounded-2xl bg-slate-50 p-3 text-sm text-slate-500">大きな偏りはありません。</p>
            ) : (
              focus.portfolio.alerts.map((alert) => (
                <p className="rounded-2xl bg-amber-50 px-3 py-2 text-sm text-amber-900" key={alert}>
                  {alert}
                </p>
              ))
            )}
          </div>
        </Card>
      </div>

      <Card className="p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-blue-700" />
              <h3 className="text-lg font-semibold text-slate-950">面接直前モード</h3>
            </div>
            <p className="mt-1 text-sm text-slate-500">3日以内の面接/GD予定と、未完了のチェック項目を表示します。</p>
          </div>
          <Badge tone={focus.interviewPrep.length > 0 ? "amber" : "slate"}>{focus.interviewPrep.length}件</Badge>
        </div>

        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {focus.interviewPrep.length === 0 ? (
            <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">直近3日以内の面接/GD予定はありません。</div>
          ) : (
            focus.interviewPrep.map((item) => <InterviewPrepCard item={item} key={`${item.company.id}-${item.eventDate ?? "status"}`} />)
          )}
        </div>
      </Card>

      <Card className="p-5">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-blue-700" />
          <h3 className="text-lg font-semibold text-slate-950">応募判断別に整理</h3>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-4">
          {focus.decisionGroups.map((group) => (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4" key={group.decision.value}>
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-semibold text-slate-950">{group.decision.label}</h4>
                <Badge tone={group.companies.length > 0 ? "blue" : "slate"}>{group.companies.length}件</Badge>
              </div>
              <div className="mt-3 space-y-2">
                {group.companies.slice(0, 5).map((company) => (
                  <Link
                    className="block rounded-xl bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm transition hover:text-blue-700"
                    href={`/companies/${company.id}`}
                    key={company.id}
                  >
                    {company.name}
                  </Link>
                ))}
                {group.companies.length === 0 ? <p className="text-sm text-slate-500">該当なし</p> : null}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function FocusItemRow({ item }: { item: DailyFocusItem }) {
  return (
    <Link className="block rounded-2xl border border-slate-200 p-4 transition hover:bg-slate-50" href={item.href}>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <FocusKindBadge item={item} />
            <p className="font-semibold text-slate-950">{item.title}</p>
          </div>
          <p className="mt-2 text-sm leading-6 text-slate-500">{item.detail}</p>
          {item.companyName ? <p className="mt-1 text-xs text-slate-400">{item.companyName}</p> : null}
        </div>
        <div className="flex shrink-0 items-center gap-2 text-sm text-slate-600">
          <CalendarClock className="h-4 w-4 text-slate-400" />
          <span>{formatDateJa(item.dueDate)}</span>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </div>
      </div>
    </Link>
  );
}

function FocusKindBadge({ item }: { item: DailyFocusItem }) {
  const label = {
    deadline: "締切",
    next_action: "NEXT",
    task: "タスク",
    reminder: "リマインド",
    waiting: "返信待ち",
    decision: "応募判断",
  }[item.kind];

  return <Badge tone={item.tone}>{label}</Badge>;
}

function InterviewPrepCard({ item }: { item: InterviewPrepFocus }) {
  const readiness = Math.round((item.checkedCount / item.totalCount) * 100);
  const risk = calculateDeadlineRisk(item.company);

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link className="font-semibold text-slate-950 transition hover:text-blue-700" href={`/companies/${item.company.id}`}>
            {item.company.name}
          </Link>
          <p className="mt-1 text-sm text-slate-500">
            {item.eventTitle} / {formatDateJa(item.eventDate)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusBadge status={item.company.selection_status} />
          <Badge tone={readiness >= 80 ? "emerald" : readiness >= 50 ? "amber" : "red"}>{readiness}%</Badge>
          <Badge tone={risk.level === "red" ? "red" : risk.level === "orange" ? "amber" : "blue"}>危険度 {risk.label}</Badge>
        </div>
      </div>
      <div className="mt-4">
        <p className="text-sm font-medium text-slate-900">残り確認項目</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {item.missingLabels.slice(0, 4).map((label) => (
            <Badge key={label} tone="slate">
              {label}
            </Badge>
          ))}
          {item.missingLabels.length === 0 ? <Badge tone="emerald">準備完了</Badge> : null}
        </div>
      </div>
      <Button asChild className="mt-4" size="sm" variant="outline">
        <Link href={`/companies/${item.company.id}`}>キャンバスを開く</Link>
      </Button>
    </article>
  );
}

function MiniCount({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-semibold text-slate-950">{value}</p>
    </div>
  );
}
