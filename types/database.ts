import type { Company, CompanyInsert, CompanyLink, CompanyLinkInsert, CompanyLinkUpdate, CompanyUpdate } from "@/types/company";
import type { Episode, EpisodeInsert, EpisodeUpdate } from "@/types/episode";
import type { EsLibraryItem, EsLibraryItemInsert, EsLibraryItemUpdate, EsQuestion, EsQuestionInsert, EsQuestionUpdate } from "@/types/es";
import type { Reminder } from "@/types/reminder";
import type {
  CompanyAnalysis,
  CompanyAnalysisInsert,
  CompanyAnalysisUpdate,
  CompanyEpisodeLink,
  CompanyEpisodeLinkInsert,
  InterviewChecklist,
  InterviewChecklistInsert,
  InterviewChecklistUpdate,
  SelectionEvent,
  SelectionEventInsert,
  SelectionEventUpdate,
  SelectionReview,
  SelectionReviewInsert,
  SelectionReviewUpdate,
  StrategyNote,
  StrategyNoteInsert,
  StrategyNoteUpdate,
  WinStrategyNote,
  WinStrategyNoteInsert,
  WinStrategyNoteUpdate,
} from "@/types/strategy";
import type { Task } from "@/types/task";
import type { UserProfile } from "@/types/user";

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      users: {
        Row: UserProfile;
        Insert: Omit<UserProfile, "created_at" | "updated_at"> & {
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Omit<UserProfile, "id" | "created_at">>;
        Relationships: [];
      };
      companies: {
        Row: Company;
        Insert: CompanyInsert;
        Update: CompanyUpdate;
        Relationships: [];
      };
      company_links: {
        Row: CompanyLink;
        Insert: CompanyLinkInsert;
        Update: CompanyLinkUpdate;
        Relationships: [];
      };
      company_analyses: {
        Row: CompanyAnalysis;
        Insert: CompanyAnalysisInsert;
        Update: CompanyAnalysisUpdate;
        Relationships: [];
      };
      strategy_notes: {
        Row: StrategyNote;
        Insert: StrategyNoteInsert;
        Update: StrategyNoteUpdate;
        Relationships: [];
      };
      win_strategy_notes: {
        Row: WinStrategyNote;
        Insert: WinStrategyNoteInsert;
        Update: WinStrategyNoteUpdate;
        Relationships: [];
      };
      tasks: {
        Row: Task;
        Insert: Omit<Task, "id" | "created_at" | "updated_at"> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Omit<Task, "id" | "user_id" | "created_at">>;
        Relationships: [];
      };
      reminders: {
        Row: Reminder;
        Insert: Omit<Reminder, "id" | "created_at" | "updated_at"> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Omit<Reminder, "id" | "user_id" | "created_at">>;
        Relationships: [];
      };
      es_questions: {
        Row: EsQuestion;
        Insert: EsQuestionInsert;
        Update: EsQuestionUpdate;
        Relationships: [];
      };
      selection_events: {
        Row: SelectionEvent;
        Insert: SelectionEventInsert;
        Update: SelectionEventUpdate;
        Relationships: [];
      };
      selection_reviews: {
        Row: SelectionReview;
        Insert: SelectionReviewInsert;
        Update: SelectionReviewUpdate;
        Relationships: [];
      };
      interview_checklists: {
        Row: InterviewChecklist;
        Insert: InterviewChecklistInsert;
        Update: InterviewChecklistUpdate;
        Relationships: [];
      };
      es_library_items: {
        Row: EsLibraryItem;
        Insert: EsLibraryItemInsert;
        Update: EsLibraryItemUpdate;
        Relationships: [];
      };
      episodes: {
        Row: Episode;
        Insert: EpisodeInsert;
        Update: EpisodeUpdate;
        Relationships: [];
      };
      company_episode_links: {
        Row: CompanyEpisodeLink;
        Insert: CompanyEpisodeLinkInsert;
        Update: Partial<Omit<CompanyEpisodeLink, "id" | "user_id" | "company_id" | "episode_id" | "created_at">>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
