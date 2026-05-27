"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, CalendarClock, ExternalLink, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { DeadlineRiskBadge } from "@/components/badges/deadline-risk-badge";
import { DesireRankBadge } from "@/components/badges/desire-rank-badge";
import { PriorityBadge } from "@/components/badges/priority-badge";
import { StatusBadge } from "@/components/badges/status-badge";
import { GoogleCalendarButton } from "@/components/calendar/google-calendar-button";
import { CanvasSection } from "@/components/companies/canvas-section";
import { NextActionSelect } from "@/components/forms/next-action-select";
import { IndustryGuideCard } from "@/components/industry/industry-guide-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  APPLICATION_DECISION,
  DESIRE_RANK,
  INDUSTRIES,
  INTERN_TYPES,
  NEXT_ACTION_STATUS,
  NEXT_ACTION_TYPES,
  PASS_PROBABILITY,
  PRIORITY,
  SELECTION_DIFFICULTY,
  SELECTION_STATUS,
  getOptionLabel,
  type ApplicationDecision,
  type DesireRank,
  type InternType,
  type NextActionStatus,
  type PassProbability,
  type Priority,
  type SelectionDifficulty,
  type SelectionStatus,
} from "@/lib/constants";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { formatDateJa, getDaysUntil, toDateInputValue } from "@/lib/utils/date";
import { calculateDeadlineRisk } from "@/lib/utils/deadline-risk";
import { calculatePriorityScore } from "@/lib/utils/priority-score";
import { isClosedCompany, isClosedSelectionStatus } from "@/lib/utils/company-status";
import { isCompanyRulesConstraintError, latestDbRulesMigrationMessage } from "@/lib/utils/supabase-errors";
import type { Company, CompanyLink, CompanyLinkInsert, CompanyLinkUpdate, CompanyUpdate } from "@/types/company";

const CompanyAnalysisEditor = dynamic(
  () => import("@/components/editors/company-analysis-editor").then((mod) => mod.CompanyAnalysisEditor),
  { loading: () => <EditorSkeleton /> },
);
const StrategyNoteEditor = dynamic(
  () => import("@/components/editors/strategy-note-editor").then((mod) => mod.StrategyNoteEditor),
  { loading: () => <EditorSkeleton /> },
);
const ESQuestionEditor = dynamic(
  () => import("@/components/editors/es-question-editor").then((mod) => mod.ESQuestionEditor),
  { loading: () => <EditorSkeleton /> },
);
const InterviewPrepEditor = dynamic(
  () => import("@/components/editors/interview-prep-editor").then((mod) => mod.InterviewPrepEditor),
  { loading: () => <EditorSkeleton /> },
);
const InterviewChecklistEditor = dynamic(
  () => import("@/components/editors/interview-checklist-editor").then((mod) => mod.InterviewChecklistEditor),
  { loading: () => <EditorSkeleton /> },
);
const SelectionReviewEditor = dynamic(
  () => import("@/components/editors/selection-review-editor").then((mod) => mod.SelectionReviewEditor),
  { loading: () => <EditorSkeleton /> },
);
const WinStrategyEditor = dynamic(
  () => import("@/components/editors/win-strategy-editor").then((mod) => mod.WinStrategyEditor),
  { loading: () => <EditorSkeleton /> },
);
const EpisodeManager = dynamic(() => import("@/components/editors/episode-manager").then((mod) => mod.EpisodeManager), {
  loading: () => <EditorSkeleton />,
});

type CompanyCanvasProps = {
  companyId: string;
};

export function CompanyCanvas({ companyId }: CompanyCanvasProps) {
  const router = useRouter();
  const [company, setCompany] = useState<Company | null>(null);
  const [linkInfo, setLinkInfo] = useState<CompanyLink | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [tagsInput, setTagsInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingCompany, setSavingCompany] = useState(false);
  const [savingLinks, setSavingLinks] = useState(false);
  const [deletingCompany, setDeletingCompany] = useState(false);
  const [configError, setConfigError] = useState(false);

  const fetchCompany = useCallback(async () => {
    setLoading(true);

    if (!isSupabaseConfigured) {
      setConfigError(true);
      setCompany(null);
      setLinkInfo(null);
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      toast.error("ログインが必要です");
      router.replace("/login");
      setLoading(false);
      return;
    }

    setUserId(user.id);

    const { data: companyData, error: companyError } = await supabase
      .from("companies")
      .select("*")
      .eq("id", companyId)
      .eq("user_id", user.id)
      .single();

    if (companyError) {
      toast.error("企業情報の取得に失敗しました");
      setCompany(null);
      setLoading(false);
      return;
    }

    const { data: linksData, error: linksError } = await supabase
      .from("company_links")
      .select("*")
      .eq("company_id", companyId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (linksError) {
      toast.error("リンク情報の取得に失敗しました");
    }

    setCompany(companyData);
    setLinkInfo(linksData ?? createEmptyLinks(companyId, user.id));
    setTagsInput(companyData.tags.join(", "));
    setLoading(false);
  }, [companyId, router]);

  useEffect(() => {
    void fetchCompany();
  }, [fetchCompany]);

  const priorityScore = useMemo(() => (company ? calculatePriorityScore(company) : 0), [company]);
  const deadlineRisk = useMemo(() => (company ? calculateDeadlineRisk(company) : null), [company]);
  const closed = company ? isClosedCompany(company) : false;
  const daysUntilDeadline = getDaysUntil(company?.deadline_at);
  const nextActionLabel = getOptionLabel(NEXT_ACTION_TYPES, company?.next_action_type);

  function updateCompany<K extends keyof Company>(key: K, value: Company[K]) {
    setCompany((current) => (current ? { ...current, [key]: value } : current));
  }

  function handleSelectionStatusChange(status: SelectionStatus) {
    setCompany((current) => {
      if (!current) return current;
      if (!isClosedSelectionStatus(status)) {
        return { ...current, selection_status: status };
      }

      return {
        ...current,
        selection_status: status,
        next_action_type: "done",
        next_action_due_date: null,
        next_action_priority: null,
        next_action_status: "done",
      };
    });
  }

  function updateLinks<K extends keyof CompanyLink>(key: K, value: CompanyLink[K]) {
    setLinkInfo((current) => (current ? { ...current, [key]: value } : current));
  }

  async function saveCompany() {
    if (!company || !userId) return;

    setSavingCompany(true);
    const now = new Date().toISOString();
    const companyIsClosed = isClosedCompany(company);
    const payload: CompanyUpdate = {
      name: company.name.trim(),
      industry: normalizeText(company.industry),
      role: normalizeText(company.role),
      intern_type: company.intern_type,
      desire_rank: company.desire_rank,
      priority: company.priority,
      selection_status: company.selection_status,
      deadline_at: company.deadline_at,
      next_action_type: companyIsClosed ? "done" : company.next_action_type,
      next_action_due_date: companyIsClosed ? null : company.next_action_due_date,
      next_action_priority: companyIsClosed ? null : company.next_action_priority,
      next_action_status: companyIsClosed ? "done" : company.next_action_status,
      next_action_memo: normalizeText(company.next_action_memo),
      application_decision: company.application_decision ?? "info_needed",
      selection_difficulty: company.selection_difficulty ?? "unknown",
      pass_probability: company.pass_probability ?? "unknown",
      one_line_summary: normalizeText(company.one_line_summary),
      last_touched_at: now,
      tags: parseTags(tagsInput),
      memo: normalizeText(company.memo),
      updated_at: now,
    };

    const supabase = createClient();
    const { error } = await supabase.from("companies").update(payload).eq("id", company.id).eq("user_id", userId);
    setSavingCompany(false);

    if (error) {
      if (isCompanyRulesConstraintError(error)) {
        toast.error(latestDbRulesMigrationMessage);
        return;
      }
      toast.error("企業情報の保存に失敗しました");
      return;
    }

    toast.success("企業情報を保存しました");
    await fetchCompany();
  }

  async function saveLinks() {
    if (!company || !linkInfo || !userId) return;

    setSavingLinks(true);
    const payload: CompanyLinkInsert | CompanyLinkUpdate = {
      user_id: userId,
      company_id: company.id,
      company_url: normalizeText(linkInfo.company_url),
      recruit_url: normalizeText(linkInfo.recruit_url),
      summer_intern_url: normalizeText(linkInfo.summer_intern_url),
      mypage_url: normalizeText(linkInfo.mypage_url),
      mypage_login_id: normalizeText(linkInfo.mypage_login_id),
      registered_email: normalizeText(linkInfo.registered_email),
      memo: normalizeText(linkInfo.memo),
    };

    const supabase = createClient();
    const { error } = await supabase.from("company_links").upsert(payload as CompanyLinkInsert, { onConflict: "company_id" });
    setSavingLinks(false);

    if (error) {
      toast.error("リンク情報の保存に失敗しました");
      return;
    }

    toast.success("リンク情報を保存しました");
    await fetchCompany();
  }

  async function deleteCompany() {
    if (!company || !userId) return;

    const confirmed = window.confirm(`${company.name} を削除しますか？\n企業メモ、ES、レビュー、リンク情報なども削除されます。`);
    if (!confirmed) return;

    setDeletingCompany(true);
    const supabase = createClient();
    const { error } = await supabase.from("companies").delete().eq("id", company.id).eq("user_id", userId);
    setDeletingCompany(false);

    if (error) {
      toast.error("企業の削除に失敗しました");
      return;
    }

    toast.success("企業を削除しました");
    router.replace("/companies");
    router.refresh();
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-4">
        <Skeleton className="h-12 w-40 rounded-2xl" />
        <Skeleton className="h-52 w-full rounded-3xl" />
        <Skeleton className="h-80 w-full rounded-3xl" />
      </div>
    );
  }

  if (!company) {
    return (
      <section className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-xl font-semibold text-slate-950">{configError ? "Supabase設定が必要です" : "企業が見つかりません"}</h2>
        <p className="mt-2 text-sm text-slate-500">
          {configError ? "Supabase環境変数を設定してください。" : "一覧に戻って企業を選び直してください。"}
        </p>
        <Button asChild className="mt-5" variant="outline">
          <Link href="/companies">企業一覧へ戻る</Link>
        </Button>
      </section>
    );
  }

  return (
    <section>
      <div className="mb-3">
        <Button asChild variant="ghost">
          <Link href="/companies">
            <ArrowLeft className="h-4 w-4" />
            企業一覧へ戻る
          </Link>
        </Button>
      </div>

      <div className="rounded-3xl bg-slate-100/80 p-2 md:p-8">
        <div className="mx-auto max-w-5xl rounded-3xl bg-white p-4 shadow-canvas md:p-8">
          <div className="border-b border-slate-100 pb-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="text-sm font-medium text-blue-700">企業別キャンバス</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 md:text-4xl">{company.name}</h2>
                <p className="mt-2 text-sm text-slate-500">{[company.industry, company.role].filter(Boolean).join(" / ") || "業界・職種未設定"}</p>
                <p className="mt-4 max-w-2xl rounded-2xl bg-slate-50 px-4 py-3 text-sm font-medium leading-6 text-slate-800">
                  {company.one_line_summary || "この会社を一言でいうと、をここに残せます。面接前に一瞬で思い出すための欄です。"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 md:justify-end">
                <StatusBadge status={company.selection_status} />
                <DesireRankBadge desireRank={company.desire_rank} />
                <PriorityBadge priority={company.priority} />
                {!closed && deadlineRisk ? <DeadlineRiskBadge risk={deadlineRisk} /> : null}
                {!closed ? <Badge tone={priorityScore >= 70 ? "red" : priorityScore >= 45 ? "amber" : "blue"}>優先度 {priorityScore}</Badge> : <Badge tone="slate">終了済み</Badge>}
              </div>
            </div>

            {closed ? (
              <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-100 p-4 text-sm text-slate-700">
                <p className="font-semibold text-slate-900">この企業は終了済みです</p>
                <p className="mt-1 leading-6">締切やNEXTアクションは管理対象から外しています。ES・面接・勝ち筋メモは過去ログとして確認できます。</p>
              </div>
            ) : null}

            <div className="mt-5 grid gap-2 sm:grid-cols-2 md:grid-cols-3">
              <SummaryItem label="締切日" strong={!closed && daysUntilDeadline !== null && daysUntilDeadline <= 7} value={closed ? "終了済み" : formatDateJa(company.deadline_at)} />
              <SummaryItem label="NEXTアクション" value={closed ? "終了済み" : nextActionLabel} />
              <SummaryItem label="NEXT期限" value={closed ? "終了済み" : formatDateJa(company.next_action_due_date)} />
              <SummaryItem label="応募判断" value={getOptionLabel(APPLICATION_DECISION, company.application_decision)} />
              <SummaryItem label="選考難易度" value={getOptionLabel(SELECTION_DIFFICULTY, company.selection_difficulty)} />
              <SummaryItem label="通過見込み" value={getOptionLabel(PASS_PROBABILITY, company.pass_probability)} />
            </div>

            {!closed ? <div className="mt-4 grid gap-2 sm:flex sm:flex-wrap">
              <GoogleCalendarButton date={company.deadline_at} details={`${company.name} / 応募・選考締切`} title={`${company.name}: 応募・選考締切`} />
              <GoogleCalendarButton date={company.next_action_due_date} details={`${company.name} / ${nextActionLabel}`} title={`${company.name}: ${nextActionLabel}`} />
            </div> : null}

            <div className="mt-4 rounded-2xl border border-blue-100 bg-blue-50/60 p-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-xs font-medium text-blue-700">マイページ情報</p>
                  <div className="mt-2 grid gap-2 text-sm text-slate-700 md:grid-cols-3">
                    <p><span className="font-medium text-slate-950">ID: </span>{linkInfo?.mypage_login_id || "未入力"}</p>
                    <p><span className="font-medium text-slate-950">メール: </span>{linkInfo?.registered_email || "未入力"}</p>
                    <p><span className="font-medium text-slate-950">URL: </span>{linkInfo?.mypage_url ? "登録済み" : "未入力"}</p>
                  </div>
                </div>
                {linkInfo?.mypage_url ? (
                  <Button asChild size="sm" variant="outline">
                    <a href={linkInfo.mypage_url} rel="noreferrer" target="_blank">
                      <ExternalLink className="h-4 w-4" />
                      マイページを開く
                    </a>
                  </Button>
                ) : null}
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <CanvasSection description="企業の基本情報、選考ステータス、締切、NEXTアクションを管理します。" title="基本情報・締切管理">
              <div className="grid gap-3 md:grid-cols-2 md:gap-4">
                <Field label="企業名">
                  <Input onChange={(event) => updateCompany("name", event.target.value)} value={company.name} />
                </Field>
                <Field label="業界">
                  <Input
                    list="company-industries"
                    onChange={(event) => updateCompany("industry", event.target.value || null)}
                    placeholder="例: 人材 / SaaS / 買取再販"
                    value={company.industry ?? ""}
                  />
                  <datalist id="company-industries">
                    {INDUSTRIES.map((industry) => (
                      <option key={industry.value} value={industry.value} />
                    ))}
                  </datalist>
                </Field>
                <Field label="職種">
                  <Input onChange={(event) => updateCompany("role", event.target.value || null)} placeholder="例: 事業開発" value={company.role ?? ""} />
                </Field>
                <Field className="md:col-span-2" label="この会社を一言でいうと">
                  <Input
                    onChange={(event) => updateCompany("one_line_summary", event.target.value || null)}
                    placeholder="例: 採用市場の構造を変えるHRTech企業"
                    value={company.one_line_summary ?? ""}
                  />
                </Field>
                <div className="md:col-span-2">
                  <IndustryGuideCard industry={company.industry} />
                </div>
                <Field label="インターン種別">
                  <Select onChange={(event) => updateCompany("intern_type", (event.target.value || null) as InternType | null)} options={INTERN_TYPES} value={company.intern_type ?? ""} />
                </Field>
                <Field label="選考ステータス">
                  <Select onChange={(event) => handleSelectionStatusChange((event.target.value || "not_applied") as SelectionStatus)} options={SELECTION_STATUS} value={company.selection_status} />
                </Field>
                <Field label="志望度">
                  <Select onChange={(event) => updateCompany("desire_rank", (event.target.value || null) as DesireRank | null)} options={DESIRE_RANK} value={company.desire_rank ?? ""} />
                </Field>
                <Field label="応募優先度">
                  <Select onChange={(event) => updateCompany("priority", (event.target.value || null) as Priority | null)} options={PRIORITY} value={company.priority ?? ""} />
                </Field>
                <Field label="応募判断">
                  <Select onChange={(event) => updateCompany("application_decision", (event.target.value || "info_needed") as ApplicationDecision)} options={APPLICATION_DECISION} value={company.application_decision ?? "info_needed"} />
                </Field>
                <Field label="選考難易度">
                  <Select onChange={(event) => updateCompany("selection_difficulty", (event.target.value || "unknown") as SelectionDifficulty)} options={SELECTION_DIFFICULTY} value={company.selection_difficulty ?? "unknown"} />
                </Field>
                <Field label="通過見込み">
                  <Select onChange={(event) => updateCompany("pass_probability", (event.target.value || "unknown") as PassProbability)} options={PASS_PROBABILITY} value={company.pass_probability ?? "unknown"} />
                </Field>
                <Field label="締切日">
                  <Input onChange={(event) => updateCompany("deadline_at", event.target.value || null)} type="date" value={toDateInputValue(company.deadline_at)} />
                </Field>
                {closed ? (
                  <div className="md:col-span-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                    合格・不合格・辞退など選考終了の企業は、NEXTアクション管理から外しています。
                  </div>
                ) : (
                  <>
                <Field className="md:col-span-2" label="NEXTアクション">
                  <NextActionSelect onChange={(value) => updateCompany("next_action_type", value)} selectionStatus={company.selection_status} value={company.next_action_type} />
                </Field>
                <Field label="NEXT期限">
                  <Input onChange={(event) => updateCompany("next_action_due_date", event.target.value || null)} type="date" value={toDateInputValue(company.next_action_due_date)} />
                </Field>
                <Field label="NEXT優先度">
                  <Select onChange={(event) => updateCompany("next_action_priority", (event.target.value || null) as Priority | null)} options={PRIORITY} value={company.next_action_priority ?? ""} />
                </Field>
                <Field label="NEXT状態">
                  <Select onChange={(event) => updateCompany("next_action_status", (event.target.value || "not_started") as NextActionStatus)} options={NEXT_ACTION_STATUS} value={company.next_action_status} />
                </Field>
                <Field label="タグ">
                  <Input onChange={(event) => setTagsInput(event.target.value)} placeholder="SaaS, 本命, GDあり" value={tagsInput} />
                </Field>
                <Field className="md:col-span-2" label="NEXTメモ">
                  <Textarea onChange={(event) => updateCompany("next_action_memo", event.target.value || null)} value={company.next_action_memo ?? ""} />
                </Field>
                  </>
                )}
                <Field className="md:col-span-2" label="自由メモ">
                  <Textarea onChange={(event) => updateCompany("memo", event.target.value || null)} placeholder="Markdown想定の自由メモ" value={company.memo ?? ""} />
                </Field>
              </div>
              <div className="mt-5 flex justify-end">
                <Button className="w-full sm:w-auto" disabled={savingCompany} onClick={saveCompany}>
                  <Save className="h-4 w-4" />
                  {savingCompany ? "保存中..." : "基本情報を保存"}
                </Button>
              </div>
            </CanvasSection>

            <CanvasSection description="パスワードは保存しません。URL、ログインID、登録メールだけをメモできます。" title="リンク・ログイン情報">
              <div className="grid gap-3 md:grid-cols-2 md:gap-4">
                <LinkField label="会社URL" onChange={(value) => updateLinks("company_url", value)} value={linkInfo?.company_url ?? ""} />
                <LinkField label="採用ページURL" onChange={(value) => updateLinks("recruit_url", value)} value={linkInfo?.recruit_url ?? ""} />
                <LinkField label="サマーインターンURL" onChange={(value) => updateLinks("summer_intern_url", value)} value={linkInfo?.summer_intern_url ?? ""} />
                <LinkField label="マイページURL" onChange={(value) => updateLinks("mypage_url", value)} value={linkInfo?.mypage_url ?? ""} />
                <Field label="マイページID">
                  <Input onChange={(event) => updateLinks("mypage_login_id", event.target.value || null)} value={linkInfo?.mypage_login_id ?? ""} />
                </Field>
                <Field label="登録メールアドレス">
                  <Input onChange={(event) => updateLinks("registered_email", event.target.value || null)} type="email" value={linkInfo?.registered_email ?? ""} />
                </Field>
                <Field className="md:col-span-2" label="リンクメモ">
                  <Textarea onChange={(event) => updateLinks("memo", event.target.value || null)} value={linkInfo?.memo ?? ""} />
                </Field>
              </div>
              <div className="mt-5 flex justify-end">
                <Button className="w-full sm:w-auto" disabled={savingLinks} onClick={saveLinks}>
                  <Save className="h-4 w-4" />
                  {savingLinks ? "保存中..." : "リンク情報を保存"}
                </Button>
              </div>
            </CanvasSection>

            <CanvasSection defaultOpen={false} description="企業に紐づく今日/明日までの作業を確認します。" title="今日/明日までにやること">
              <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
                <div className="flex items-center gap-2 font-medium text-slate-800">
                  <CalendarClock className="h-4 w-4" />
                  {nextActionLabel}
                </div>
                <p className="mt-2">NEXT期限: {formatDateJa(company.next_action_due_date)}</p>
              </div>
            </CanvasSection>

            <CanvasSection defaultOpen={false} description="企業概要、事業内容、競合、逆質問案、ESで使える観点を整理します。" lazy title="会社分析">
              {userId ? <CompanyAnalysisEditor companyId={company.id} userId={userId} /> : null}
            </CanvasSection>

            <CanvasSection defaultOpen={false} description="事業構造、市場環境、採用で欲しそうな人材、面接で刺さる切り口を整理します。" lazy title="戦略分析">
              {userId ? <StrategyNoteEditor companyId={company.id} userId={userId} /> : null}
            </CanvasSection>

            <CanvasSection defaultOpen={false} description="設問、文字数、下書き、添削後、提出版、完成度を企業ごとに管理します。" lazy title="ES設問管理">
              {userId ? <ESQuestionEditor companyId={company.id} userId={userId} /> : null}
            </CanvasSection>

            <CanvasSection defaultOpen={false} description="想定質問、回答方針、逆質問、面接後の反省を整理します。" lazy title="面接対策">
              {userId ? <InterviewPrepEditor companyId={company.id} userId={userId} /> : null}
            </CanvasSection>

            <CanvasSection defaultOpen={false} description="面接直前に確認する項目をチェックできます。" lazy title="面接前チェックリスト">
              {userId ? <InterviewChecklistEditor companyId={company.id} nextActionDueDate={company.next_action_due_date} selectionStatus={company.selection_status} userId={userId} /> : null}
            </CanvasSection>

            <CanvasSection defaultOpen={false} description="面接、GD、Webテスト、説明会後の振り返りを複数保存できます。" lazy title="選考後レビュー">
              {userId ? <SelectionReviewEditor companyId={company.id} userId={userId} /> : null}
            </CanvasSection>

            <CanvasSection defaultOpen={false} description="刺さる強み、使うエピソード、志望理由の核、懸念への返しを整理します。" lazy title="勝ち筋メモ">
              {userId ? <WinStrategyEditor companyId={company.id} userId={userId} /> : null}
            </CanvasSection>

            <CanvasSection defaultOpen={false} description="ガクチカ、自己PR、挫折経験などを企業と紐づけて管理します。" lazy title="エピソード管理">
              {userId ? <EpisodeManager companyId={company.id} userId={userId} /> : null}
            </CanvasSection>

            <CanvasSection defaultOpen={false} description="この企業と紐づくリンク、ES、レビュー、チェックリストなども削除されます。" title="削除">
              <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
                <h3 className="font-semibold text-red-900">この企業を削除</h3>
                <p className="mt-1 text-sm leading-6 text-red-800">
                  削除後は元に戻せません。タスクは企業との紐づきが外れ、企業メモやESなどの詳細データは削除されます。
                </p>
                <Button className="mt-4 w-full bg-red-600 text-white hover:bg-red-700 sm:w-auto" disabled={deletingCompany} onClick={deleteCompany}>
                  <Trash2 className="h-4 w-4" />
                  {deletingCompany ? "削除中..." : "企業を削除する"}
                </Button>
              </div>
            </CanvasSection>
          </div>
        </div>
      </div>
    </section>
  );
}

function SummaryItem({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className={strong ? "mt-1 font-semibold text-red-600" : "mt-1 font-semibold text-slate-900"}>{value}</p>
    </div>
  );
}

function Field({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <Label>{label}</Label>
      <div className="mt-2">{children}</div>
    </div>
  );
}

function LinkField({ label, value, onChange }: { label: string; value: string; onChange: (value: string | null) => void }) {
  return (
    <Field label={label}>
      <div className="flex gap-2">
        <Input onChange={(event) => onChange(event.target.value || null)} placeholder="https://..." type="url" value={value} />
        {value ? (
          <Button asChild size="icon" variant="outline">
            <a href={value} rel="noreferrer" target="_blank" title={`${label}を開く`}>
              <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
        ) : null}
      </div>
    </Field>
  );
}

function EditorSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-10 w-full rounded-2xl" />
      <Skeleton className="h-28 w-full rounded-2xl" />
    </div>
  );
}

function normalizeText(value: string | null | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function parseTags(value: string) {
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function createEmptyLinks(companyId: string, userId: string): CompanyLink {
  const now = new Date().toISOString();
  return {
    id: "",
    user_id: userId,
    company_id: companyId,
    company_url: null,
    recruit_url: null,
    summer_intern_url: null,
    mypage_url: null,
    mypage_login_id: null,
    registered_email: null,
    memo: null,
    created_at: now,
    updated_at: now,
  };
}
