"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { usePathname } from "next/navigation";
import { toast } from "sonner";

import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";
import { formatDateJa } from "@/lib/utils/date";
import type { Reminder } from "@/types/reminder";

/** 期限が来ているアクティブなリマインドを表示する通知ベル */
export function NotificationBell() {
  const pathname = usePathname();
  const [dueReminders, setDueReminders] = useState<Reminder[]>([]);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const fetchDueReminders = useCallback(async () => {
    if (!isSupabaseConfigured) return;

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const { data } = await supabase
      .from("reminders")
      .select("*")
      .eq("user_id", user.id)
      .eq("status", "active")
      .not("remind_at", "is", null)
      .lte("remind_at", endOfToday.toISOString())
      .order("remind_at", { ascending: true })
      .limit(20);

    setDueReminders((data as Reminder[] | null) ?? []);
  }, []);

  useEffect(() => {
    void fetchDueReminders();
  }, [fetchDueReminders, pathname]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  async function completeReminder(reminder: Reminder) {
    const supabase = createClient();
    const { error } = await supabase.from("reminders").update({ status: "done" }).eq("id", reminder.id);
    if (error) {
      toast.error("リマインドの更新に失敗しました");
      return;
    }
    setDueReminders((current) => current.filter((item) => item.id !== reminder.id));
    toast.success("リマインドを完了しました");
  }

  const count = dueReminders.length;

  return (
    <div className="relative" ref={containerRef}>
      <button
        aria-expanded={open}
        aria-label={count > 0 ? `期限のリマインドが${count}件あります` : "通知"}
        className={cn(
          "relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors duration-150",
          "hover:bg-slate-100 hover:text-slate-900",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
          open && "bg-slate-100 text-slate-900",
        )}
        onClick={() => setOpen((value) => !value)}
        title="通知"
        type="button"
      >
        <Bell className="h-[18px] w-[18px]" />
        {count > 0 ? (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-red-50">
            {count > 9 ? "9+" : count}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="animate-rise absolute right-0 top-11 z-50 w-80 rounded-xl border border-slate-200 bg-white shadow-pop">
          <div className="flex items-center justify-between border-b border-slate-100 px-3.5 py-2.5">
            <p className="text-sm font-semibold text-slate-950">通知</p>
            <Link
              className="text-xs font-medium text-primary transition-opacity hover:opacity-80"
              href="/dashboard"
              onClick={() => setOpen(false)}
            >
              ダッシュボードで管理
            </Link>
          </div>
          <div className="max-h-80 overflow-y-auto p-1.5">
            {count === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-slate-500">
                期限が来ているリマインドはありません
              </p>
            ) : (
              dueReminders.map((reminder) => (
                <div
                  className="group flex items-start gap-2.5 rounded-lg px-2.5 py-2 transition-colors hover:bg-slate-50"
                  key={reminder.id}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{reminder.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {reminder.remind_at ? formatDateJa(reminder.remind_at) : "日時未設定"}
                    </p>
                  </div>
                  <button
                    aria-label="完了にする"
                    className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 opacity-0 transition-all hover:bg-emerald-50 hover:text-emerald-600 group-hover:opacity-100"
                    onClick={() => void completeReminder(reminder)}
                    title="完了にする"
                    type="button"
                  >
                    <CheckCheck className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
