"use client";

import { useCallback, useEffect, useState } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import { normalizeText } from "@/lib/utils/text-list";
import type { StrategyNote, StrategyNoteInsert } from "@/types/strategy";

type StrategyNoteEditorProps = {
  companyId: string;
  userId: string;
};

const fields = [
  { key: "current_revenue_source", label: "今どこで稼いでいるか" },
  { key: "future_growth_area", label: "今後どこを伸ばそうとしているか" },
  { key: "market_tailwind", label: "市場の追い風" },
  { key: "market_headwind", label: "市場の向かい風" },
  { key: "differentiation", label: "競合との差別化" },
  { key: "new_business_direction", label: "新規事業の方向性" },
  { key: "hiring_persona", label: "採用で欲しそうな人材" },
  { key: "company_challenges", label: "この企業が抱えていそうな課題" },
  { key: "interview_angle", label: "面接で刺さりそうな切り口" },
] as const;

export function StrategyNoteEditor({ companyId, userId }: StrategyNoteEditorProps) {
  const [note, setNote] = useState<StrategyNote>(createEmptyNote(companyId, userId));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchNote = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("strategy_notes")
      .select("*")
      .eq("company_id", companyId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) toast.error("戦略分析の取得に失敗しました");
    setNote(data ?? createEmptyNote(companyId, userId));
    setLoading(false);
  }, [companyId, userId]);

  useEffect(() => {
    void fetchNote();
  }, [fetchNote]);

  function updateField(key: keyof StrategyNote, value: string | null) {
    setNote((current) => ({ ...current, [key]: value }));
  }

  async function saveNote() {
    setSaving(true);
    const payload: StrategyNoteInsert = {
      user_id: userId,
      company_id: companyId,
      current_revenue_source: normalizeText(note.current_revenue_source),
      future_growth_area: normalizeText(note.future_growth_area),
      market_tailwind: normalizeText(note.market_tailwind),
      market_headwind: normalizeText(note.market_headwind),
      differentiation: normalizeText(note.differentiation),
      new_business_direction: normalizeText(note.new_business_direction),
      hiring_persona: normalizeText(note.hiring_persona),
      company_challenges: normalizeText(note.company_challenges),
      interview_angle: normalizeText(note.interview_angle),
    };

    const supabase = createClient();
    const { data, error } = await supabase
      .from("strategy_notes")
      .upsert(payload, { onConflict: "company_id" })
      .select("*")
      .single();
    setSaving(false);

    if (error) {
      toast.error("戦略分析の保存に失敗しました");
      return;
    }

    setNote(data);
    toast.success("戦略分析を保存しました");
  }

  if (loading) return <Skeleton className="h-56 w-full" />;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        {fields.map((field) => (
          <div className="grid gap-2" key={field.key}>
            <Label>{field.label}</Label>
            <Textarea
              onChange={(event) => updateField(field.key, event.target.value || null)}
              value={(note[field.key] as string | null) ?? ""}
            />
          </div>
        ))}
      </div>
      <div className="flex justify-end">
        <Button disabled={saving} onClick={saveNote}>
          <Save className="h-4 w-4" />
          {saving ? "保存中..." : "戦略分析を保存"}
        </Button>
      </div>
    </div>
  );
}

function createEmptyNote(companyId: string, userId: string): StrategyNote {
  const now = new Date().toISOString();
  return {
    id: "",
    user_id: userId,
    company_id: companyId,
    current_revenue_source: null,
    future_growth_area: null,
    market_tailwind: null,
    market_headwind: null,
    differentiation: null,
    new_business_direction: null,
    hiring_persona: null,
    company_challenges: null,
    interview_angle: null,
    created_at: now,
    updated_at: now,
  };
}
