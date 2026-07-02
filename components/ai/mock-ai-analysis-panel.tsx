"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { ArrowRight, Bot, Save, Search, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { CompetitiveComparisonPanel } from "@/components/ai/competitive-comparison-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { buildCompanyAnalysisPayload, buildStrategyNotePayload, buildWinStrategyPayload } from "@/lib/ai/canvas-save";
import { getMockCompanyAnalysis, getMockCompetitiveComparison } from "@/lib/ai/mock-company-analysis";
import { COMPANY_ANALYSIS_MODES, type CompanyAnalysisMode, type MockCompanyAnalysis, type MockCompetitiveComparison } from "@/lib/ai/types";
import type { Option } from "@/lib/constants";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Company } from "@/types/company";

export function MockAIAnalysisPanel() {
  const [companyName, setCompanyName] = useState("リクルート");
  const [mode, setMode] = useState<CompanyAnalysisMode>("quick_3min");
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<MockCompanyAnalysis | null>(null);
  const [comparison, setComparison] = useState<MockCompetitiveComparison | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingCompanies, setLoadingCompanies] = useState(true);
  const [savingToCanvas, setSavingToCanvas] = useState(false);
  const [savedCompanyId, setSavedCompanyId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCompanies() {
      if (!isSupabaseConfigured) {
        setLoadingCompanies(false);
        return;
      }
      setLoadingCompanies(true);
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        setLoadingCompanies(false);
        return;
      }

      setUserId(session.user.id);
      const { data, error } = await supabase
        .from("companies")
        .select("*")
        .eq("user_id", session.user.id)
        .order("updated_at", { ascending: false });

      if (error) {
        toast.error("企業一覧の取得に失敗しました");
        setCompanies([]);
      } else {
        setCompanies(data ?? []);
      }

      setLoadingCompanies(false);
    }

    void fetchCompanies();
  }, []);

  const companyOptions = useMemo(
    () => companies.map((company) => ({ value: company.id, label: company.name })) satisfies Option<string>[],
    [companies],
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!companyName.trim()) return;

    setLoading(true);
    const nextAnalysis = await getMockCompanyAnalysis(companyName.trim(), mode);
    const nextComparison = mode === "competitive_comparison" ? await getMockCompetitiveComparison(companyName.trim()) : null;
    setAnalysis(nextAnalysis);
    setComparison(nextComparison);
    setLoading(false);
  }

  function handleCompanyChange(companyId: string) {
    setSelectedCompanyId(companyId);
    setSavedCompanyId(null);
    const selectedCompany = companies.find((company) => company.id === companyId);
    if (selectedCompany) setCompanyName(selectedCompany.name);
  }

  async function saveToCanvas() {
    if (!analysis || !selectedCompanyId || !userId) {
      toast.error("保存先の企業を選んでください");
      return;
    }

    setSavingToCanvas(true);
    const supabase = createClient();
    const [currentAnalysis, currentStrategy, currentWinStrategy] = await Promise.all([
      supabase
        .from("company_analyses")
        .select("*")
        .eq("company_id", selectedCompanyId)
        .eq("user_id", userId)
        .maybeSingle(),
      supabase
        .from("strategy_notes")
        .select("*")
        .eq("company_id", selectedCompanyId)
        .eq("user_id", userId)
        .maybeSingle(),
      supabase
        .from("win_strategy_notes")
        .select("*")
        .eq("company_id", selectedCompanyId)
        .eq("user_id", userId)
        .maybeSingle(),
    ]);

    if (currentAnalysis.error || currentStrategy.error || currentWinStrategy.error) {
      toast.error("既存メモの取得に失敗しました");
      setSavingToCanvas(false);
      return;
    }

    const nextComparison =
      comparison ?? (analysis.mode === "competitive_comparison" ? await getMockCompetitiveComparison(analysis.companyName) : null);

    const [analysisResult, strategyResult, winStrategyResult] = await Promise.all([
      supabase
        .from("company_analyses")
        .upsert(
          buildCompanyAnalysisPayload({
            userId,
            companyId: selectedCompanyId,
            analysis,
            comparison: nextComparison,
            current: currentAnalysis.data ?? null,
          }),
          { onConflict: "company_id" },
        ),
      supabase
        .from("strategy_notes")
        .upsert(
          buildStrategyNotePayload({
            userId,
            companyId: selectedCompanyId,
            analysis,
            comparison: nextComparison,
            current: currentStrategy.data ?? null,
          }),
          { onConflict: "company_id" },
        ),
      supabase
        .from("win_strategy_notes")
        .upsert(
          buildWinStrategyPayload({
            userId,
            companyId: selectedCompanyId,
            analysis,
            comparison: nextComparison,
            current: currentWinStrategy.data ?? null,
          }),
          { onConflict: "company_id" },
        ),
    ]);

    setSavingToCanvas(false);

    if (analysisResult.error || strategyResult.error || winStrategyResult.error) {
      toast.error("企業別キャンバスへの保存に失敗しました");
      return;
    }

    setSavedCompanyId(selectedCompanyId);
    toast.success("AI分析を企業別キャンバスへ保存しました");
  }

  return (
    <div className="space-y-5">
      <form className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" onSubmit={handleSubmit}>
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-primary" />
          <div>
            <h2 className="text-xl font-semibold">AI企業分析モック</h2>
            <p className="mt-1 text-sm text-muted-foreground">MVPでは固定サンプルを返します。API接続はまだ行いません。</p>
          </div>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-[1fr_1fr_240px_auto] md:items-end">
          <div className="grid gap-2">
            <Label>保存先企業</Label>
            <Select
              disabled={loadingCompanies}
              onChange={(event) => handleCompanyChange(event.target.value)}
              options={companyOptions}
              placeholder={loadingCompanies ? "企業を読み込み中" : "企業を選択"}
              value={selectedCompanyId}
            />
          </div>
          <div className="grid gap-2">
            <Label>企業名</Label>
            <Input onChange={(event) => setCompanyName(event.target.value)} placeholder="例：リクルート" value={companyName} />
          </div>
          <div className="grid gap-2">
            <Label>分析レベル</Label>
            <Select
              onChange={(event) => setMode((event.target.value || "quick_3min") as CompanyAnalysisMode)}
              options={COMPANY_ANALYSIS_MODES}
              value={mode}
            />
          </div>
          <Button disabled={loading || !companyName.trim()} type="submit">
            <Search className="h-4 w-4" />
            {loading ? "分析中..." : "分析する"}
          </Button>
        </div>
      </form>

      {analysis ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-primary">分析結果</p>
                <h3 className="mt-1 text-2xl font-semibold">{analysis.companyName}</h3>
              </div>
              <Badge tone="emerald">{COMPANY_ANALYSIS_MODES.find((item) => item.value === analysis.mode)?.label}</Badge>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <AnalysisBlock title="【事実】" items={analysis.facts} />
              <AnalysisBlock title="【推測】" items={analysis.assumptions} />
              <AnalysisBlock title="【面接で使える言い換え】" items={analysis.interviewPhrases} />
              <AnalysisBlock title="【注意点】" items={analysis.cautions} tone="amber" />
            </div>
            <div className="mt-5 flex flex-wrap justify-end gap-2 border-t pt-4">
              {savedCompanyId ? (
                <Button asChild variant="outline">
                  <Link href={`/companies/${savedCompanyId}`}>
                    <ArrowRight className="h-4 w-4" />
                    キャンバスを開く
                  </Link>
                </Button>
              ) : null}
              <Button disabled={savingToCanvas || !selectedCompanyId} onClick={saveToCanvas}>
                <Save className="h-4 w-4" />
                {savingToCanvas ? "保存中..." : "企業別キャンバスへ保存"}
              </Button>
            </div>
          </div>

          {comparison ? <CompetitiveComparisonPanel comparison={comparison} /> : null}
        </div>
      ) : (
        <div className="rounded-md border border-dashed bg-slate-50 p-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2 font-medium text-slate-800">
            <Sparkles className="h-4 w-4 text-primary" />
            企業名を入力して分析すると、ここにモック結果が表示されます。
          </div>
        </div>
      )}
    </div>
  );
}

function AnalysisBlock({ title, items, tone = "slate" }: { title: string; items: string[]; tone?: "slate" | "amber" }) {
  return (
    <section className={tone === "amber" ? "rounded-md bg-amber-50 p-4" : "rounded-md bg-slate-50 p-4"}>
      <h4 className="font-semibold">{title}</h4>
      <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
        {items.map((item) => (
          <li className="leading-6" key={item}>
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
