"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, CalendarDays, CheckSquare, LayoutDashboard, Sunrise } from "lucide-react";

import { cn } from "@/lib/utils/cn";

const mobileNavItems = [
  { href: "/dashboard", label: "ホーム", icon: LayoutDashboard },
  { href: "/focus", label: "今日", icon: Sunrise },
  { href: "/companies", label: "企業", icon: Building2 },
  { href: "/tasks", label: "タスク", icon: CheckSquare },
  { href: "/calendar", label: "締切", icon: CalendarDays },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/80 bg-[var(--app-bottom-bg)] px-2 pb-[calc(env(safe-area-inset-bottom)+0.3rem)] pt-1.5 shadow-[0_-8px_28px_rgba(10,12,20,0.09)] backdrop-blur-md md:hidden">
      <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
        {mobileNavItems.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              className={cn(
                "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-[10.5px] font-medium transition-all duration-150 active:scale-95",
                active ? "text-primary" : "text-slate-500",
              )}
              href={item.href}
              key={item.href}
            >
              <span
                className={cn(
                  "flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-150",
                  active && "bg-primary/10",
                )}
              >
                <Icon className={cn("h-[18px] w-[18px]", active ? "text-primary" : "text-slate-400")} />
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
