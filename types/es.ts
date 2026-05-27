import type { EsCompletionStatus, EsLibraryCategory } from "@/lib/constants";

export type EsQuestion = {
  id: string;
  user_id: string;
  company_id: string;
  question: string;
  word_limit: number | null;
  deadline_at: string | null;
  draft_text: string | null;
  revised_text: string | null;
  final_text: string | null;
  used_episode: string | null;
  completion_status: EsCompletionStatus;
  submitted_at: string | null;
  memo: string | null;
  created_at: string;
  updated_at: string;
};

export type EsQuestionInsert = Omit<EsQuestion, "id" | "created_at" | "updated_at"> & {
  id?: string;
  created_at?: string;
  updated_at?: string;
};

export type EsQuestionUpdate = Partial<Omit<EsQuestion, "id" | "user_id" | "company_id" | "created_at">>;

export type EsLibraryItem = {
  id: string;
  user_id: string;
  title: string;
  category: EsLibraryCategory;
  word_count: number | null;
  body: string;
  fit_company_types: string[];
  fit_question_types: string[];
  tags: string[];
  memo: string | null;
  created_at: string;
  updated_at: string;
};

export type EsLibraryItemInsert = Omit<EsLibraryItem, "id" | "created_at" | "updated_at"> & {
  id?: string;
  created_at?: string;
  updated_at?: string;
};

export type EsLibraryItemUpdate = Partial<Omit<EsLibraryItem, "id" | "user_id" | "created_at">>;
