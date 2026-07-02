import { FocusPage } from "@/components/focus/focus-page";

export default function FocusRoutePage() {
  return (
    <section className="mx-auto max-w-7xl space-y-5">
      <div>
        <p className="text-sm font-medium text-primary">Morning Focus</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-normal text-slate-950">今日の優先対応</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          締切、NEXTアクション、応募判断、面接前チェックをまとめて、今日どの企業から触るべきか判断します。
        </p>
      </div>
      <FocusPage />
    </section>
  );
}
