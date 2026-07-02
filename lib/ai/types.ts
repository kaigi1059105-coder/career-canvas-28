export type CompanyAnalysisMode =
  | "quick_3min"
  | "es"
  | "interview"
  | "final_interview"
  | "competitive_comparison";

export const COMPANY_ANALYSIS_MODES = [
  { value: "quick_3min", label: "ざっくり3分分析" },
  { value: "es", label: "ES用分析" },
  { value: "interview", label: "面接用分析" },
  { value: "final_interview", label: "最終面接用分析" },
  { value: "competitive_comparison", label: "競合比較用分析" },
] as const satisfies readonly { value: CompanyAnalysisMode; label: string }[];

export type MockCompanyAnalysis = {
  companyName: string;
  mode: CompanyAnalysisMode;
  facts: string[];
  assumptions: string[];
  interviewPhrases: string[];
  cautions: string[];
};

export type MockCompetitiveComparison = {
  companyName: string;
  competitors: {
    name: string;
    position: string;
    difference: string;
    interviewAngle: string;
  }[];
};

export type MockRecommendation = {
  companyName: string;
  industry: string;
  role: string;
  category: "challenge" | "same_level" | "backup";
  matchScore: number;
  reason: string;
  tags: string[];
  deadline_at: string | null;
  url: string;
  baseCompanyName: string | null;
};

export type AiGenerationKind =
  | "company_analysis"
  | "es_revision"
  | "interview_questions"
  | "reverse_questions"
  | "win_strategy";

export const AI_GENERATION_KINDS = [
  { value: "company_analysis", label: "企業分析" },
  { value: "es_revision", label: "ES添削" },
  { value: "interview_questions", label: "面接想定質問" },
  { value: "reverse_questions", label: "逆質問生成" },
  { value: "win_strategy", label: "勝ち筋メモ補助" },
] as const satisfies readonly { value: AiGenerationKind; label: string }[];

export type AiGenerationProvider = "anthropic" | "openai" | "mock";

export type AiGenerateRequest = {
  kind: AiGenerationKind;
  companyName?: string;
  mode?: CompanyAnalysisMode;
  sourceText?: string;
  context?: string;
};

export type AiGenerateResponse = {
  kind: AiGenerationKind;
  provider: AiGenerationProvider;
  output: string;
  analysis?: MockCompanyAnalysis;
  warning?: string;
};
