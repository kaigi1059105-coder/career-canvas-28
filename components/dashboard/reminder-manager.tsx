"use client";

import { FormEvent, useState } from "react";
import { BellPlus, Check } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { REMINDER_TYPES, getOptionLabel, type ReminderType } from "@/lib/constants";
import { formatDateJa } from "@/lib/utils/date";
import type { Company } from "@/types/company";
import type { Reminder } from "@/types/reminder";

export type ReminderInput = {
  title: string;
  company_id: string | null;
  remind_type: ReminderType;
  remind_at: string | null;
  memo: string | null;
};

export function ReminderManager({
  reminders,
  companies,
  onCreate,
  onComplete,
}: {
  reminders: Reminder[];
  companies: Company[];
  onCreate: (input: ReminderInput) => Promise<void>;
  onComplete: (reminder: Reminder) => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [remindType, setRemindType] = useState<ReminderType>("today_morning");
  const [remindAt, setRemindAt] = useState("");
  const [memo, setMemo] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;

    setSaving(true);
    await onCreate({
      title: title.trim(),
      company_id: companyId || null,
      remind_type: remindType,
      remind_at: remindAt ? new Date(remindAt).toISOString() : null,
      memo: memo.trim() || null,
    });
    setSaving(false);
    setTitle("");
    setCompanyId("");
    setRemindType("today_morning");
    setRemindAt("");
    setMemo("");
  }

  const activeReminders = reminders.filter((reminder) => reminder.status === "active");
  const companyById = new Map(companies.map((company) => [company.id, company]));

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-950">リマインド管理</h3>
          <p className="mt-1 text-sm text-slate-500">アプリ内通知として表示します。</p>
        </div>
        <Badge tone="amber">{activeReminders.length}件</Badge>
      </div>

      <form className="mt-4 grid gap-3 rounded-2xl bg-slate-50 p-3" onSubmit={handleSubmit}>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="reminder-title">タイトル</Label>
            <Input
              disabled={saving}
              id="reminder-title"
              onChange={(event) => setTitle(event.target.value)}
              placeholder="例: ES提出前に見直し"
              value={title}
            />
          </div>
          <div className="grid gap-2">
            <Label>企業</Label>
            <Select
              disabled={saving}
              onChange={(event) => setCompanyId(event.target.value)}
              options={companies.map((company) => ({ value: company.id, label: company.name }))}
              placeholder="企業なし"
              value={companyId}
            />
          </div>
          <div className="grid gap-2">
            <Label>リマインド種別</Label>
            <Select
              disabled={saving}
              onChange={(event) => setRemindType((event.target.value || "today_morning") as ReminderType)}
              options={REMINDER_TYPES}
              value={remindType}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="remind-at">日時</Label>
            <Input disabled={saving} id="remind-at" onChange={(event) => setRemindAt(event.target.value)} type="datetime-local" value={remindAt} />
          </div>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="reminder-memo">メモ</Label>
          <Textarea disabled={saving} id="reminder-memo" onChange={(event) => setMemo(event.target.value)} value={memo} />
        </div>
        <div className="flex justify-end">
          <Button disabled={saving || !title.trim()} type="submit">
            <BellPlus className="h-4 w-4" />
            追加する
          </Button>
        </div>
      </form>

      <div className="mt-4 space-y-3">
        {activeReminders.length === 0 ? (
          <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">有効なリマインドはありません。</p>
        ) : (
          activeReminders.slice(0, 8).map((reminder) => {
            const company = reminder.company_id ? companyById.get(reminder.company_id) : null;
            return (
              <div className="rounded-2xl border border-slate-200 p-3" key={reminder.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap gap-2">
                      <Badge tone="amber">{getOptionLabel(REMINDER_TYPES, reminder.remind_type)}</Badge>
                      <span className="text-sm text-slate-500">{formatDateJa(reminder.remind_at)}</span>
                    </div>
                    <p className="mt-2 font-medium text-slate-950">{reminder.title}</p>
                    {company ? <p className="mt-1 text-sm text-slate-500">{company.name}</p> : null}
                  </div>
                  <Button onClick={() => onComplete(reminder)} size="sm" variant="outline">
                    <Check className="h-4 w-4" />
                    完了
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
}
