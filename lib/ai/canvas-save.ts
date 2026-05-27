import type { MockCompanyAnalysis, MockCompetitiveComparison } from "@/lib/ai/types";
import type {
  CompanyAnalysis,
  CompanyAnalysisInsert,
  StrategyNote,
  StrategyNoteInsert,
  WinStrategyNote,
  WinStrategyNoteInsert,
} from "@/types/strategy";

type BuildPayloadInput<TCurrent> = {
  userId: string;
  companyId: string;
  analysis: MockCompanyAnalysis;
  comparison: MockCompetitiveComparison | null;
  current: TCurrent | null;
};

export function buildCompanyAnalysisPayload({
  userId,
  companyId,
  analysis,
  comparison,
  current,
}: BuildPayloadInput<CompanyAnalysis>): CompanyAnalysisInsert {
  return {
    user_id: userId,
    company_id: companyId,
    overview: fillBlank(current?.overview, toBullets(analysis.facts)),
    business_model: fillBlank(current?.business_model, toBullets(analysis.assumptions)),
    main_services: current?.main_services ?? null,
    customers: current?.customers ?? null,
    competitors: fillBlank(current?.competitors, formatCompetitors(comparison)),
    strengths: fillBlank(current?.strengths, toBullets(analysis.assumptions)),
    weaknesses: current?.weaknesses ?? null,
    growth_potential: fillBlank(current?.growth_potential, analysis.assumptions[0] ?? null),
    risks: fillBlank(current?.risks, toBullets(analysis.cautions)),
    culture: current?.culture ?? null,
    why_apply: fillBlank(current?.why_apply, toBullets(analysis.interviewPhrases)),
    interview_tips: fillBlank(current?.interview_tips, formatInterviewTips(analysis)),
    reverse_questions: fillBlank(current?.reverse_questions, createReverseQuestions(analysis.companyName)),
    source_urls: current?.source_urls?.length ? current.source_urls : [],
  };
}

export function buildStrategyNotePayload({
  userId,
  companyId,
  analysis,
  comparison,
  current,
}: BuildPayloadInput<StrategyNote>): StrategyNoteInsert {
  return {
    user_id: userId,
    company_id: companyId,
    current_revenue_source: fillBlank(current?.current_revenue_source, analysis.facts[0] ?? null),
    future_growth_area: fillBlank(current?.future_growth_area, analysis.assumptions[0] ?? null),
    market_tailwind: fillBlank(current?.market_tailwind, analysis.assumptions[1] ?? null),
    market_headwind: fillBlank(current?.market_headwind, analysis.cautions[1] ?? analysis.cautions[0] ?? null),
    differentiation: fillBlank(current?.differentiation, formatCompetitors(comparison)),
    new_business_direction: current?.new_business_direction ?? null,
    hiring_persona: fillBlank(current?.hiring_persona, "顧客課題を自分ごと化し、事業側の課題解決に動ける人材。"),
    company_challenges: fillBlank(current?.company_challenges, toBullets(analysis.assumptions)),
    interview_angle: fillBlank(current?.interview_angle, toBullets(analysis.interviewPhrases)),
  };
}

export function buildWinStrategyPayload({
  userId,
  companyId,
  analysis,
  current,
}: BuildPayloadInput<WinStrategyNote>): WinStrategyNoteInsert {
  return {
    user_id: userId,
    company_id: companyId,
    matching_strengths: fillBlank(current?.matching_strengths, "顧客課題を起点に考え、自分の経験を事業貢献へ接続できる点。"),
    episodes_to_use: current?.episodes_to_use ?? null,
    episodes_to_avoid: current?.episodes_to_avoid ?? null,
    core_motivation: fillBlank(current?.core_motivation, analysis.interviewPhrases[0] ?? null),
    why_this_company: fillBlank(current?.why_this_company, analysis.interviewPhrases[1] ?? null),
    final_interview_key_message: fillBlank(
      current?.final_interview_key_message,
      `${analysis.companyName}で、自分の強みを事業成長と顧客価値の両方に活かしたい。`,
    ),
    possible_concerns: fillBlank(current?.possible_concerns, toBullets(analysis.cautions)),
    concern_responses: fillBlank(current?.concern_responses, "断定せず、公開情報をもとにした自分なりの仮説として話す。"),
  };
}

function fillBlank(currentValue: string | null | undefined, nextValue: string | null | undefined) {
  return currentValue?.trim() ? currentValue : nextValue?.trim() ? nextValue : null;
}

function toBullets(items: string[]) {
  return items.filter(Boolean).map((item) => `・${item}`).join("\n");
}

function formatCompetitors(comparison: MockCompetitiveComparison | null) {
  if (!comparison) return null;
  return comparison.competitors
    .map((competitor) => `・${competitor.name}: ${competitor.difference}`)
    .join("\n");
}

function formatInterviewTips(analysis: MockCompanyAnalysis) {
  return [
    "【面接で使える言い換え】",
    ...analysis.interviewPhrases.map((phrase) => `・${phrase}`),
    "",
    "【注意点】",
    ...analysis.cautions.map((caution) => `・${caution}`),
  ].join("\n");
}

function createReverseQuestions(companyName: string) {
  return [
    `・${companyName}で新卒が最初に任されやすい課題は何ですか？`,
    "・事業成長に向けて、今後特に強化したい組織能力は何ですか？",
    "・活躍している若手に共通する行動や考え方はありますか？",
  ].join("\n");
}
