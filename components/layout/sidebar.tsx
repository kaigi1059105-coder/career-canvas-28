"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpenText,
  Building2,
  CalendarDays,
  CheckSquare,
  LayoutDashboard,
  Plus,
  RadioTower,
  Sparkles,
  Star,
  Sunrise,
  WandSparkles,
} from "lucide-react";

import { LogoutButton } from "@/components/auth/logout-button";
import { cn } from "@/lib/utils/cn";

const navGroups = [
  {
    label: "毎日みる",
    items: [
      { href: "/dashboard", label: "ダッシュボード", icon: LayoutDashboard },
      { href: "/focus", label: "今日の優先対応", icon: Sunrise },
    ],
  },
  {
    label: "選考管理",
    items: [
      { href: "/companies", label: "企業一覧", icon: Building2 },
      { href: "/tasks", label: "タスク", icon: CheckSquare },
      { href: "/calendar", label: "締切リスト", icon: CalendarDays },
      { href: "/watchlist", label: "ウォッチリスト", icon: Star },
    ],
  },
  {
    label: "対策・素材",
    items: [
      { href: "/es-library", label: "ESライブラリ", icon: BookOpenText },
      { href: "/ai-analysis", label: "AI支援", icon: WandSparkles },
    ],
  },
  {
    label: "情報収集",
    items: [
      { href: "/internships", label: "インターン情報", icon: RadioTower },
      { href: "/recommendations", label: "おすすめ企業", icon: Sparkles },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col md:flex"
      style={{
        background: "linear-gradient(180deg, var(--sidebar-bg) 0%, var(--sidebar-bg-deep) 100%)",
        borderRight: "1px solid var(--sidebar-border)",
      }}
    >
      <div className="flex h-16 shrink-0 items-center gap-3 px-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-[13px] font-bold text-[#fff] shadow-[0_2px_8px_rgba(99,102,241,0.4)]">
          28
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold tracking-tight text-[var(--sidebar-fg)]">Career Canvas</p>
          <p className="text-[11px] text-[var(--sidebar-muted)]">28卒 就活管理OS</p>
        </div>
      </div>

      <div className="px-3 pb-2">
        <Link
          className={cn(
            "flex items-center gap-2 rounded-lg border border-[rgba(255,255,255,0.09)] bg-[rgba(255,255,255,0.06)] px-3 py-2 text-[13px] font-medium text-[var(--sidebar-fg)]",
            "transition-colors duration-150 hover:border-[rgba(255,255,255,0.16)] hover:bg-[rgba(255,255,255,0.1)]",
          )}
          href="/companies?new=1"
        >
          <Plus className="h-4 w-4 text-[var(--sidebar-muted)]" />
          企業を追加
        </Link>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-3">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="px-2.5 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--sidebar-muted)]">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                const Icon = item.icon;

                return (
                  <Link
                    className={cn(
                      "group relative flex items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[13.5px] font-medium transition-colors duration-100",
                      active
                        ? "bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-fg)]"
                        : "text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover)] hover:text-[var(--sidebar-fg)]",
                    )}
                    href={item.href}
                    key={item.href}
                  >
                    {active ? (
                      <span className="absolute -left-3 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-r-full bg-indigo-400" />
                    ) : null}
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0 transition-colors duration-100",
                        active ? "text-indigo-300" : "text-[var(--sidebar-muted)] group-hover:text-[var(--sidebar-fg)]",
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-[rgba(255,255,255,0.06)] p-3">
        <LogoutButton
          className={cn(
            "w-full justify-start border-0 bg-transparent px-2.5 text-[13.5px] font-medium text-[var(--sidebar-muted)] shadow-none",
            "hover:bg-[var(--sidebar-hover)] hover:text-[var(--sidebar-fg)]",
          )}
          variant="ghost"
        />
      </div>
    </aside>
  );
}
