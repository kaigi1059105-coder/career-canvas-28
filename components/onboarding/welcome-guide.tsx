import Link from "next/link";
import { ArrowRight, Building2, CalendarClock, RadioTower, Sunrise, WandSparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const steps = [
  {
    icon: Building2,
    title: "気になる企業を登録する",
    description: "企業名と締切日を入れるだけでOK。詳細はあとから企業別キャンバスで育てられます。",
    href: "/companies?new=1",
    cta: "企業を追加",
  },
  {
    icon: RadioTower,
    title: "インターン情報から候補を拾う",
    description: "28卒向けのインターン・早期選考情報を眺めて、気になったものをワンタップで企業管理に追加。",
    href: "/internships",
    cta: "情報を見る",
  },
  {
    icon: CalendarClock,
    title: "締切とNEXTアクションを設定",
    description: "「次に何をやるか」を企業ごとに1つ決めておくと、優先順位が自動で計算されます。",
    href: "/companies",
    cta: "企業一覧へ",
  },
  {
    icon: Sunrise,
    title: "毎朝「今日の優先対応」を開く",
    description: "締切危険度と志望度から、今日やるべきことだけが並びます。朝の3分で1日の動きが決まります。",
    href: "/focus",
    cta: "見てみる",
  },
  {
    icon: WandSparkles,
    title: "AI支援で選考対策",
    description: "企業分析・ES添削・面接想定質問・逆質問をAIがサポート。対策時間をぐっと短縮できます。",
    href: "/ai-analysis",
    cta: "AI支援へ",
  },
];

export function WelcomeGuide() {
  return (
    <Card className="animate-rise overflow-hidden">
      <div
        className="px-6 pb-8 pt-8 sm:px-8"
        style={{ background: "linear-gradient(150deg, #15171f 0%, #14162a 60%, #1a1638 100%)" }}
      >
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-300">Getting Started</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#f2f4fa]">
          ようこそ！まずは最初の1社を登録しましょう
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#9aa1b8]">
          Career Canvas 28 は、企業ごとの選考状況・締切・ES・面接対策をまとめて管理する就活管理OSです。
          5つのステップで、毎朝開くだけで迷わない状態を作れます。
        </p>
        <Button asChild className="mt-5 bg-[#fff] text-[#15171f] hover:bg-[#e8eaf2]">
          <Link href="/companies?new=1">
            最初の企業を追加する
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
      <div className="grid gap-px bg-slate-100 sm:grid-cols-2 xl:grid-cols-5">
        {steps.map((step, index) => (
          <div className="group flex flex-col bg-white p-5 transition-colors hover:bg-slate-50" key={step.title}>
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                {index + 1}
              </span>
              <step.icon className="h-4 w-4 text-slate-400 transition-colors group-hover:text-primary" />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-950">{step.title}</p>
            <p className="mt-1.5 flex-1 text-[13px] leading-6 text-slate-500">{step.description}</p>
            <Link
              className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-primary transition-opacity hover:opacity-80"
              href={step.href}
            >
              {step.cta}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ))}
      </div>
    </Card>
  );
}
