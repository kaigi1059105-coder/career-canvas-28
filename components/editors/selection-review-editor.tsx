"use client";

import { FormEvent, type ReactNode, useCallback, useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  REVIEW_FEELINGS,
  SELECTION_REVIEW_RESULTS,
  SELECTION_REVIEW_TYPES,
  type ReviewFeeling,
  type SelectionReviewResult,
  type SelectionReviewType,
} from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { toDateInputValue } from "@/lib/utils/date";
import { normalizeText } from "@/lib/utils/text-list";
import type { SelectionReview, SelectionReviewInsert, SelectionReviewUpdate } from "@/types/strategy";

type SelectionReviewEditorProps = {
  companyId: string;
  userId: string;
};

type NewReviewForm = {
  review_type: SelectionReviewType;
  event_date: string;
  feeling: ReviewFeeling | "";
  result: SelectionReviewResult;
};

const initialForm: NewReviewForm = {
  review_type: "interview",
  event_date: "",
  feeling: "",
  result: "unknown",
};

export function SelectionReviewEditor({ companyId, userId }: SelectionReviewEditorProps) {
  const [reviews, setReviews] = useState<SelectionReview[]>([]);
  const [newReview, setNewReview] = useState<NewReviewForm>(initialForm);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("selection_reviews")
      .select("*")
      .eq("company_id", companyId)
      .eq("user_id", userId)
      .order("event_date", { ascending: false });

    if (error) toast.error("選考後レビューの取得に失敗しました");
    setReviews(data ?? []);
    setLoading(false);
  }, [companyId, userId]);

  useEffect(() => {
    void fetchReviews();
  }, [fetchReviews]);

  function updateReview<K extends keyof SelectionReview>(id: string, key: K, value: SelectionReview[K]) {
    setReviews((current) => current.map((review) => (review.id === id ? { ...review, [key]: value } : review)));
  }

  async function createReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreating(true);

    const payload: SelectionReviewInsert = {
      user_id: userId,
      company_id: companyId,
      review_type: newReview.review_type,
      event_date: newReview.event_date || null,
      feeling: newReview.feeling || null,
      asked_questions: null,
      answered_well: null,
      stumbled_questions: null,
      interviewer_reaction: null,
      good_points: null,
      improvement_points: null,
      next_improvement: null,
      result: newReview.result,
      memo: null,
    };

    const supabase = createClient();
    const { error } = await supabase.from("selection_reviews").insert(payload);
    setCreating(false);

    if (error) {
      toast.error("選考後レビューの追加に失敗しました");
      return;
    }

    toast.success("選考後レビューを追加しました");
    setNewReview(initialForm);
    await fetchReviews();
  }

  async function saveReview(review: SelectionReview) {
    setSavingId(review.id);
    const payload: SelectionReviewUpdate = {
      review_type: review.review_type,
      event_date: review.event_date,
      feeling: review.feeling,
      asked_questions: normalizeText(review.asked_questions),
      answered_well: normalizeText(review.answered_well),
      stumbled_questions: normalizeText(review.stumbled_questions),
      interviewer_reaction: normalizeText(review.interviewer_reaction),
      good_points: normalizeText(review.good_points),
      improvement_points: normalizeText(review.improvement_points),
      next_improvement: normalizeText(review.next_improvement),
      result: review.result,
      memo: normalizeText(review.memo),
      updated_at: new Date().toISOString(),
    };

    const supabase = createClient();
    const { error } = await supabase
      .from("selection_reviews")
      .update(payload)
      .eq("id", review.id)
      .eq("user_id", userId)
      .eq("company_id", companyId);
    setSavingId(null);

    if (error) {
      toast.error("選考後レビューの保存に失敗しました");
      return;
    }

    toast.success("選考後レビューを保存しました");
    await fetchReviews();
  }

  async function deleteReview(review: SelectionReview) {
    setSavingId(review.id);
    const supabase = createClient();
    const { error } = await supabase
      .from("selection_reviews")
      .delete()
      .eq("id", review.id)
      .eq("user_id", userId)
      .eq("company_id", companyId);
    setSavingId(null);

    if (error) {
      toast.error("選考後レビューの削除に失敗しました");
      return;
    }

    toast.success("選考後レビューを削除しました");
    await fetchReviews();
  }

  if (loading) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="space-y-5">
      <form className="rounded-md border bg-slate-50 p-4" onSubmit={createReview}>
        <div className="flex items-center gap-2 font-semibold">
          <Plus className="h-4 w-4 text-blue-700" />
          レビューを追加
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-4">
          <Field label="選考種別">
            <Select
              disabled={creating}
              onChange={(event) => setNewReview((current) => ({ ...current, review_type: event.target.value as SelectionReviewType }))}
              options={SELECTION_REVIEW_TYPES}
              value={newReview.review_type}
            />
          </Field>
          <Field label="実施日">
            <Input
              disabled={creating}
              onChange={(event) => setNewReview((current) => ({ ...current, event_date: event.target.value }))}
              type="date"
              value={newReview.event_date}
            />
          </Field>
          <Field label="手応え">
            <Select
              disabled={creating}
              onChange={(event) => setNewReview((current) => ({ ...current, feeling: event.target.value as ReviewFeeling | "" }))}
              options={REVIEW_FEELINGS}
              placeholder="未設定"
              value={newReview.feeling}
            />
          </Field>
          <Field label="結果">
            <Select
              disabled={creating}
              onChange={(event) => setNewReview((current) => ({ ...current, result: event.target.value as SelectionReviewResult }))}
              options={SELECTION_REVIEW_RESULTS}
              value={newReview.result}
            />
          </Field>
        </div>
        <div className="mt-4 flex justify-end">
          <Button disabled={creating} type="submit">
            {creating ? "追加中..." : "追加する"}
          </Button>
        </div>
      </form>

      {reviews.length === 0 ? (
        <p className="rounded-md bg-slate-50 p-4 text-sm text-muted-foreground">まだ選考後レビューはありません。</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <article className="rounded-md border p-4" key={review.id}>
              <div className="grid gap-4 md:grid-cols-4">
                <Field label="選考種別">
                  <Select
                    onChange={(event) => updateReview(review.id, "review_type", event.target.value as SelectionReviewType)}
                    options={SELECTION_REVIEW_TYPES}
                    value={review.review_type}
                  />
                </Field>
                <Field label="実施日">
                  <Input
                    onChange={(event) => updateReview(review.id, "event_date", event.target.value || null)}
                    type="date"
                    value={toDateInputValue(review.event_date)}
                  />
                </Field>
                <Field label="手応え">
                  <Select
                    onChange={(event) => updateReview(review.id, "feeling", (event.target.value || null) as ReviewFeeling | null)}
                    options={REVIEW_FEELINGS}
                    placeholder="未設定"
                    value={review.feeling ?? ""}
                  />
                </Field>
                <Field label="結果">
                  <Select
                    onChange={(event) => updateReview(review.id, "result", event.target.value as SelectionReviewResult)}
                    options={SELECTION_REVIEW_RESULTS}
                    value={review.result}
                  />
                </Field>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <TextareaField label="聞かれた質問" onChange={(value) => updateReview(review.id, "asked_questions", value)} value={review.asked_questions} />
                <TextareaField label="答えられた質問" onChange={(value) => updateReview(review.id, "answered_well", value)} value={review.answered_well} />
                <TextareaField label="詰まった質問" onChange={(value) => updateReview(review.id, "stumbled_questions", value)} value={review.stumbled_questions} />
                <TextareaField label="面接官や社員の反応" onChange={(value) => updateReview(review.id, "interviewer_reaction", value)} value={review.interviewer_reaction} />
                <TextareaField label="良かった点" onChange={(value) => updateReview(review.id, "good_points", value)} value={review.good_points} />
                <TextareaField label="改善点" onChange={(value) => updateReview(review.id, "improvement_points", value)} value={review.improvement_points} />
                <TextareaField label="次回に活かすこと" onChange={(value) => updateReview(review.id, "next_improvement", value)} value={review.next_improvement} />
                <TextareaField label="メモ" onChange={(value) => updateReview(review.id, "memo", value)} value={review.memo} />
              </div>

              <div className="mt-4 flex justify-end gap-2">
                <Button disabled={savingId === review.id} onClick={() => deleteReview(review)} variant="outline">
                  <Trash2 className="h-4 w-4" />
                  削除
                </Button>
                <Button disabled={savingId === review.id} onClick={() => saveReview(review)}>
                  <Save className="h-4 w-4" />
                  {savingId === review.id ? "保存中..." : "保存"}
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function TextareaField({ label, value, onChange }: { label: string; value: string | null; onChange: (value: string | null) => void }) {
  return (
    <Field label={label}>
      <Textarea onChange={(event) => onChange(event.target.value || null)} value={value ?? ""} />
    </Field>
  );
}
