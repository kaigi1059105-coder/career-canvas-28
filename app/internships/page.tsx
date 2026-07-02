import { InternshipPostsPage } from "@/components/internships/internship-posts-page";

export default function InternshipsPage() {
  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <div>
        <p className="text-sm font-medium text-primary">Internships</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-normal text-slate-950">28卒インターン情報</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          受けたい企業やおすすめ企業をピックアップし、CSV取り込みや手動登録から企業管理へすぐ追加できます。
        </p>
      </div>
      <InternshipPostsPage />
    </section>
  );
}
