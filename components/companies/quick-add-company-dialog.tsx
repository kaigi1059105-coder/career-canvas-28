"use client";

import { FormEvent, useState } from "react";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";

import { NextActionSelect } from "@/components/forms/next-action-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  DESIRE_RANK,
  INDUSTRIES,
  NEXT_ACTION_SUGGESTIONS,
  PRIORITY,
  SELECTION_STATUS,
  type DesireRank,
  type NextActionType,
  type Priority,
  type SelectionStatus,
} from "@/lib/constants";

export type QuickAddCompanyInput = {
  name: string;
  industry: string | null;
  deadline_at: string | null;
  selection_status: SelectionStatus;
  next_action_type: NextActionType | null;
  desire_rank: DesireRank | null;
  priority: Priority | null;
};

const initialForm: QuickAddCompanyInput = {
  name: "",
  industry: null,
  deadline_at: null,
  selection_status: "not_applied",
  next_action_type: "analyze_company",
  desire_rank: "a",
  priority: "medium",
};

type QuickAddCompanyDialogProps = {
  onCreate: (input: QuickAddCompanyInput) => Promise<void>;
  triggerClassName?: string;
  defaultOpen?: boolean;
};

export function QuickAddCompanyDialog({ onCreate, triggerClassName, defaultOpen = false }: QuickAddCompanyDialogProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<QuickAddCompanyInput>(initialForm);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.name.trim()) {
      toast.error("企業名を入力してください");
      return;
    }

    setSaving(true);
    try {
      await onCreate({ ...form, name: form.name.trim() });
      toast.success("企業を追加しました");
      setForm(initialForm);
      setOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "企業の追加に失敗しました");
    } finally {
      setSaving(false);
    }
  }

  function handleStatusChange(status: SelectionStatus) {
    setForm({
      ...form,
      selection_status: status,
      next_action_type: NEXT_ACTION_SUGGESTIONS[status]?.[0] ?? form.next_action_type,
    });
  }

  return (
    <>
      <Button className={triggerClassName} onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" />
        クイック追加
      </Button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[rgba(8,10,16,0.55)] p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="animate-rise max-h-[92svh] w-full max-w-xl overflow-hidden rounded-t-3xl border border-slate-200/70 bg-white shadow-pop sm:rounded-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">企業をクイック追加</h2>
                <p className="text-sm text-slate-500">詳細はあとから企業別キャンバスで入力できます。</p>
              </div>
              <Button onClick={() => setOpen(false)} size="icon" variant="ghost">
                <X className="h-4 w-4" />
              </Button>
            </div>
            <form className="max-h-[calc(92svh-5rem)] space-y-4 overflow-y-auto p-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)]" onSubmit={handleSubmit}>
              <div className="grid gap-2">
                <Label htmlFor="company-name">企業名</Label>
                <Input
                  disabled={saving}
                  id="company-name"
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  placeholder="例: リクルート"
                  value={form.name}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="industry">業界</Label>
                <Input
                  disabled={saving}
                  id="industry"
                  list="quick-add-industries"
                  onChange={(event) => setForm({ ...form, industry: event.target.value || null })}
                  placeholder="例: 人材 / SaaS / 買取再販"
                  value={form.industry ?? ""}
                />
                <datalist id="quick-add-industries">
                  {INDUSTRIES.map((industry) => (
                    <option key={industry.value} value={industry.value} />
                  ))}
                </datalist>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="deadline">締切日</Label>
                  <Input
                    disabled={saving}
                    id="deadline"
                    onChange={(event) => setForm({ ...form, deadline_at: event.target.value || null })}
                    type="date"
                    value={form.deadline_at ?? ""}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>選考ステータス</Label>
                  <Select
                    disabled={saving}
                    onChange={(event) => handleStatusChange((event.target.value || "not_applied") as SelectionStatus)}
                    options={SELECTION_STATUS}
                    value={form.selection_status}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>志望度</Label>
                  <Select
                    disabled={saving}
                    onChange={(event) => setForm({ ...form, desire_rank: (event.target.value || null) as DesireRank | null })}
                    options={DESIRE_RANK}
                    value={form.desire_rank ?? ""}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>応募優先度</Label>
                  <Select
                    disabled={saving}
                    onChange={(event) => setForm({ ...form, priority: (event.target.value || null) as Priority | null })}
                    options={PRIORITY}
                    value={form.priority ?? ""}
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label>NEXTアクション</Label>
                <NextActionSelect
                  disabled={saving}
                  onChange={(value) => setForm({ ...form, next_action_type: value })}
                  selectionStatus={form.selection_status}
                  value={form.next_action_type}
                />
              </div>
              <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
                <Button disabled={saving} onClick={() => setOpen(false)} type="button" variant="outline">
                  キャンセル
                </Button>
                <Button disabled={saving} type="submit">
                  {saving ? "追加中..." : "追加する"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
