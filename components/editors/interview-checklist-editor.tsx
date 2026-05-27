"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getDaysUntil } from "@/lib/utils/date";
import { createClient } from "@/lib/supabase/client";
import type { InterviewChecklist, InterviewChecklistInsert, InterviewChecklistUpdate } from "@/types/strategy";

type InterviewChecklistEditorProps = {
  companyId: string;
  userId: string;
  nextActionDueDate: string | null;
  selectionStatus: string;
};

const checklistItems: { key: keyof InterviewChecklist; label: string }[] = [
  { key: "understand_business", label: "企業の事業内容を30秒で説明できる" },
  { key: "can_explain_why_company", label: "なぜこの会社か言える" },
  { key: "can_explain_why_industry", label: "なぜこの業界か言える" },
  { key: "connected_with_experience", label: "自分の経験と接続できる" },
  { key: "prepared_reverse_questions", label: "逆質問を3つ用意した" },
  { key: "can_explain_after_joining", label: "入社後にやりたいことを言える" },
  { key: "can_compare_competitors", label: "競合他社との差分を言える" },
  { key: "prepared_final_message", label: "面接で絶対に言う一言を決めた" },
  { key: "prepared_concern_responses", label: "懸念されそうな点への返しを用意した" },
];

export function InterviewChecklistEditor({ companyId, userId, nextActionDueDate, selectionStatus }: InterviewChecklistEditorProps) {
  const [checklist, setChecklist] = useState<InterviewChecklist | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchChecklist = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("interview_checklists")
      .select("*")
      .eq("company_id", companyId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) toast.error("面接前チェックリストの取得に失敗しました");
    setChecklist(data ?? createEmptyChecklist(companyId, userId));
    setLoading(false);
  }, [companyId, userId]);

  useEffect(() => {
    void fetchChecklist();
  }, [fetchChecklist]);

  const checkedCount = useMemo(() => {
    if (!checklist) return 0;
    return checklistItems.filter((item) => Boolean(checklist[item.key])).length;
  }, [checklist]);

  const isInterviewPhase = ["first_interview", "second_interview", "final_interview"].includes(selectionStatus);
  const daysUntilInterviewLikeDueDate = getDaysUntil(nextActionDueDate);
  const shouldHighlight =
    isInterviewPhase && daysUntilInterviewLikeDueDate !== null && daysUntilInterviewLikeDueDate >= 0 && daysUntilInterviewLikeDueDate <= 3;

  function updateItem(key: keyof InterviewChecklist, checked: boolean) {
    setChecklist((current) => (current ? { ...current, [key]: checked } : current));
  }

  async function saveChecklist() {
    if (!checklist) return;

    setSaving(true);
    const payload: InterviewChecklistInsert | InterviewChecklistUpdate = {
      user_id: userId,
      company_id: companyId,
      understand_business: checklist.understand_business,
      can_explain_why_company: checklist.can_explain_why_company,
      can_explain_why_industry: checklist.can_explain_why_industry,
      connected_with_experience: checklist.connected_with_experience,
      prepared_reverse_questions: checklist.prepared_reverse_questions,
      can_explain_after_joining: checklist.can_explain_after_joining,
      can_compare_competitors: checklist.can_compare_competitors,
      prepared_final_message: checklist.prepared_final_message,
      prepared_concern_responses: checklist.prepared_concern_responses,
      updated_at: new Date().toISOString(),
    };

    const supabase = createClient();
    const { error } = await supabase
      .from("interview_checklists")
      .upsert(payload as InterviewChecklistInsert, { onConflict: "company_id" });
    setSaving(false);

    if (error) {
      toast.error("面接前チェックリストの保存に失敗しました");
      return;
    }

    toast.success("面接前チェックリストを保存しました");
    await fetchChecklist();
  }

  if (loading) return <Skeleton className="h-56 w-full" />;
  if (!checklist) return null;

  return (
    <div className={shouldHighlight ? "rounded-md border border-amber-300 bg-amber-50 p-4" : "rounded-md border p-4"}>
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div>
          <p className="font-semibold">面接前チェック {checkedCount}/{checklistItems.length}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            面接前に一気に見返すための確認リストです。
          </p>
        </div>
        {shouldHighlight ? (
          <span className="rounded-md bg-amber-100 px-3 py-1 text-sm font-medium text-amber-900">
            面接対策を優先
          </span>
        ) : null}
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {checklistItems.map((item) => (
          <label
            className="flex min-h-12 items-center gap-3 rounded-md border bg-white px-3 py-2 text-sm font-medium"
            key={item.key}
          >
            <input
              checked={Boolean(checklist[item.key])}
              className="h-5 w-5"
              onChange={(event) => updateItem(item.key, event.target.checked)}
              type="checkbox"
            />
            {item.label}
          </label>
        ))}
      </div>

      <div className="mt-4 flex justify-end">
        <Button disabled={saving} onClick={saveChecklist}>
          <Save className="h-4 w-4" />
          {saving ? "保存中..." : "保存"}
        </Button>
      </div>
    </div>
  );
}

function createEmptyChecklist(companyId: string, userId: string): InterviewChecklist {
  const now = new Date().toISOString();
  return {
    id: "",
    user_id: userId,
    company_id: companyId,
    understand_business: false,
    can_explain_why_company: false,
    can_explain_why_industry: false,
    connected_with_experience: false,
    prepared_reverse_questions: false,
    can_explain_after_joining: false,
    can_compare_competitors: false,
    prepared_final_message: false,
    prepared_concern_responses: false,
    created_at: now,
    updated_at: now,
  };
}
