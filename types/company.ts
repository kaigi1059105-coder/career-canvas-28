import type {
  ApplicationDecision,
  DesireRank,
  InternType,
  NextActionStatus,
  NextActionType,
  PassProbability,
  Priority,
  SelectionStatus,
  SelectionDifficulty,
} from "@/lib/constants";

export type Company = {
  id: string;
  user_id: string;
  name: string;
  industry: string | null;
  role: string | null;
  intern_type: InternType | null;
  desire_rank: DesireRank | null;
  priority: Priority | null;
  selection_status: SelectionStatus;
  deadline_at: string | null;
  next_action_type: NextActionType | null;
  next_action_due_date: string | null;
  next_action_priority: Priority | null;
  next_action_status: NextActionStatus;
  next_action_memo: string | null;
  application_decision: ApplicationDecision;
  selection_difficulty: SelectionDifficulty;
  pass_probability: PassProbability;
  one_line_summary: string | null;
  last_touched_at: string | null;
  tags: string[];
  memo: string | null;
  created_at: string;
  updated_at: string;
};

export type CompanyInsert = Omit<Company, "id" | "created_at" | "updated_at"> & {
  id?: string;
  created_at?: string;
  updated_at?: string;
};

export type CompanyUpdate = Partial<Omit<Company, "id" | "user_id" | "created_at">>;

export type CompanyListItem = Pick<
  Company,
  | "id"
  | "name"
  | "industry"
  | "intern_type"
  | "desire_rank"
  | "application_decision"
  | "selection_status"
  | "deadline_at"
  | "next_action_type"
  | "next_action_due_date"
  | "priority"
  | "last_touched_at"
  | "tags"
  | "updated_at"
>;

export type CompanyListEditableField =
  | "deadline_at"
  | "selection_status"
  | "next_action_type"
  | "priority"
  | "desire_rank"
  | "application_decision"
  | "intern_type"
  | "industry";

export type CompanyListInlineUpdate = Partial<
  Pick<
    Company,
    | "deadline_at"
    | "selection_status"
    | "next_action_type"
    | "next_action_due_date"
    | "priority"
    | "desire_rank"
    | "application_decision"
    | "intern_type"
    | "industry"
  >
>;

export type CompanyLink = {
  id: string;
  user_id: string;
  company_id: string;
  company_url: string | null;
  recruit_url: string | null;
  summer_intern_url: string | null;
  mypage_url: string | null;
  mypage_login_id: string | null;
  registered_email: string | null;
  memo: string | null;
  created_at: string;
  updated_at: string;
};

export type CompanyLinkInsert = Omit<CompanyLink, "id" | "created_at" | "updated_at"> & {
  id?: string;
  created_at?: string;
  updated_at?: string;
};

export type CompanyLinkUpdate = Partial<Omit<CompanyLink, "id" | "user_id" | "company_id" | "created_at">>;
