"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Building2, CalendarDays, CheckSquare, Sunrise } from "lucide-react";

import { cn } from "@/lib/utils/cn";

const mobileNavItems = [
  { href: "/dashboard", label: "ホーム", icon: BarChart3 },
  { href: "/focus", label: "今日", icon: Sunrise },
  { href: "/companies", label: "企業", icon: Building2 },
  { href: "/tasks", label: "タスク", icon: CheckSquare },
  { href: "/calendar", label: "締切", icon: CalendarDays },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-[var(--app-bottom-bg)] px-2 pb-[calc(env(safe-area-inset-bottom)+0.35rem)] pt-2 shadow-[0_-10px_30px_rgba(15,23,42,0.08)] backdrop-blur md:hidden">
      <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
        {mobileNavItems.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              className={cn(
                "flex min-h-12 flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-medium text-slate-500 transition active:scale-95",
                active && "bg-[var(--app-active-bg)] text-[var(--app-active-text)]",
              )}
              href={item.href}
              key={item.href}
            >
              <Icon className={cn("h-5 w-5", active ? "text-[var(--app-active-text)]" : "text-slate-400")} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
