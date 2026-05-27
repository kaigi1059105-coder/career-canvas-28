"use client";

import { useEffect, useState } from "react";
import { Palette } from "lucide-react";

import { cn } from "@/lib/utils/cn";

const themes = [
  { value: "slate", label: "標準", color: "bg-slate-200" },
  { value: "mint", label: "ミント", color: "bg-emerald-200" },
  { value: "sky", label: "スカイ", color: "bg-blue-200" },
  { value: "rose", label: "ローズ", color: "bg-rose-200" },
  { value: "warm", label: "ウォーム", color: "bg-amber-200" },
] as const;

type BackgroundTheme = (typeof themes)[number]["value"];

const storageKey = "career-canvas-bg-theme";

export function BackgroundThemeControl() {
  const [theme, setTheme] = useState<BackgroundTheme>("slate");

  useEffect(() => {
    const saved = window.localStorage.getItem(storageKey) as BackgroundTheme | null;
    if (saved && themes.some((item) => item.value === saved)) {
      setTheme(saved);
      document.documentElement.dataset.bgTheme = saved;
    }
  }, []);

  function changeTheme(nextTheme: BackgroundTheme) {
    setTheme(nextTheme);
    document.documentElement.dataset.bgTheme = nextTheme;
    window.localStorage.setItem(storageKey, nextTheme);
  }

  return (
    <div className="hidden items-center gap-1 rounded-2xl border border-slate-200 bg-white/70 p-1 shadow-sm sm:flex">
      <span className="flex h-8 w-8 items-center justify-center text-slate-500" title="背景色">
        <Palette className="h-4 w-4" />
      </span>
      {themes.map((item) => (
        <button
          aria-label={`背景: ${item.label}`}
          className={cn(
            "h-7 w-7 rounded-xl border border-white ring-1 ring-slate-200 transition hover:scale-105",
            item.color,
            theme === item.value && "ring-2 ring-slate-900",
          )}
          key={item.value}
          onClick={() => changeTheme(item.value)}
          type="button"
        />
      ))}
    </div>
  );
}

