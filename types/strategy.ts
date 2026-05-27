import type { ReviewFeeling, SelectionReviewResult, SelectionReviewType, UsageType } from "@/lib/constants";

export type CompanyAnalysis = {
  id: string;
  user_id: string;
  company_id: string;
  overview: string | null;
  business_model: string | null;
  main_services: string | null;
  customers: string | null;
  competitors: string | null;
  strengths: string | null;
  weaknesses: string | null;
  growth_potential: string | null;
  risks: string | null;
  culture: string | null;
  why_apply: string | null;
  interview_tips: string | null;
  reverse_questions: string | null;
  source_urls: string[];
  created_at: string;
  updated_at: string;
};

export type CompanyAnalysisInsert = Omit<CompanyAnalysis, "id" | "created_at" | "updated_at"> & {
  id?: string;
  created_at?: string;
  updated_at?: string;
};

export type CompanyAnalysisUpdate = Partial<Omit<CompanyAnalysis, "id" | "user_id" | "company_id" | "created_at">>;

export type StrategyNote = {
  id: string;
  user_id: string;
  company_id: string;
  current_revenue_source: string | null;
  future_growth_area: string | null;
  market_tailwind: string | null;
  market_headwind: string | null;
  differentiation: string | null;
  new_business_direction: string | null;
  hiring_persona: string | null;
  company_challenges: string | null;
  interview_angle: string | null;
  created_at: string;
  updated_at: string;
};

export type StrategyNoteInsert = Omit<StrategyNote, "id" | "created_at" | "updated_at"> & {
  id?: string;
  created_at?: string;
  updated_at?: string;
};

export type StrategyNoteUpdate = Partial<Omit<StrategyNote, "id" | "user_id" | "company_id" | "created_at">>;

export type WinStrategyNote = {
  id: string;
  user_id: string;
  company_id: string;
  matching_strengths: string | null;
  episodes_to_use: string | null;
  episodes_to_avoid: string | null;
  core_motivation: string | null;
  why_this_company: string | null;
  final_interview_key_message: string | null;
  possible_concerns: string | null;
  concern_responses: string | null;
  created_at: string;
  updated_at: string;
};

export type WinStrategyNoteInsert = Omit<WinStrategyNote, "id" | "created_at" | "updated_at"> & {
  id?: string;
  created_at?: string;
  updated_at?: string;
};

export type WinStrategyNoteUpdate = Partial<Omit<WinStrategyNote, "id" | "user_id" | "company_id" | "created_at">>;

export type SelectionEvent = {
  id: string;
  user_id: string;
  company_id: string;
  event_type: string;
  event_date: string | null;
  result: string | null;
  questions: string[] | null;
  reflection: string | null;
  next_action: string | null;
  created_at: string;
  updated_at: string;
};

export type SelectionEventInsert = Omit<SelectionEvent, "id" | "created_at" | "updated_at"> & {
  id?: string;
  created_at?: string;
  updated_at?: string;
};

export type SelectionEventUpdate = Partial<Omit<SelectionEvent, "id" | "user_id" | "company_id" | "created_at">>;

export type CompanyEpisodeLink = {
  id: string;
  user_id: string;
  company_id: string;
  episode_id: string;
  fit_reason: string | null;
  usage_type: UsageType | null;
  created_at: string;
  updated_at: string;
};

export type CompanyEpisodeLinkInsert = Omit<CompanyEpisodeLink, "id" | "created_at" | "updated_at"> & {
  id?: string;
  created_at?: string;
  updated_at?: string;
};

export type SelectionReview = {
  id: string;
  user_id: string;
  company_id: string;
  review_type: SelectionReviewType;
  event_date: string | null;
  feeling: ReviewFeeling | null;
  asked_questions: string | null;
  answered_well: string | null;
  stumbled_questions: string | null;
  interviewer_reaction: string | null;
  good_points: string | null;
  improvement_points: string | null;
  next_improvement: string | null;
  result: SelectionReviewResult;
  memo: string | null;
  created_at: string;
  updated_at: string;
};

export type SelectionReviewInsert = Omit<SelectionReview, "id" | "created_at" | "updated_at"> & {
  id?: string;
  created_at?: string;
  updated_at?: string;
};

export type SelectionReviewUpdate = Partial<Omit<SelectionReview, "id" | "user_id" | "company_id" | "created_at">>;

export type InterviewChecklist = {
  id: string;
  user_id: string;
  company_id: string;
  understand_business: boolean;
  can_explain_why_company: boolean;
  can_explain_why_industry: boolean;
  connected_with_experience: boolean;
  prepared_reverse_questions: boolean;
  can_explain_after_joining: boolean;
  can_compare_competitors: boolean;
  prepared_final_message: boolean;
  prepared_concern_responses: boolean;
  created_at: string;
  updated_at: string;
};

export type InterviewChecklistInsert = Omit<InterviewChecklist, "id" | "created_at" | "updated_at"> & {
  id?: string;
  created_at?: string;
  updated_at?: string;
};

export type InterviewChecklistUpdate = Partial<Omit<InterviewChecklist, "id" | "user_id" | "company_id" | "created_at">>;
