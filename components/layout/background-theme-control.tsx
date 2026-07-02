"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Moon, Palette, Sun } from "lucide-react";

import { cn } from "@/lib/utils/cn";

const themes = [
  { value: "slate", label: "標準", color: "#94a3b8" },
  { value: "mint", label: "ミント", color: "#34d399" },
  { value: "sky", label: "スカイ", color: "#60a5fa" },
  { value: "rose", label: "ローズ", color: "#fb7185" },
  { value: "warm", label: "ウォーム", color: "#fbbf24" },
] as const;

type BackgroundTheme = (typeof themes)[number]["value"];

const tintStorageKey = "career-canvas-bg-theme";
const modeStorageKey = "career-canvas-color-mode";

/** ライト/ダーク切り替えボタン */
export function ThemeModeToggle({ className }: { className?: string }) {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    window.localStorage.setItem(modeStorageKey, next ? "dark" : "light");
  }

  return (
    <button
      aria-label={isDark ? "ライトモードに切り替え" : "ダークモードに切り替え"}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors duration-150",
        "hover:bg-slate-100 hover:text-slate-900",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
        className,
      )}
      onClick={toggle}
      title={isDark ? "ライトモード" : "ダークモード"}
      type="button"
    >
      {mounted && isDark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
    </button>
  );
}

/** 背景ティント選択（パレットのポップオーバー） */
export function BackgroundThemeControl({ className }: { className?: string }) {
  const [theme, setTheme] = useState<BackgroundTheme>("slate");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem(tintStorageKey) as BackgroundTheme | null;
    if (saved && themes.some((item) => item.value === saved)) {
      setTheme(saved);
      document.documentElement.dataset.bgTheme = saved;
    }
  }, []);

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

  function changeTheme(nextTheme: BackgroundTheme) {
    setTheme(nextTheme);
    document.documentElement.dataset.bgTheme = nextTheme;
    window.localStorage.setItem(tintStorageKey, nextTheme);
    setOpen(false);
  }

  return (
    <div className={cn("relative", className)} ref={containerRef}>
      <button
        aria-expanded={open}
        aria-label="背景の色味を変更"
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors duration-150",
          "hover:bg-slate-100 hover:text-slate-900",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
          open && "bg-slate-100 text-slate-900",
        )}
        onClick={() => setOpen((value) => !value)}
        title="背景の色味"
        type="button"
      >
        <Palette className="h-[18px] w-[18px]" />
      </button>
      {open ? (
        <div className="animate-rise absolute right-0 top-11 z-50 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-pop">
          <p className="px-2.5 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            背景の色味
          </p>
          {themes.map((item) => (
            <button
              className={cn(
                "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-slate-700 transition-colors duration-100",
                "hover:bg-slate-100 hover:text-slate-950",
              )}
              key={item.value}
              onClick={() => changeTheme(item.value)}
              type="button"
            >
              <span
                aria-hidden
                className="h-3.5 w-3.5 rounded-full ring-1 ring-inset ring-slate-950/10"
                style={{ backgroundColor: item.color }}
              />
              <span className="flex-1 text-left">{item.label}</span>
              {theme === item.value ? <Check className="h-4 w-4 text-primary" /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
