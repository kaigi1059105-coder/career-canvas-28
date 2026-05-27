import { RecommendationsPage as RecommendationsPageContent } from "@/components/recommendations/recommendations-page";

export default function RecommendationsPage() {
  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <div>
        <p className="text-sm font-medium text-blue-700">Phase 5.3</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-normal text-slate-950">おすすめ企業</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          登録済み企業の業界・タグをもとに、応募候補をモック推薦します。締切が近い候補を先に確認し、すぐ企業管理へ追加できます。
        </p>
      </div>
      <RecommendationsPageContent />
    </section>
  );
}
