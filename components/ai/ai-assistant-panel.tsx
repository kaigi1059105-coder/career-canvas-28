"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Bot, Save, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { AI_GENERATION_KINDS, type AiGenerateResponse, type AiGenerationKind } from "@/lib/ai/types";
import type { Option } from "@/lib/constants";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Company } from "@/types/company";
import type { EsLibraryItemInsert } from "@/types/es";
import type { CompanyAnalysisInsert, WinStrategyNoteInsert } from "@/types/strategy";

export function AiAssistantPanel() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [kind, setKind] = useState<AiGenerationKind>("es_revision");
  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [sourceText, setSourceText] = useState("");
  const [context, setContext] = useState("");
  const [result, setResult] = useState<AiGenerateResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchCompanies() {
      if (!isSupabaseConfigured) return;
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      setUserId(user.id);
      const { data } = await supabase
        .from("companies")
        .select("*")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false });

      setCompanies(data ?? []);
    }

    void fetchCompanies();
  }, []);

  const companyOptions = useMemo(
    () => companies.map((company) => ({ value: company.id, label: company.name })) satisfies Option<string>[],
    [companies],
  );

  const selectedCompany = companies.find((company) => company.id === selectedCompanyId) ?? null;
  const canSaveToCompany = Boolean(
    result &&
      userId &&
      selectedCompanyId &&
      ["interview_questions", "reverse_questions", "win_strategy"].includes(result.kind),
  );

  function handleCompanyChange(companyId: string) {
    setSelectedCompanyId(companyId);
    const company = companies.find((item) => item.id === companyId);
    setCompanyName(company?.name ?? "");
  }

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setResult(null);

    const response = await fetch("/api/ai/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind,
        companyName: companyName.trim() || selectedCompany?.name,
        sourceText,
        context,
      }),
    });

    setLoading(false);

    if (!response.ok) {
      toast.error("AI生成に失敗しました");
      return;
    }

    const payload = (await response.json()) as AiGenerateResponse;
    setResult(payload);
    if (payload.warning) toast.warning(payload.warning);
    else toast.success("AI生成が完了しました");
  }

  async function saveEsRevision() {
    if (!userId || !result || result.kind !== "es_revision") return;

    setSaving(true);
    const payload: EsLibraryItemInsert = {
      user_id: userId,
      title: `${companyName || "共通"} ES添削結果`,
      category: "other",
      word_count: result.output.length,
      body: result.output,
      fit_company_types: companyName ? [companyName] : [],
      fit_question_types: ["AI添削結果"],
      tags: ["AI添削", "保存済み"],
      memo: sourceText ? `元の文章:\n${sourceText}` : null,
    };

    const { error } = await createClient().from("es_library_items").insert(payload);
    setSaving(false);

    if (error) {
      toast.error("ESライブラリへの保存に失敗しました");
      return;
    }

    toast.success("ESライブラリに保存しました");
  }

  async function saveCompanyOutput() {
    if (!canSaveToCompany || !userId || !result) return;

    setSaving(true);
    const supabase = createClient();

    if (result.kind === "win_strategy") {
      const { data: current } = await supabase
        .from("win_strategy_notes")
        .select("*")
        .eq("company_id", selectedCompanyId)
        .eq("user_id", userId)
        .maybeSingle();

      const payload: WinStrategyNoteInsert = {
        user_id: userId,
        company_id: selectedCompanyId,
        matching_strengths: current?.matching_strengths || result.output,
        episodes_to_use: current?.episodes_to_use ?? null,
        episodes_to_avoid: current?.episodes_to_avoid ?? null,
        core_motivation: current?.core_motivation ?? null,
        why_this_company: current?.why_this_company ?? null,
        final_interview_key_message: current?.final_interview_key_message || result.output,
        possible_concerns: current?.possible_concerns ?? null,
        concern_responses: current?.concern_responses ?? null,
      };

      const { error } = await supabase.from("win_strategy_notes").upsert(payload, { onConflict: "company_id" });
      setSaving(false);

      if (error) toast.error("勝ち筋メモへの保存に失敗しました");
      else toast.success("勝ち筋メモに保存しました");
      return;
    }

    const { data: current } = await supabase
      .from("company_analyses")
      .select("*")
      .eq("company_id", selectedCompanyId)
      .eq("user_id", userId)
      .maybeSingle();

    const payload: CompanyAnalysisInsert = {
      user_id: userId,
      company_id: selectedCompanyId,
      overview: current?.overview ?? null,
      business_model: current?.business_model ?? null,
      main_services: current?.main_services ?? null,
      customers: current?.customers ?? null,
      competitors: current?.competitors ?? null,
      strengths: current?.strengths ?? null,
      weaknesses: current?.weaknesses ?? null,
      growth_potential: current?.growth_potential ?? null,
      risks: current?.risks ?? null,
      culture: current?.culture ?? null,
      why_apply: current?.why_apply ?? null,
      interview_tips: result.kind === "interview_questions" ? result.output : current?.interview_tips ?? null,
      reverse_questions: result.kind === "reverse_questions" ? result.output : current?.reverse_questions ?? null,
      source_urls: current?.source_urls ?? [],
    };

    const { error } = await supabase.from("company_analyses").upsert(payload, { onConflict: "company_id" });
    setSaving(false);

    if (error) toast.error("企業別キャンバスへの保存に失敗しました");
    else toast.success("企業別キャンバスに保存しました");
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="rounded-md bg-blue-50 p-2 text-primary">
          <Bot className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-semibold">AI支援ツール</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            APIキーがある場合はサーバー側でAI生成し、未設定ならモックで安全に動きます。
          </p>
        </div>
      </div>

      <form className="mt-5 space-y-4" onSubmit={generate}>
        <div className="grid gap-4 md:grid-cols-[220px_1fr_1fr]">
          <Field label="作成するもの">
            <Select onChange={(event) => setKind(event.target.value as AiGenerationKind)} options={AI_GENERATION_KINDS} value={kind} />
          </Field>
          <Field label="登録済み企業">
            <Select
              onChange={(event) => handleCompanyChange(event.target.value)}
              options={companyOptions}
              placeholder="企業を選ぶ"
              value={selectedCompanyId}
            />
          </Field>
          <Field label="企業名">
            <Input onChange={(event) => setCompanyName(event.target.value)} placeholder="例: リクルート" value={companyName} />
          </Field>
        </div>

        <Field label="元になる文章・メモ">
          <Textarea
            onChange={(event) => setSourceText(event.target.value)}
            placeholder="ES本文、面接前メモ、企業分析メモなどを貼り付けます。空でも生成できます。"
            rows={7}
            value={sourceText}
          />
        </Field>

        <Field label="追加で伝えたい条件">
          <Input
            onChange={(event) => setContext(event.target.value)}
            placeholder="例: 営業職志望、SaaS企業、面接前日用に短く"
            value={context}
          />
        </Field>

        <div className="flex justify-end">
          <Button disabled={loading} type="submit">
            <Sparkles className="h-4 w-4" />
            {loading ? "生成中..." : "AIで作成する"}
          </Button>
        </div>
      </form>

      {result ? (
        <div className="mt-5 rounded-md border bg-slate-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Badge tone={result.provider === "mock" ? "amber" : "emerald"}>
                {result.provider === "anthropic" ? "Claude" : result.provider === "openai" ? "OpenAI" : "モック"}
              </Badge>
              <span className="text-sm font-medium">生成結果</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {result.kind === "es_revision" ? (
                <Button disabled={saving} onClick={saveEsRevision} size="sm" variant="outline">
                  <Save className="h-4 w-4" />
                  ESライブラリに保存
                </Button>
              ) : null}
              {canSaveToCompany ? (
                <Button disabled={saving} onClick={saveCompanyOutput} size="sm" variant="outline">
                  <Save className="h-4 w-4" />
                  企業別キャンバスに保存
                </Button>
              ) : null}
            </div>
          </div>
          <pre className="mt-4 whitespace-pre-wrap rounded-md bg-white p-4 text-sm leading-7 text-slate-800">{result.output}</pre>
        </div>
      ) : null}
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label>{label}</Label>
      <div className="mt-2">{children}</div>
    </div>
  );
}
