"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";

import { LogoutButton } from "@/components/auth/logout-button";
import { BackgroundThemeControl, ThemeModeToggle } from "@/components/layout/background-theme-control";
import { NotificationBell } from "@/components/layout/notification-bell";
import { Button } from "@/components/ui/button";

const titleByPath = [
  { path: "/dashboard", title: "ダッシュボード", subtitle: "今日やることを一目で確認" },
  { path: "/focus", title: "今日の優先対応", subtitle: "迷わず動くための朝の判断画面" },
  { path: "/companies", title: "企業管理", subtitle: "応募候補と選考状況を整理" },
  { path: "/tasks", title: "タスク", subtitle: "期限付きの作業を管理" },
  { path: "/calendar", title: "締切リスト", subtitle: "締切と予定を時系列で確認" },
  { path: "/internships", title: "インターン情報", subtitle: "受けたい候補を拾って即追加" },
  { path: "/ai-analysis", title: "AI支援", subtitle: "企業分析と選考対策を作成" },
  { path: "/recommendations", title: "おすすめ企業", subtitle: "登録企業をもとに候補を広げる" },
  { path: "/es-library", title: "ESライブラリ", subtitle: "共通で使えるES素材を管理" },
  { path: "/watchlist", title: "ウォッチリスト", subtitle: "気になる企業を一時保存" },
];

export function TopNav() {
  const pathname = usePathname();
  const current = titleByPath.find((item) => pathname === item.path || pathname.startsWith(`${item.path}/`));

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-[var(--app-bg-soft)] backdrop-blur-md">
      <div className="flex h-14 items-center justify-between gap-3 px-3 sm:px-4 md:h-16 md:px-8">
        <div className="min-w-0">
          <div className="flex items-center gap-2 md:hidden">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-[10px] font-bold text-[#fff]">
              28
            </span>
            <span className="text-[11px] font-semibold text-slate-500">Career Canvas</span>
          </div>
          <h1 className="truncate text-base font-semibold tracking-tight text-slate-950 md:text-lg">
            {current?.title ?? "就活管理OS"}
          </h1>
          <p className="mt-0.5 hidden truncate text-[13px] text-slate-500 lg:block">
            {current?.subtitle ?? "28卒サマーインターン管理"}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <NotificationBell />
          <ThemeModeToggle />
          <BackgroundThemeControl className="hidden sm:block" />
          <div className="mx-1 hidden h-5 w-px bg-slate-200 sm:block" />
          <Button asChild size="sm">
            <Link href="/companies?new=1">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">企業追加</span>
            </Link>
          </Button>
          <LogoutButton className="md:hidden" iconOnly variant="ghost" />
        </div>
      </div>
    </header>
  );
}
