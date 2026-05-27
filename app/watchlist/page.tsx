import { WatchlistPage } from "@/components/watchlist/watchlist-page";

export default function WatchlistRoutePage() {
  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <div>
        <p className="text-sm font-medium text-blue-700">Phase 5.3</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-normal text-slate-950">ウォッチリスト</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          受けたい企業、即応募候補、選考開始待ち、企業返信待ちをまとめて管理します。
        </p>
      </div>
      <WatchlistPage />
    </section>
  );
}
