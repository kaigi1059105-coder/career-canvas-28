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
import type { Option } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { joinLineList, normalizeText, parseLineList } from "@/lib/utils/text-list";
import type { SelectionEvent, SelectionEventInsert, SelectionEventUpdate } from "@/types/strategy";

type InterviewPrepEditorProps = {
  companyId: string;
  userId: string;
};

const EVENT_TYPES = [
  { value: "group_discussion", label: "GD" },
  { value: "first_interview", label: "1次面接" },
  { value: "second_interview", label: "2次面接" },
  { value: "final_interview", label: "最終面接" },
  { value: "briefing", label: "説明会" },
  { value: "ob_og_visit", label: "OB/OG訪問" },
] as const satisfies readonly Option<string>[];

export function InterviewPrepEditor({ companyId, userId }: InterviewPrepEditorProps) {
  const [events, setEvents] = useState<SelectionEvent[]>([]);
  const [newEventType, setNewEventType] = useState("first_interview");
  const [newEventDate, setNewEventDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("selection_events")
      .select("*")
      .eq("company_id", companyId)
      .eq("user_id", userId)
      .order("event_date", { ascending: true });

    if (error) toast.error("面接対策の取得に失敗しました");
    setEvents(data ?? []);
    setLoading(false);
  }, [companyId, userId]);

  useEffect(() => {
    void fetchEvents();
  }, [fetchEvents]);

  function updateEvent<K extends keyof SelectionEvent>(id: string, key: K, value: SelectionEvent[K]) {
    setEvents((current) => current.map((event) => (event.id === id ? { ...event, [key]: value } : event)));
  }

  async function createEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreating(true);
    const payload: SelectionEventInsert = {
      user_id: userId,
      company_id: companyId,
      event_type: newEventType,
      event_date: newEventDate ? new Date(newEventDate).toISOString() : null,
      result: null,
      questions: [],
      reflection: null,
      next_action: null,
    };

    const supabase = createClient();
    const { error } = await supabase.from("selection_events").insert(payload);
    setCreating(false);

    if (error) {
      toast.error("面接対策の追加に失敗しました");
      return;
    }

    toast.success("面接対策を追加しました");
    setNewEventType("first_interview");
    setNewEventDate("");
    await fetchEvents();
  }

  async function saveEvent(event: SelectionEvent) {
    setSavingId(event.id);
    const payload: SelectionEventUpdate = {
      event_type: event.event_type,
      event_date: event.event_date,
      result: normalizeText(event.result),
      questions: event.questions ?? [],
      reflection: normalizeText(event.reflection),
      next_action: normalizeText(event.next_action),
      updated_at: new Date().toISOString(),
    };

    const supabase = createClient();
    const { error } = await supabase
      .from("selection_events")
      .update(payload)
      .eq("id", event.id)
      .eq("user_id", userId)
      .eq("company_id", companyId);
    setSavingId(null);

    if (error) {
      toast.error("面接対策の保存に失敗しました");
      return;
    }

    toast.success("面接対策を保存しました");
    await fetchEvents();
  }

  async function deleteEvent(event: SelectionEvent) {
    setSavingId(event.id);
    const supabase = createClient();
    const { error } = await supabase
      .from("selection_events")
      .delete()
      .eq("id", event.id)
      .eq("user_id", userId)
      .eq("company_id", companyId);
    setSavingId(null);

    if (error) {
      toast.error("面接対策の削除に失敗しました");
      return;
    }

    toast.success("面接対策を削除しました");
    await fetchEvents();
  }

  if (loading) return <Skeleton className="h-56 w-full" />;

  return (
    <div className="space-y-5">
      <form className="rounded-md border bg-slate-50 p-4" onSubmit={createEvent}>
        <div className="flex items-center gap-2 font-semibold">
          <Plus className="h-4 w-4 text-blue-700" />
          面接・GD予定を追加
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-[1fr_220px]">
          <div className="grid gap-2">
            <Label>種別</Label>
            <Select disabled={creating} onChange={(event) => setNewEventType(event.target.value || "first_interview")} options={EVENT_TYPES} value={newEventType} />
          </div>
          <div className="grid gap-2">
            <Label>日時</Label>
            <Input disabled={creating} onChange={(event) => setNewEventDate(event.target.value)} type="datetime-local" value={newEventDate} />
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <Button disabled={creating} type="submit">
            {creating ? "追加中..." : "追加する"}
          </Button>
        </div>
      </form>

      {events.length === 0 ? (
        <p className="rounded-md bg-slate-50 p-4 text-sm text-muted-foreground">まだ面接対策メモがありません。</p>
      ) : (
        <div className="space-y-4">
          {events.map((event) => (
            <article className="rounded-md border p-4" key={event.id}>
              <div className="grid gap-4 md:grid-cols-[1fr_220px]">
                <div className="grid gap-2">
                  <Label>種別</Label>
                  <Select
                    onChange={(input) => updateEvent(event.id, "event_type", input.target.value || "first_interview")}
                    options={EVENT_TYPES}
                    value={event.event_type}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>日時</Label>
                  <Input
                    onChange={(input) =>
                      updateEvent(event.id, "event_date", input.target.value ? new Date(input.target.value).toISOString() : null)
                    }
                    type="datetime-local"
                    value={toDateTimeInputValue(event.event_date)}
                  />
                </div>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label>想定質問</Label>
                  <Textarea
                    onChange={(input) => updateEvent(event.id, "questions", parseLineList(input.target.value))}
                    placeholder={"1行に1問ずつ入力"}
                    value={joinLineList(event.questions)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>回答方針・絶対に言う一言</Label>
                  <Textarea onChange={(input) => updateEvent(event.id, "next_action", input.target.value || null)} value={event.next_action ?? ""} />
                </div>
                <div className="grid gap-2">
                  <Label>面接後の反省</Label>
                  <Textarea onChange={(input) => updateEvent(event.id, "reflection", input.target.value || null)} value={event.reflection ?? ""} />
                </div>
                <div className="grid gap-2">
                  <Label>結果・次回に活かすこと</Label>
                  <Textarea onChange={(input) => updateEvent(event.id, "result", input.target.value || null)} value={event.result ?? ""} />
                </div>
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <Button disabled={savingId === event.id} onClick={() => deleteEvent(event)} variant="outline">
                  <Trash2 className="h-4 w-4" />
                  削除
                </Button>
                <Button disabled={savingId === event.id} onClick={() => saveEvent(event)}>
                  <Save className="h-4 w-4" />
                  {savingId === event.id ? "保存中..." : "保存"}
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function toDateTimeInputValue(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 16);
}
