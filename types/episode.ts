import type { EpisodeCategory } from "@/lib/constants";

export type Episode = {
  id: string;
  user_id: string;
  title: string;
  category: EpisodeCategory | null;
  summary: string | null;
  strength_tags: string[];
  detail_text: string | null;
  best_question_types: string[];
  avoid_company_types: string[];
  created_at: string;
  updated_at: string;
};

export type EpisodeInsert = Omit<Episode, "id" | "created_at" | "updated_at"> & {
  id?: string;
  created_at?: string;
  updated_at?: string;
};

export type EpisodeUpdate = Partial<Omit<Episode, "id" | "user_id" | "created_at">>;
