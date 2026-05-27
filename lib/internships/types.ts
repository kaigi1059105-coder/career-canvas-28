export type InternshipPost = {
  id: string;
  companyName: string;
  title: string;
  industry: string;
  role: string;
  graduationYear: number;
  internType: "summer" | "autumn_winter" | "briefing";
  deadline_at: string;
  url: string;
  sourceName: string;
  sourceUrl: string;
  tags: string[];
  summary: string;
  applicationRequirements?: string | null;
  memo?: string | null;
};

export type InternshipCsvRow = {
  companyName: string;
  eventName: string;
  graduationYear: number;
  deadlineAt: string;
  url: string;
  applicationRequirements: string;
  industry: string;
  tags: string[];
  memo: string;
};
