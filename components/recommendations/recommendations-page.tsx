"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, RefreshCw, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { RecommendationCard } from "@/components/recommendations/recommendation-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getMockRecommendations } from "@/lib/ai/mock-recommendations";
import type { MockRecommendation } from "@/lib/ai/types";
import {
  buildRecommendationCompanyInsert,
  buildRecommendationCompanyLinkInsert,
  isNearDeadlineRecommendation,
  sortRecommendationsByDeadlineAndScore,
} from "@/lib/recommendations/recommendation-company";
import { createClient } from "@/lib/supabase/client";
import type { Company } from "@/types/company";

export function RecommendationsPage() {
  const router = useRouter();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingName, setSavingName] = useState<string | null>(null);

  const fetchCompanies = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError || !session?.user) {
      toast.error("ログインが必要です");
      router.replace("/login");
      setLoading(false);
      return;
    }

    setUserId(session.user.id);
    const { data, error } = await supabase
      .from("companies")
      .select("*")
      .eq("user_id", session.user.id)
      .order("updated_at", { ascending: false });

    if (error) {
      toast.error("企業データの取得に失敗しました");
      setCompanies([]);
    } else {
      setCompanies(data ?? []);
    }

    setLoading(false);
  }, [router]);

  useEffect(() => {
    void fetchCompanies();
  }, [fetchCompanies]);

  const recommendations = useMemo(() => sortRecommendationsByDeadlineAndScore(getMockRecommendations(companies)), [companies]);
  const urgentRecommendations = useMemo(
    () => recommendations.filter((recommendation) => isNearDeadlineRecommendation(recommendation, 10)),
    [recommendations],
  );
  const otherRecommendations = useMemo(
    () => recommendations.filter((recommendation) => !isNearDeadlineRecommendation(recommendation, 10)),
    [recommendations],
  );

  async function addRecommendation(recommendation: MockRecommendation) {
    if (!userId) return;

    setSavingName(recommendation.companyName);
    const supabase = createClient();
    const { data: company, error: companyError } = await supabase
      .from("companies")
      .insert(buildRecommendationCompanyInsert(recommendation, userId))
      .select("id")
      .single();

    if (companyError || !company) {
      setSavingName(null);
      toast.error(companyError?.code === "23505" ? "この企業はすでに登録されています" : "おすすめ企業の追加に失敗しました");
      return;
    }

    const { error: linkError } = await supabase
      .from("company_links")
      .insert(buildRecommendationCompanyLinkInsert(recommendation, userId, company.id));

    setSavingName(null);

    if (linkError) {
      toast.warning("企業は追加できましたが、URL情報の保存に失敗しました");
      router.push(`/companies/${company.id}`);
      return;
    }

    toast.success("即応募候補として企業管理に追加しました");
    router.push(`/companies/${company.id}`);
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-blue-700" />
              <h2 className="text-xl font-semibold">おすすめ企業モック</h2>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              登録済み企業 {companies.length} 件の業界・タグをもとに、仮の推薦候補を表示します。
              追加すると「選考開始待ち」「即応募候補」として企業管理に入ります。
            </p>
          </div>
          <Button onClick={fetchCompanies} variant="outline">
            <RefreshCw className="h-4 w-4" />
            再計算
          </Button>
        </div>
      </div>

      {companies.length === 0 ? (
        <div className="flex items-start gap-3 rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>まず企業一覧に1社以上登録すると、よりそれっぽいおすすめが出ます。</p>
        </div>
      ) : null}

      <RecommendationSection
        actionLabel="即応募候補に追加"
        recommendations={urgentRecommendations}
        savingName={savingName}
        title="締切が近いおすすめ企業"
        onAdd={addRecommendation}
      />

      <RecommendationSection
        recommendations={otherRecommendations}
        savingName={savingName}
        title="その他のおすすめ企業"
        onAdd={addRecommendation}
      />
    </div>
  );
}

function RecommendationSection({
  title,
  recommendations,
  savingName,
  actionLabel,
  onAdd,
}: {
  title: string;
  recommendations: MockRecommendation[];
  savingName: string | null;
  actionLabel?: string;
  onAdd: (recommendation: MockRecommendation) => void;
}) {
  if (recommendations.length === 0) return null;

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">{title}</h3>
        <span className="text-sm text-muted-foreground">{recommendations.length}件</span>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {recommendations.map((recommendation) => (
          <RecommendationCard
            actionLabel={actionLabel}
            key={recommendation.companyName}
            onAdd={onAdd}
            recommendation={recommendation}
            saving={savingName === recommendation.companyName}
          />
        ))}
      </div>
    </section>
  );
}
