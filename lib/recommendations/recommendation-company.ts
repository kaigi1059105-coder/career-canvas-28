import type { MockRecommendation } from "@/lib/ai/types";
import { getDaysUntil } from "@/lib/utils/date";
import type { CompanyInsert, CompanyLinkInsert } from "@/types/company";

const RECOMMENDATION_TAGS = ["おすすめ企業", "即応募候補", "ウォッチ中", "28卒インターン"];

export function buildRecommendationCompanyInsert(
  recommendation: MockRecommendation,
  userId: string,
): CompanyInsert {
  const now = new Date().toISOString();
  const priority = getRecommendationPriority(recommendation);

  return {
    user_id: userId,
    name: recommendation.companyName,
    industry: recommendation.industry,
    role: recommendation.role,
    intern_type: "summer",
    desire_rank: "pending",
    priority,
    selection_status: "waiting_selection_start",
    deadline_at: recommendation.deadline_at,
    next_action_type: "check_es_questions",
    next_action_due_date: recommendation.deadline_at,
    next_action_priority: priority,
    next_action_status: "not_started",
    next_action_memo: `おすすめ理由: ${recommendation.reason}`,
    application_decision: "info_needed",
    selection_difficulty: recommendation.category === "challenge" ? "challenge" : recommendation.category === "backup" ? "safe" : "reasonable",
    pass_probability: recommendation.category === "challenge" ? "low" : recommendation.category === "backup" ? "high" : "medium",
    one_line_summary: null,
    last_touched_at: now,
    tags: uniqueTags([...recommendation.tags, ...RECOMMENDATION_TAGS]),
    memo: `おすすめ理由: ${recommendation.reason}\n公式URL: ${recommendation.url}`,
  };
}

export function buildRecommendationCompanyLinkInsert(
  recommendation: MockRecommendation,
  userId: string,
  companyId: string,
): CompanyLinkInsert {
  return {
    user_id: userId,
    company_id: companyId,
    company_url: recommendation.url,
    recruit_url: recommendation.url,
    summer_intern_url: recommendation.url,
    mypage_url: null,
    mypage_login_id: null,
    registered_email: null,
    memo: "おすすめ企業から追加",
  };
}

export function sortRecommendationsByDeadlineAndScore(recommendations: MockRecommendation[]) {
  return [...recommendations].sort((a, b) => {
    const aDays = getDaysUntil(a.deadline_at) ?? 999;
    const bDays = getDaysUntil(b.deadline_at) ?? 999;

    if (aDays !== bDays) return aDays - bDays;
    return b.matchScore - a.matchScore;
  });
}

export function isNearDeadlineRecommendation(recommendation: MockRecommendation, withinDays = 10) {
  const daysUntil = getDaysUntil(recommendation.deadline_at);
  return daysUntil !== null && daysUntil >= 0 && daysUntil <= withinDays;
}

export function getRecommendationDeadlineTone(recommendation: MockRecommendation) {
  const daysUntil = getDaysUntil(recommendation.deadline_at);

  if (daysUntil === null) return { label: "締切未設定", tone: "slate" as const };
  if (daysUntil < 0) return { label: "締切超過", tone: "red" as const };
  if (daysUntil === 0) return { label: "本日締切", tone: "red" as const };
  if (daysUntil <= 3) return { label: `あと${daysUntil}日`, tone: "red" as const };
  if (daysUntil <= 7) return { label: `あと${daysUntil}日`, tone: "amber" as const };
  return { label: `あと${daysUntil}日`, tone: "blue" as const };
}

function getRecommendationPriority(recommendation: MockRecommendation) {
  const daysUntil = getDaysUntil(recommendation.deadline_at);
  if (daysUntil !== null && daysUntil <= 7) return "high";
  if (recommendation.category === "challenge") return "high";
  return "medium";
}

function uniqueTags(tags: string[]) {
  return Array.from(new Set(tags.filter(Boolean)));
}
