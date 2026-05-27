"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, BookOpenText, Bot, Building2, CalendarDays, CheckSquare, RadioTower, Sparkles, Star, Sunrise } from "lucide-react";

import { cn } from "@/lib/utils/cn";

const navItems = [
  { href: "/dashboard", label: "ダッシュボード", icon: BarChart3 },
  { href: "/focus", label: "今日の優先対応", icon: Sunrise },
  { href: "/companies", label: "企業一覧", icon: Building2 },
  { href: "/watchlist", label: "ウォッチリスト", icon: Star },
  { href: "/tasks", label: "タスク", icon: CheckSquare },
  { href: "/es-library", label: "ESライブラリ", icon: BookOpenText },
  { href: "/calendar", label: "締切リスト", icon: CalendarDays },
  { href: "/internships", label: "インターン情報", icon: RadioTower },
  { href: "/ai-analysis", label: "AI支援", icon: Bot },
  { href: "/recommendations", label: "おすすめ", icon: Sparkles },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-slate-200/80 bg-[var(--app-sidebar-bg)] backdrop-blur md:block">
      <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-5">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-sm font-bold text-white shadow-sm">
          28
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-950">Career Canvas 28</p>
          <p className="text-xs text-slate-500">Summer Intern OS</p>
        </div>
      </div>
      <nav className="space-y-1 px-3 py-4">
        {navItems.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition",
                "hover:bg-slate-100 hover:text-slate-950",
                active && "bg-[var(--app-active-bg)] text-[var(--app-active-text)] shadow-sm ring-1 ring-blue-100",
              )}
              href={item.href}
              key={item.href}
            >
              <Icon className={cn("h-4 w-4 text-slate-400 transition group-hover:text-slate-700", active && "text-[var(--app-active-text)]")} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
