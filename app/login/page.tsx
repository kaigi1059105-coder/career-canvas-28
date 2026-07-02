import { CalendarClock, KanbanSquare, Sparkles } from "lucide-react";

import { LoginForm } from "@/components/auth/login-form";

const features = [
  {
    icon: KanbanSquare,
    title: "選考状況をひと目で",
    description: "企業ごとの選考ステータス・締切・次にやることを1画面で整理。",
  },
  {
    icon: CalendarClock,
    title: "締切に追われない",
    description: "危険度の高い締切から自動で並ぶので、毎朝開くだけで迷わない。",
  },
  {
    icon: Sparkles,
    title: "AIが選考対策を支援",
    description: "企業分析・ES添削・面接想定質問・逆質問までAIがサポート。",
  },
];

export default function LoginPage() {
  return (
    <main className="flex min-h-screen bg-[var(--app-bg)]">
      {/* 左: ブランドパネル（PCのみ） */}
      <div
        className="relative hidden w-[46%] flex-col justify-between overflow-hidden p-10 lg:flex"
        style={{ background: "linear-gradient(160deg, #15171f 0%, #101219 55%, #16182c 100%)" }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full opacity-30 blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(99,102,241,0.75), transparent 70%)" }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full opacity-20 blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(139,92,246,0.7), transparent 70%)" }}
        />

        <div className="relative flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-[#fff] shadow-[0_2px_12px_rgba(99,102,241,0.5)]">
            28
          </div>
          <div>
            <p className="text-[15px] font-semibold tracking-tight text-[#eceef6]">Career Canvas</p>
            <p className="text-xs text-[#9299b3]">28卒 就活管理OS</p>
          </div>
        </div>

        <div className="relative space-y-8">
          <h1 className="text-3xl font-semibold leading-snug tracking-tight text-[#f2f4fa]">
            就活のすべてを、
            <br />
            ひとつのキャンバスに。
          </h1>
          <div className="space-y-5">
            {features.map((feature) => (
              <div className="flex items-start gap-3.5" key={feature.title}>
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[rgba(255,255,255,0.07)] ring-1 ring-[rgba(255,255,255,0.1)]">
                  <feature.icon className="h-4 w-4 text-indigo-300" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#e6e9f2]">{feature.title}</p>
                  <p className="mt-0.5 text-[13px] leading-6 text-[#9299b3]">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-[#6b7189]">Career Canvas 28 — Summer Intern OS</p>
      </div>

      {/* 右: フォーム */}
      <div className="flex flex-1 items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-[#fff] shadow-[0_2px_12px_rgba(99,102,241,0.4)]">
              28
            </div>
            <div>
              <p className="text-[15px] font-semibold tracking-tight text-slate-950">Career Canvas</p>
              <p className="text-xs text-slate-500">28卒 就活管理OS</p>
            </div>
          </div>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
