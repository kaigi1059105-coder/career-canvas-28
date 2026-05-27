"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { ES_COMPLETION_STATUS, type EsCompletionStatus } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { toDateInputValue } from "@/lib/utils/date";
import { normalizeText } from "@/lib/utils/text-list";
import type { EsLibraryItem, EsQuestion, EsQuestionInsert, EsQuestionUpdate } from "@/types/es";

type ESQuestionEditorProps = {
  companyId: string;
  userId: string;
};

type NewQuestionForm = {
  question: string;
  word_limit: string;
  deadline_at: string;
};

export function ESQuestionEditor({ companyId, userId }: ESQuestionEditorProps) {
  const [questions, setQuestions] = useState<EsQuestion[]>([]);
  const [libraryItems, setLibraryItems] = useState<EsLibraryItem[]>([]);
  const [newQuestion, setNewQuestion] = useState<NewQuestionForm>({ question: "", word_limit: "", deadline_at: "" });
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const [questionsResult, libraryResult] = await Promise.all([
      supabase
        .from("es_questions")
        .select("*")
        .eq("company_id", companyId)
        .eq("user_id", userId)
        .order("deadline_at", { ascending: true }),
      supabase.from("es_library_items").select("*").eq("user_id", userId).order("updated_at", { ascending: false }),
    ]);

    if (questionsResult.error) toast.error("ES設問の取得に失敗しました");
    if (libraryResult.error) toast.error("ESライブラリの取得に失敗しました");
    setQuestions(questionsResult.data ?? []);
    setLibraryItems(libraryResult.data ?? []);
    setLoading(false);
  }, [companyId, userId]);

  useEffect(() => {
    void fetchQuestions();
  }, [fetchQuestions]);

  function updateQuestion<K extends keyof EsQuestion>(id: string, key: K, value: EsQuestion[K]) {
    setQuestions((current) => current.map((question) => (question.id === id ? { ...question, [key]: value } : question)));
  }

  function applyLibraryItem(questionId: string, libraryItemId: string) {
    const item = libraryItems.find((libraryItem) => libraryItem.id === libraryItemId);
    if (!item) return;

    setQuestions((current) =>
      current.map((question) =>
        question.id === questionId
          ? {
              ...question,
              used_episode: item.title,
              draft_text: question.draft_text || item.body,
              memo: question.memo ? `${question.memo}\n参照ES素材: ${item.title}` : `参照ES素材: ${item.title}`,
            }
          : question,
      ),
    );
  }

  async function createQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newQuestion.question.trim()) return;

    setCreating(true);
    const payload: EsQuestionInsert = {
      user_id: userId,
      company_id: companyId,
      question: newQuestion.question.trim(),
      word_limit: newQuestion.word_limit ? Number(newQuestion.word_limit) : null,
      deadline_at: newQuestion.deadline_at || null,
      draft_text: null,
      revised_text: null,
      final_text: null,
      used_episode: null,
      completion_status: "not_started",
      submitted_at: null,
      memo: null,
    };

    const supabase = createClient();
    const { error } = await supabase.from("es_questions").insert(payload);
    setCreating(false);

    if (error) {
      toast.error("ES設問の追加に失敗しました");
      return;
    }

    toast.success("ES設問を追加しました");
    setNewQuestion({ question: "", word_limit: "", deadline_at: "" });
    await fetchQuestions();
  }

  async function saveQuestion(question: EsQuestion) {
    setSavingId(question.id);
    const payload: EsQuestionUpdate = {
      question: question.question.trim(),
      word_limit: question.word_limit,
      deadline_at: question.deadline_at,
      draft_text: normalizeText(question.draft_text),
      revised_text: normalizeText(question.revised_text),
      final_text: normalizeText(question.final_text),
      used_episode: normalizeText(question.used_episode),
      completion_status: question.completion_status,
      submitted_at:
        question.completion_status === "submitted"
          ? question.submitted_at ?? new Date().toISOString()
          : question.submitted_at,
      memo: normalizeText(question.memo),
      updated_at: new Date().toISOString(),
    };

    const supabase = createClient();
    const { error } = await supabase
      .from("es_questions")
      .update(payload)
      .eq("id", question.id)
      .eq("user_id", userId)
      .eq("company_id", companyId);
    setSavingId(null);

    if (error) {
      toast.error("ES設問の保存に失敗しました");
      return;
    }

    toast.success("ES設問を保存しました");
    await fetchQuestions();
  }

  async function deleteQuestion(question: EsQuestion) {
    setSavingId(question.id);
    const supabase = createClient();
    const { error } = await supabase
      .from("es_questions")
      .delete()
      .eq("id", question.id)
      .eq("user_id", userId)
      .eq("company_id", companyId);
    setSavingId(null);

    if (error) {
      toast.error("ES設問の削除に失敗しました");
      return;
    }

    toast.success("ES設問を削除しました");
    await fetchQuestions();
  }

  if (loading) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="space-y-5">
      <form className="rounded-md border bg-slate-50 p-4" onSubmit={createQuestion}>
        <div className="flex items-center gap-2 font-semibold">
          <Plus className="h-4 w-4 text-blue-700" />
          ES設問を追加
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-[1fr_140px_160px]">
          <div className="grid gap-2">
            <Label>設問</Label>
            <Input
              disabled={creating}
              onChange={(event) => setNewQuestion((current) => ({ ...current, question: event.target.value }))}
              placeholder="あなたらしさが伝わる経験を教えてください"
              value={newQuestion.question}
            />
          </div>
          <div className="grid gap-2">
            <Label>文字数</Label>
            <Input
              disabled={creating}
              min={0}
              onChange={(event) => setNewQuestion((current) => ({ ...current, word_limit: event.target.value }))}
              type="number"
              value={newQuestion.word_limit}
            />
          </div>
          <div className="grid gap-2">
            <Label>締切</Label>
            <Input
              disabled={creating}
              onChange={(event) => setNewQuestion((current) => ({ ...current, deadline_at: event.target.value }))}
              type="date"
              value={newQuestion.deadline_at}
            />
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <Button disabled={creating || !newQuestion.question.trim()} type="submit">
            {creating ? "追加中..." : "追加する"}
          </Button>
        </div>
      </form>

      {questions.length === 0 ? (
        <p className="rounded-md bg-slate-50 p-4 text-sm text-muted-foreground">まだES設問がありません。</p>
      ) : (
        <div className="space-y-4">
          {questions.map((question) => (
            <article className="rounded-md border p-4" key={question.id}>
              <div className="grid gap-4 md:grid-cols-[1fr_140px_160px_160px]">
                <div className="grid gap-2">
                  <Label>設問</Label>
                  <Textarea
                    onChange={(event) => updateQuestion(question.id, "question", event.target.value)}
                    value={question.question}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>文字数</Label>
                  <Input
                    min={0}
                    onChange={(event) =>
                      updateQuestion(question.id, "word_limit", event.target.value ? Number(event.target.value) : null)
                    }
                    type="number"
                    value={question.word_limit ?? ""}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>締切</Label>
                  <Input
                    onChange={(event) => updateQuestion(question.id, "deadline_at", event.target.value || null)}
                    type="date"
                    value={toDateInputValue(question.deadline_at)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>完成度</Label>
                  <Select
                    onChange={(event) =>
                      updateQuestion(
                        question.id,
                        "completion_status",
                        (event.target.value || "not_started") as EsCompletionStatus,
                      )
                    }
                    options={ES_COMPLETION_STATUS}
                    value={question.completion_status}
                  />
                </div>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="grid gap-2 md:col-span-2">
                  <Label>ESライブラリから参照</Label>
                  <Select
                    onChange={(event) => applyLibraryItem(question.id, event.target.value)}
                    options={libraryItems.map((item) => ({ value: item.id, label: item.title }))}
                    placeholder={libraryItems.length > 0 ? "共通ES素材を選択" : "ESライブラリに素材がありません"}
                    value=""
                  />
                  <p className="text-xs text-muted-foreground">
                    選択すると、素材タイトルを「使用するエピソード」に入れ、下書きが空なら本文を入れます。
                  </p>
                </div>
                <div className="grid gap-2">
                  <Label>使用するエピソード</Label>
                  <Textarea
                    onChange={(event) => updateQuestion(question.id, "used_episode", event.target.value || null)}
                    value={question.used_episode ?? ""}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>メモ</Label>
                  <Textarea onChange={(event) => updateQuestion(question.id, "memo", event.target.value || null)} value={question.memo ?? ""} />
                </div>
                <div className="grid gap-2">
                  <Label>下書き</Label>
                  <Textarea
                    onChange={(event) => updateQuestion(question.id, "draft_text", event.target.value || null)}
                    value={question.draft_text ?? ""}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>添削後</Label>
                  <Textarea
                    onChange={(event) => updateQuestion(question.id, "revised_text", event.target.value || null)}
                    value={question.revised_text ?? ""}
                  />
                </div>
                <div className="grid gap-2 md:col-span-2">
                  <Label>提出版</Label>
                  <Textarea
                    onChange={(event) => updateQuestion(question.id, "final_text", event.target.value || null)}
                    value={question.final_text ?? ""}
                  />
                </div>
              </div>

              <div className="mt-4 flex justify-end gap-2">
                <Button disabled={savingId === question.id} onClick={() => deleteQuestion(question)} variant="outline">
                  <Trash2 className="h-4 w-4" />
                  削除
                </Button>
                <Button disabled={savingId === question.id || !question.question.trim()} onClick={() => saveQuestion(question)}>
                  <Save className="h-4 w-4" />
                  {savingId === question.id ? "保存中..." : "保存"}
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
