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
import type { WinStrategyNote, WinStrategyNoteInsert } from "@/types/strategy";

type WinStrategyEditorProps = {
  companyId: string;
  userId: string;
};

const fields = [
  { key: "matching_strengths", label: "この企業で刺さる自分の強み" },
  { key: "episodes_to_use", label: "使うべきエピソード" },
  { key: "episodes_to_avoid", label: "避けるべきエピソード" },
  { key: "core_motivation", label: "志望理由の核" },
  { key: "why_this_company", label: "競合他社ではなくこの企業である理由" },
  { key: "final_interview_key_message", label: "最終面接で押すべき一言" },
  { key: "possible_concerns", label: "懸念されそうな点" },
  { key: "concern_responses", label: "その懸念への返し方" },
] as const;

export function WinStrategyEditor({ companyId, userId }: WinStrategyEditorProps) {
  const [note, setNote] = useState<WinStrategyNote>(createEmptyNote(companyId, userId));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchNote = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("win_strategy_notes")
      .select("*")
      .eq("company_id", companyId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) toast.error("勝ち筋メモの取得に失敗しました");
    setNote(data ?? createEmptyNote(companyId, userId));
    setLoading(false);
  }, [companyId, userId]);

  useEffect(() => {
    void fetchNote();
  }, [fetchNote]);

  function updateField(key: keyof WinStrategyNote, value: string | null) {
    setNote((current) => ({ ...current, [key]: value }));
  }

  async function saveNote() {
    setSaving(true);
    const payload: WinStrategyNoteInsert = {
      user_id: userId,
      company_id: companyId,
      matching_strengths: normalizeText(note.matching_strengths),
      episodes_to_use: normalizeText(note.episodes_to_use),
      episodes_to_avoid: normalizeText(note.episodes_to_avoid),
      core_motivation: normalizeText(note.core_motivation),
      why_this_company: normalizeText(note.why_this_company),
      final_interview_key_message: normalizeText(note.final_interview_key_message),
      possible_concerns: normalizeText(note.possible_concerns),
      concern_responses: normalizeText(note.concern_responses),
    };

    const supabase = createClient();
    const { data, error } = await supabase
      .from("win_strategy_notes")
      .upsert(payload, { onConflict: "company_id" })
      .select("*")
      .single();
    setSaving(false);

    if (error) {
      toast.error("勝ち筋メモの保存に失敗しました");
      return;
    }

    setNote(data);
    toast.success("勝ち筋メモを保存しました");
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
          {saving ? "保存中..." : "勝ち筋メモを保存"}
        </Button>
      </div>
    </div>
  );
}

function createEmptyNote(companyId: string, userId: string): WinStrategyNote {
  const now = new Date().toISOString();
  return {
    id: "",
    user_id: userId,
    company_id: companyId,
    matching_strengths: null,
    episodes_to_use: null,
    episodes_to_avoid: null,
    core_motivation: null,
    why_this_company: null,
    final_interview_key_message: null,
    possible_concerns: null,
    concern_responses: null,
    created_at: now,
    updated_at: now,
  };
}
