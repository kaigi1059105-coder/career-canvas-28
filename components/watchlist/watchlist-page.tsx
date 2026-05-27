"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Inbox, MoveRight, RefreshCw, Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { StatusBadge } from "@/components/badges/status-badge";
import { GoogleCalendarButton } from "@/components/calendar/google-calendar-button";
import { RecommendationCard } from "@/components/recommendations/recommendation-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getMockRecommendations } from "@/lib/ai/mock-recommendations";
import type { MockRecommendation } from "@/lib/ai/types";
import { NEXT_ACTION_TYPES, getOptionLabel } from "@/lib/constants";
import {
  buildRecommendationCompanyInsert,
  buildRecommendationCompanyLinkInsert,
  isNearDeadlineRecommendation,
  sortRecommendationsByDeadlineAndScore,
} from "@/lib/recommendations/recommendation-company";
import { createClient } from "@/lib/supabase/client";
import { formatDateJa } from "@/lib/utils/date";
import { calculatePriorityScore } from "@/lib/utils/priority-score";
import type { Company } from "@/types/company";

type WatchGroup = {
  key: string;
  title: string;
  description: string;
  companies: Company[];
};

export function WatchlistPage() {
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
    } = await supabase.auth.getSession();

    if (!session?.user) {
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
      .order("deadline_at", { ascending: true });

    if (error) {
      toast.error("ウォッチリストの取得に失敗しました");
      setCompanies([]);
    } else {
      setCompanies(data ?? []);
    }

    setLoading(false);
  }, [router]);

  useEffect(() => {
    void fetchCompanies();
  }, [fetchCompanies]);

  const urgentRecommendations = useMemo(
    () =>
      sortRecommendationsByDeadlineAndScore(getMockRecommendations(companies))
        .filter((recommendation) => isNearDeadlineRecommendation(recommendation, 10))
        .slice(0, 4),
    [companies],
  );

  const groups = useMemo<WatchGroup[]>(() => {
    const immediate = companies.filter((company) => hasTag(company, "即応募候補"));
    const watching = companies.filter((company) => hasTag(company, "ウォッチ中"));
    const waitingSelection = companies.filter((company) => company.selection_status === "waiting_selection_start");
    const waitingReply = companies.filter((company) => company.selection_status === "waiting_company_reply");

    return [
      {
        key: "immediate",
        title: "即応募候補",
        description: "応募ページを開いて、今日中に確認したい企業です。",
        companies: sortByDeadlineAndPriority(immediate),
      },
      {
        key: "waiting-selection",
        title: "選考開始待ち",
        description: "募集開始、ES設問公開、マイページ案内を待っている企業です。",
        companies: sortByDeadlineAndPriority(waitingSelection),
      },
      {
        key: "waiting-reply",
        title: "企業返信待ち",
        description: "ES提出後、日程調整後、問い合わせ後など、企業からの返信を待っている企業です。",
        companies: sortByDeadlineAndPriority(waitingReply),
      },
      {
        key: "watching",
        title: "ウォッチ中",
        description: "まだ応募判断前だけど、継続して見たい企業です。",
        companies: sortByDeadlineAndPriority(watching),
      },
    ];
  }, [companies]);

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
      toast.error(companyError?.code === "23505" ? "この企業はすでに登録されています" : "企業管理への追加に失敗しました");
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
        <Skeleton className="h-24 w-full" />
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
              <Star className="h-5 w-5 text-blue-700" />
              <h2 className="text-xl font-semibold">応募候補と待ち状態</h2>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              即応募候補、選考開始待ち、企業返信待ちをまとめて確認します。締切が近いおすすめ企業もここから追加できます。
            </p>
          </div>
          <Button onClick={fetchCompanies} variant="outline">
            <RefreshCw className="h-4 w-4" />
            更新
          </Button>
        </div>
      </div>

      {urgentRecommendations.length > 0 ? (
        <section className="rounded-md border border-amber-200 bg-amber-50/60 p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-amber-950">締切が近いおすすめ企業</h3>
              <p className="mt-1 text-sm text-amber-900">
                10日以内に締切が来る候補です。気になる企業は即応募候補として企業管理に追加できます。
              </p>
            </div>
            <Badge tone="amber">{urgentRecommendations.length}件</Badge>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {urgentRecommendations.map((recommendation) => (
              <RecommendationCard
                actionLabel="即応募候補に追加"
                compact
                key={recommendation.companyName}
                onAdd={addRecommendation}
                recommendation={recommendation}
                saving={savingName === recommendation.companyName}
              />
            ))}
          </div>
        </section>
      ) : null}

      <div className="grid gap-5">
        {groups.map((group) => (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" key={group.key}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold">{group.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{group.description}</p>
              </div>
              <Badge tone={group.companies.length > 0 ? "blue" : "slate"}>{group.companies.length}件</Badge>
            </div>

            {group.companies.length === 0 ? (
              <div className="mt-4 flex items-center gap-2 rounded-md bg-slate-50 p-4 text-sm text-muted-foreground">
                <Inbox className="h-4 w-4" />
                該当する企業はありません。
              </div>
            ) : (
              <div className="mt-4 grid gap-3">
                {group.companies.map((company) => (
                  <WatchCompanyRow company={company} key={company.id} />
                ))}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}

function WatchCompanyRow({ company }: { company: Company }) {
  const priorityScore = calculatePriorityScore(company);
  const nextActionLabel = getOptionLabel(NEXT_ACTION_TYPES, company.next_action_type);

  return (
    <article className="rounded-md border bg-white p-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Link className="font-semibold text-slate-950 hover:text-blue-700" href={`/companies/${company.id}`}>
              {company.name}
            </Link>
            <StatusBadge status={company.selection_status} />
            <Badge tone={priorityScore >= 60 ? "red" : "blue"}>優先度 {priorityScore}</Badge>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            締切 {formatDateJa(company.deadline_at)} / NEXT {nextActionLabel}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {company.tags.slice(0, 5).map((tag) => (
              <Badge key={tag}>{tag}</Badge>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap justify-end gap-2">
          <GoogleCalendarButton
            date={company.deadline_at}
            details={`${company.name} / 応募・選考締切`}
            title={`${company.name}: 応募・選考締切`}
          />
          <Button asChild size="sm" variant="ghost">
            <Link href={`/companies/${company.id}`}>
              開く
              <MoveRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}

function hasTag(company: Company, tag: string) {
  return company.tags.some((companyTag) => companyTag === tag);
}

function sortByDeadlineAndPriority(companies: Company[]) {
  return [...companies].sort((a, b) => {
    const aDeadline = a.deadline_at ? new Date(a.deadline_at).getTime() : Number.MAX_SAFE_INTEGER;
    const bDeadline = b.deadline_at ? new Date(b.deadline_at).getTime() : Number.MAX_SAFE_INTEGER;

    if (aDeadline !== bDeadline) return aDeadline - bDeadline;
    return calculatePriorityScore(b) - calculatePriorityScore(a);
  });
}
