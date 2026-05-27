"use client";

import { useCallback, useEffect, useState } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import { joinLineList, normalizeText, parseLineList } from "@/lib/utils/text-list";
import type { CompanyAnalysis, CompanyAnalysisInsert } from "@/types/strategy";

type CompanyAnalysisEditorProps = {
  companyId: string;
  userId: string;
};

const fields = [
  { key: "overview", label: "会社概要", placeholder: "何をしている会社か、ひと言で説明できる形にする" },
  { key: "business_model", label: "事業内容・収益モデル", placeholder: "誰に、何を、どう売っているか" },
  { key: "main_services", label: "主力サービス", placeholder: "主なサービスやプロダクト" },
  { key: "customers", label: "顧客ターゲット", placeholder: "法人/個人、業界、部署、利用者など" },
  { key: "competitors", label: "競合企業", placeholder: "比較されやすい企業や代替サービス" },
  { key: "strengths", label: "強み", placeholder: "競合に対する勝ち筋、ブランド、データ、営業力など" },
  { key: "weaknesses", label: "懸念点・弱み", placeholder: "リスク、伸び悩みそうな点、面接で言い切らない方がいい点" },
  { key: "growth_potential", label: "成長性", placeholder: "市場の広がり、今後伸びそうな領域" },
  { key: "risks", label: "リスク", placeholder: "規制、競争、景気影響、事業上の不確実性" },
  { key: "culture", label: "カルチャー", placeholder: "求める人物像、働き方、評価されそうな姿勢" },
  { key: "why_apply", label: "面接で使える志望理由", placeholder: "自分の就活軸と会社の接続" },
  { key: "interview_tips", label: "ES・面接で使える観点", placeholder: "話すと刺さりそうな切り口" },
  { key: "reverse_questions", label: "逆質問案", placeholder: "事業理解や志望度が伝わる質問" },
] as const;

export function CompanyAnalysisEditor({ companyId, userId }: CompanyAnalysisEditorProps) {
  const [analysis, setAnalysis] = useState<CompanyAnalysis>(createEmptyAnalysis(companyId, userId));
  const [sourceUrls, setSourceUrls] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchAnalysis = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("company_analyses")
      .select("*")
      .eq("company_id", companyId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) {
      toast.error("会社分析の取得に失敗しました");
    }

    const next = data ?? createEmptyAnalysis(companyId, userId);
    setAnalysis(next);
    setSourceUrls(joinLineList(next.source_urls));
    setLoading(false);
  }, [companyId, userId]);

  useEffect(() => {
    void fetchAnalysis();
  }, [fetchAnalysis]);

  function updateField(key: keyof CompanyAnalysis, value: string | null) {
    setAnalysis((current) => ({ ...current, [key]: value }));
  }

  async function saveAnalysis() {
    setSaving(true);
    const payload: CompanyAnalysisInsert = {
      user_id: userId,
      company_id: companyId,
      overview: normalizeText(analysis.overview),
      business_model: normalizeText(analysis.business_model),
      main_services: normalizeText(analysis.main_services),
      customers: normalizeText(analysis.customers),
      competitors: normalizeText(analysis.competitors),
      strengths: normalizeText(analysis.strengths),
      weaknesses: normalizeText(analysis.weaknesses),
      growth_potential: normalizeText(analysis.growth_potential),
      risks: normalizeText(analysis.risks),
      culture: normalizeText(analysis.culture),
      why_apply: normalizeText(analysis.why_apply),
      interview_tips: normalizeText(analysis.interview_tips),
      reverse_questions: normalizeText(analysis.reverse_questions),
      source_urls: parseLineList(sourceUrls),
    };

    const supabase = createClient();
    const { data, error } = await supabase
      .from("company_analyses")
      .upsert(payload, { onConflict: "company_id" })
      .select("*")
      .single();
    setSaving(false);

    if (error) {
      toast.error("会社分析の保存に失敗しました");
      return;
    }

    setAnalysis(data);
    toast.success("会社分析を保存しました");
  }

  if (loading) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        {fields.map((field) => (
          <div className="grid gap-2" key={field.key}>
            <Label>{field.label}</Label>
            <Textarea
              onChange={(event) => updateField(field.key, event.target.value || null)}
              placeholder={field.placeholder}
              value={(analysis[field.key] as string | null) ?? ""}
            />
          </div>
        ))}
        <div className="grid gap-2 md:col-span-2">
          <Label>参考URL</Label>
          <Textarea
            onChange={(event) => setSourceUrls(event.target.value)}
            placeholder={"1行に1つずつURLを入力"}
            value={sourceUrls}
          />
        </div>
      </div>
      <div className="flex justify-end">
        <Button disabled={saving} onClick={saveAnalysis}>
          <Save className="h-4 w-4" />
          {saving ? "保存中..." : "会社分析を保存"}
        </Button>
      </div>
    </div>
  );
}

function createEmptyAnalysis(companyId: string, userId: string): CompanyAnalysis {
  const now = new Date().toISOString();
  return {
    id: "",
    user_id: userId,
    company_id: companyId,
    overview: null,
    business_model: null,
    main_services: null,
    customers: null,
    competitors: null,
    strengths: null,
    weaknesses: null,
    growth_potential: null,
    risks: null,
    culture: null,
    why_apply: null,
    interview_tips: null,
    reverse_questions: null,
    source_urls: [],
    created_at: now,
    updated_at: now,
  };
}
