"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, Building2, CalendarClock, Columns3, Flame, Table2, UserRoundCheck, type LucideIcon } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { CompanyKanban } from "@/components/companies/company-kanban";
import { CompanyTable } from "@/components/companies/company-table";
import { QuickAddCompanyDialog, type QuickAddCompanyInput } from "@/components/companies/quick-add-company-dialog";
import { SearchFilterBar, type CompanyFilters } from "@/components/companies/search-filter-bar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { isCompanyRulesConstraintError, latestDbRulesMigrationMessage } from "@/lib/utils/supabase-errors";
import {
  type CompanyQuickFilter,
  isInterviewCompany,
  isRiskyCompany,
  isUntouchedCompany,
  matchesCompanyQuickFilter,
  sortCompaniesByActionPriority,
} from "@/lib/utils/company-list";
import { isClosedCompany, isClosedSelectionStatus } from "@/lib/utils/company-status";
import { isWithinDays } from "@/lib/utils/date";
import type { CompanyInsert, CompanyListEditableField, CompanyListInlineUpdate, CompanyListItem, CompanyUpdate } from "@/types/company";

const companyListColumns = [
  "id",
  "name",
  "industry",
  "intern_type",
  "desire_rank",
  "application_decision",
  "selection_status",
  "deadline_at",
  "next_action_type",
  "next_action_due_date",
  "priority",
  "last_touched_at",
  "tags",
  "updated_at",
].join(",");

const initialFilters: CompanyFilters = {
  query: "",
  industry: "",
  desireRank: "",
  selectionStatus: "",
  priority: "",
  applicationDecision: "",
  tag: "",
  deadlineWithin7Days: false,
  withoutNextAction: false,
  untouched: false,
};

type ViewMode = "table" | "kanban";

export function CompanyListPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const openAddDialogOnLoad = searchParams.get("new") === "1";
  const [companies, setCompanies] = useState<CompanyListItem[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [filters, setFilters] = useState<CompanyFilters>(initialFilters);
  const [quickFilter, setQuickFilter] = useState<CompanyQuickFilter>("all");
  const [configError, setConfigError] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [savingCellKey, setSavingCellKey] = useState<string | null>(null);

  const debouncedQuery = useDebouncedValue(filters.query, 180);
  const debouncedIndustry = useDebouncedValue(filters.industry, 180);
  const debouncedTag = useDebouncedValue(filters.tag, 180);

  const fetchCompanies = useCallback(async () => {
    setLoading(true);

    if (!isSupabaseConfigured) {
      setConfigError(true);
      setCompanies([]);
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

    const { data, error } = await supabase
      .from("companies")
      .select(companyListColumns)
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false });

    if (error) {
      toast.error("企業一覧の取得に失敗しました");
      setCompanies([]);
    } else {
      const rows = (data ?? []) as unknown as CompanyListItem[];
      const normalized = rows.map((company) => ({
        ...company,
        tags: Array.isArray(company.tags) ? company.tags : [],
      }));
      setCompanies(normalized);
    }

    setLoading(false);
  }, [router]);

  useEffect(() => {
    void fetchCompanies();
  }, [fetchCompanies]);

  const filteredCompanies = useMemo(() => {
    const query = debouncedQuery.trim().toLowerCase();
    const industry = debouncedIndustry.trim().toLowerCase();
    const tag = debouncedTag.trim().toLowerCase();

    return companies.filter((company) => {
      if (!matchesCompanyQuickFilter(company, quickFilter)) return false;
      if (query && !company.name.toLowerCase().includes(query)) return false;
      if (industry && !(company.industry ?? "").toLowerCase().includes(industry)) return false;
      if (filters.desireRank && company.desire_rank !== filters.desireRank) return false;
      if (filters.selectionStatus && company.selection_status !== filters.selectionStatus) return false;
      if (filters.priority && company.priority !== filters.priority) return false;
      if (filters.applicationDecision && company.application_decision !== filters.applicationDecision) return false;
      if (tag && !company.tags.some((companyTag) => companyTag.toLowerCase().includes(tag))) return false;
      if (filters.deadlineWithin7Days && !isWithinDays(company.deadline_at, 7)) return false;
      if (filters.withoutNextAction && company.next_action_type) return false;
      if (filters.untouched && !isUntouchedCompany(company)) return false;
      return true;
    });
  }, [
    companies,
    debouncedIndustry,
    debouncedQuery,
    debouncedTag,
    filters.applicationDecision,
    filters.deadlineWithin7Days,
    filters.desireRank,
    filters.priority,
    filters.selectionStatus,
    filters.untouched,
    filters.withoutNextAction,
    quickFilter,
  ]);

  const visibleCompanies = useMemo(() => sortCompaniesByActionPriority(filteredCompanies), [filteredCompanies]);

  const stats = useMemo(() => {
    return {
      total: companies.length,
      deadlineSoon: companies.filter((company) => isWithinDays(company.deadline_at, 7)).length,
      risky: companies.filter(isRiskyCompany).length,
      interview: companies.filter(isInterviewCompany).length,
      closed: companies.filter(isClosedCompany).length,
    };
  }, [companies]);

  async function handleCreate(input: QuickAddCompanyInput) {
    if (!userId) {
      throw new Error("ログイン情報を取得できませんでした");
    }

    const now = new Date().toISOString();
    const closedSelection = isClosedCompany({ selection_status: input.selection_status });
    const newCompany: CompanyInsert = {
      user_id: userId,
      name: input.name,
      industry: input.industry,
      role: null,
      intern_type: "summer",
      desire_rank: input.desire_rank,
      priority: input.priority,
      selection_status: input.selection_status,
      deadline_at: input.deadline_at,
      next_action_type: closedSelection ? "done" : input.next_action_type,
      next_action_due_date: null,
      next_action_priority: closedSelection ? null : input.priority,
      next_action_status: closedSelection ? "done" : "not_started",
      next_action_memo: null,
      application_decision: "info_needed",
      selection_difficulty: "unknown",
      pass_probability: "unknown",
      one_line_summary: null,
      last_touched_at: now,
      tags: [],
      memo: null,
    };

    const supabase = createClient();
    const { error } = await supabase.from("companies").insert(newCompany);
    if (error) throw new Error(isCompanyRulesConstraintError(error) ? latestDbRulesMigrationMessage : error.message);
    await fetchCompanies();
  }

  async function handleInlineUpdate(company: CompanyListItem, patch: CompanyListInlineUpdate, field: CompanyListEditableField) {
    if (!userId) {
      toast.error("ログイン情報を取得できませんでした");
      return;
    }

    const now = new Date().toISOString();
    const closedSelection = patch.selection_status ? isClosedSelectionStatus(patch.selection_status) : false;
    const payload: CompanyUpdate = {
      ...patch,
      updated_at: now,
      last_touched_at: now,
    };

    if (closedSelection) {
      payload.next_action_type = "done";
      payload.next_action_due_date = null;
      payload.next_action_priority = null;
      payload.next_action_status = "done";
    }

    const cellKey = `${company.id}:${field}`;
    setSavingCellKey(cellKey);

    const supabase = createClient();
    const { data, error } = await supabase
      .from("companies")
      .update(payload)
      .eq("id", company.id)
      .eq("user_id", userId)
      .select(companyListColumns)
      .single();

    setSavingCellKey(null);

    if (error) {
      if (isCompanyRulesConstraintError(error)) {
        toast.error(latestDbRulesMigrationMessage);
        return;
      }
      toast.error("企業情報の更新に失敗しました");
      return;
    }

    const updatedCompany = data as unknown as CompanyListItem;
    setCompanies((current) =>
      current.map((item) =>
        item.id === company.id
          ? {
              ...item,
              ...updatedCompany,
              tags: Array.isArray(updatedCompany.tags) ? updatedCompany.tags : [],
            }
          : item,
      ),
    );
    toast.success("更新しました");
  }

  async function handleDelete(company: CompanyListItem) {
    if (!userId) {
      toast.error("ログイン情報を取得できませんでした");
      return;
    }

    const confirmed = window.confirm(`${company.name} を削除しますか？\n企業メモ、ES、レビュー、リンク情報なども削除されます。`);
    if (!confirmed) return;

    setDeletingId(company.id);
    const supabase = createClient();
    const { error } = await supabase.from("companies").delete().eq("id", company.id).eq("user_id", userId);
    setDeletingId(null);

    if (error) {
      toast.error("企業の削除に失敗しました");
      return;
    }

    setCompanies((current) => current.filter((item) => item.id !== company.id));
    toast.success("企業を削除しました");
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-medium text-primary">Companies</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl">企業一覧</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            今対応すべき順に並べて、締切・選考状況・NEXTアクションを軽く確認できます。
          </p>
        </div>
        <QuickAddCompanyDialog defaultOpen={openAddDialogOnLoad} onCreate={handleCreate} triggerClassName="w-full md:w-auto" />
      </div>

      {configError ? (
        <Card className="flex items-start gap-3 border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>Supabase環境変数が未設定です。`.env.local` にURLとanon keyを設定してください。</p>
        </Card>
      ) : null}

      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard icon={Building2} label="総企業数" value={stats.total} />
        <StatCard icon={CalendarClock} label="今週締切" value={stats.deadlineSoon} />
        <StatCard icon={Flame} label="危険" value={stats.risky} />
        <StatCard icon={UserRoundCheck} label="面接前" value={stats.interview} />
        <StatCard icon={AlertCircle} label="終了済み" value={stats.closed} />
      </div>

      <SearchFilterBar filters={filters} onChange={setFilters} onQuickFilterChange={setQuickFilter} quickFilter={quickFilter} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          <span className="font-semibold text-slate-950">{visibleCompanies.length}</span> 件を今対応すべき順で表示
        </p>
        <div className="hidden rounded-2xl border border-slate-200 bg-white p-1 shadow-sm md:flex">
          <Button onClick={() => setViewMode("table")} size="sm" variant={viewMode === "table" ? "secondary" : "ghost"}>
            <Table2 className="h-4 w-4" />
            テーブル
          </Button>
          <Button onClick={() => setViewMode("kanban")} size="sm" variant={viewMode === "kanban" ? "secondary" : "ghost"}>
            <Columns3 className="h-4 w-4" />
            カンバン
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-12 w-full rounded-2xl" />
          <Skeleton className="h-12 w-full rounded-2xl" />
          <Skeleton className="h-12 w-full rounded-2xl" />
          <Skeleton className="h-12 w-full rounded-2xl" />
        </div>
      ) : viewMode === "kanban" ? (
        <>
          <div className="hidden md:block">
            <CompanyKanban companies={visibleCompanies} onUpdate={handleInlineUpdate} savingCellKey={savingCellKey} />
          </div>
          <div className="md:hidden">
            <CompanyTable companies={visibleCompanies} deletingId={deletingId} onDelete={handleDelete} onUpdate={handleInlineUpdate} savingCellKey={savingCellKey} />
          </div>
        </>
      ) : (
        <CompanyTable companies={visibleCompanies} deletingId={deletingId} onDelete={handleDelete} onUpdate={handleInlineUpdate} savingCellKey={savingCellKey} />
      )}
    </section>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: number }) {
  return (
    <Card className="flex items-center justify-between gap-3 rounded-2xl p-3">
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="mt-1 text-2xl font-semibold text-slate-950">{value}</p>
      </div>
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
        <Icon className="h-4 w-4" />
      </div>
    </Card>
  );
}

function useDebouncedValue<T>(value: T, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setDebouncedValue(value), delay);
    return () => window.clearTimeout(timeoutId);
  }, [delay, value]);

  return debouncedValue;
}
