"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { FileSpreadsheet, Plus, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { InternshipPostCard } from "@/components/internships/internship-post-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { INDUSTRIES } from "@/lib/constants";
import { parseInternshipCsv } from "@/lib/internships/csv";
import { getMockInternshipPosts } from "@/lib/internships/mock-internship-posts";
import type { InternshipPost } from "@/lib/internships/types";
import { createClient } from "@/lib/supabase/client";
import { getDaysUntil } from "@/lib/utils/date";
import type { Company, CompanyInsert, CompanyLinkInsert } from "@/types/company";

const initialManualPost = {
  companyName: "",
  title: "",
  industry: "",
  deadline_at: "",
  url: "",
  applicationRequirements: "",
  tags: "",
  memo: "",
};

export function InternshipPostsPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [industry, setIndustry] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [customPosts, setCustomPosts] = useState<InternshipPost[]>([]);
  const [manualPost, setManualPost] = useState(initialManualPost);
  const [csvText, setCsvText] = useState("");

  const fetchCompanies = useCallback(async () => {
    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) return;

    const { data } = await supabase
      .from("companies")
      .select("id,user_id,name,industry,role,intern_type,desire_rank,priority,selection_status,deadline_at,next_action_type,next_action_due_date,next_action_priority,next_action_status,next_action_memo,application_decision,selection_difficulty,pass_probability,one_line_summary,last_touched_at,tags,memo,created_at,updated_at")
      .eq("user_id", session.user.id)
      .order("updated_at", { ascending: false });

    setCompanies(data ?? []);
  }, []);

  useEffect(() => {
    void fetchCompanies();
  }, [fetchCompanies]);

  const posts = useMemo(() => [...customPosts, ...getMockInternshipPosts()], [customPosts]);
  const sortedPosts = useMemo(() => [...posts].sort((a, b) => (getDaysUntil(a.deadline_at) ?? 999) - (getDaysUntil(b.deadline_at) ?? 999)), [posts]);
  const urgentPosts = useMemo(() => sortedPosts.filter((post) => (getDaysUntil(post.deadline_at) ?? 999) <= 7), [sortedPosts]);

  const filteredPosts = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return sortedPosts.filter((post) => {
      const searchable = `${post.companyName} ${post.title} ${post.industry} ${post.role} ${post.tags.join(" ")}`.toLowerCase();
      if (keyword && !searchable.includes(keyword)) return false;
      if (industry && post.industry !== industry) return false;
      return true;
    });
  }, [industry, query, sortedPosts]);

  async function addPost(post: InternshipPost) {
    setSavingId(post.id);
    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      toast.error("ログインが必要です");
      router.replace("/login");
      setSavingId(null);
      return;
    }

    const deadlineIsNear = getDaysUntil(post.deadline_at) !== null && (getDaysUntil(post.deadline_at) ?? 999) <= 7;
    const companyPayload: CompanyInsert = {
      user_id: session.user.id,
      name: post.companyName,
      industry: post.industry,
      role: post.role,
      intern_type: "summer",
      desire_rank: "pending",
      priority: deadlineIsNear ? "high" : "medium",
      selection_status: "waiting_selection_start",
      deadline_at: post.deadline_at,
      next_action_type: "check_es_questions",
      next_action_due_date: post.deadline_at,
      next_action_priority: deadlineIsNear ? "high" : "medium",
      next_action_status: "not_started",
      next_action_memo: `${post.title}の応募条件とES設問を確認する`,
      application_decision: "info_needed",
      selection_difficulty: "unknown",
      pass_probability: "unknown",
      one_line_summary: post.summary,
      last_touched_at: new Date().toISOString(),
      tags: uniqueTags([...post.tags, "ウォッチリスト候補", "即応募候補", "28卒インターン"]),
      memo: [
        `インターン情報: ${post.summary}`,
        post.applicationRequirements ? `応募条件: ${post.applicationRequirements}` : null,
        post.memo ? `メモ: ${post.memo}` : null,
        post.url ? `応募URL: ${post.url}` : null,
      ]
        .filter(Boolean)
        .join("\n"),
    };

    const { data: company, error: companyError } = await supabase
      .from("companies")
      .insert(companyPayload)
      .select("*")
      .single();

    if (companyError || !company) {
      toast.error(companyError?.code === "23505" ? "この企業はすでに登録されています" : "企業管理への追加に失敗しました");
      setSavingId(null);
      return;
    }

    const linkPayload: CompanyLinkInsert = {
      user_id: session.user.id,
      company_id: company.id,
      company_url: post.url || null,
      recruit_url: post.sourceUrl || post.url || null,
      summer_intern_url: post.url || null,
      mypage_url: null,
      mypage_login_id: null,
      registered_email: null,
      memo: "インターン情報ページから追加",
    };

    const { error: linkError } = await supabase.from("company_links").insert(linkPayload);
    setSavingId(null);

    if (linkError) toast.warning("企業は追加できましたが、URL情報の保存に失敗しました");
    else toast.success("企業管理に追加しました");

    router.push(`/companies/${company.id}`);
  }

  function addManualPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!manualPost.companyName.trim() || !manualPost.title.trim() || !manualPost.deadline_at) {
      toast.error("企業名、イベント名、締切日を入力してください");
      return;
    }

    setCustomPosts((current) => [
      {
        id: `manual-${Date.now()}`,
        companyName: manualPost.companyName.trim(),
        title: manualPost.title.trim(),
        industry: manualPost.industry.trim() || "未設定",
        role: "未設定",
        graduationYear: 2028,
        internType: "summer",
        deadline_at: manualPost.deadline_at,
        url: manualPost.url.trim(),
        sourceName: "手動登録",
        sourceUrl: manualPost.url.trim(),
        tags: uniqueTags([...parseTags(manualPost.tags), "私立文系向け", "28卒"]),
        summary: manualPost.memo.trim() || "手動で追加したインターン情報です。",
        applicationRequirements: manualPost.applicationRequirements.trim() || null,
        memo: manualPost.memo.trim() || null,
      },
      ...current,
    ]);
    setManualPost(initialManualPost);
    toast.success("インターン候補を追加しました");
  }

  function importCsv() {
    const importedPosts = parseInternshipCsv(csvText).map((post) => ({
      ...post,
      tags: uniqueTags([...post.tags, "私立文系向け", "28卒"]),
    }));
    if (!importedPosts.length) {
      toast.error("取り込める行が見つかりませんでした");
      return;
    }

    setCustomPosts((current) => [...importedPosts, ...current]);
    setCsvText("");
    toast.success(`${importedPosts.length}件のインターン情報を取り込みました`);
  }

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">私立文系・28卒向けインターン候補</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              まずは公式採用ページで確認しやすい候補をまとめています。気になる企業は企業管理に追加してください。
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge tone="blue">{sortedPosts.length}件</Badge>
            <Badge tone="red">7日以内 {urgentPosts.length}件</Badge>
          </div>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {urgentPosts.slice(0, 3).map((post) => (
            <div className="rounded-2xl bg-red-50 p-3 text-sm text-red-900" key={post.id}>
              <p className="font-semibold">{post.companyName}</p>
              <p className="mt-1 line-clamp-2">{post.title}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <form className="space-y-4" onSubmit={addManualPost}>
          <div className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-blue-700" />
            <h2 className="text-lg font-semibold">手動で候補を追加</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <Field label="企業名">
              <Input onChange={(event) => setManualPost((current) => ({ ...current, companyName: event.target.value }))} value={manualPost.companyName} />
            </Field>
            <Field label="イベント名">
              <Input onChange={(event) => setManualPost((current) => ({ ...current, title: event.target.value }))} value={manualPost.title} />
            </Field>
            <Field label="締切日">
              <Input onChange={(event) => setManualPost((current) => ({ ...current, deadline_at: event.target.value }))} type="date" value={manualPost.deadline_at} />
            </Field>
            <Field label="業界">
              <Input onChange={(event) => setManualPost((current) => ({ ...current, industry: event.target.value }))} value={manualPost.industry} />
            </Field>
            <Field label="URL">
              <Input onChange={(event) => setManualPost((current) => ({ ...current, url: event.target.value }))} value={manualPost.url} />
            </Field>
            <Field label="タグ">
              <Input onChange={(event) => setManualPost((current) => ({ ...current, tags: event.target.value }))} placeholder="SaaS;人材;早期選考" value={manualPost.tags} />
            </Field>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="応募条件">
              <Textarea onChange={(event) => setManualPost((current) => ({ ...current, applicationRequirements: event.target.value }))} value={manualPost.applicationRequirements} />
            </Field>
            <Field label="メモ">
              <Textarea onChange={(event) => setManualPost((current) => ({ ...current, memo: event.target.value }))} value={manualPost.memo} />
            </Field>
          </div>
          <div className="flex justify-end">
            <Button type="submit">候補に追加</Button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="h-5 w-5 text-emerald-700" />
          <h2 className="text-lg font-semibold">CSVインポート</h2>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          1行目に「企業名,イベント名,卒年,締切日,URL,応募条件,業界,タグ,メモ」を入れて貼り付けてください。タグは「;」または「、」区切りで入力できます。
        </p>
        <Textarea className="mt-4" onChange={(event) => setCsvText(event.target.value)} rows={5} value={csvText} />
        <div className="mt-3 flex justify-end">
          <Button onClick={importCsv} variant="outline">CSVを取り込む</Button>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 md:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-9"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="企業名・タグ・募集名で検索"
              value={query}
            />
          </div>
          <Select onChange={(event) => setIndustry(event.target.value)} options={INDUSTRIES} placeholder="業界" value={industry} />
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        {filteredPosts.map((post) => {
          const registered = isRegistered(companies, post);
          const matchedTags = getMatchedTags(companies, post);
          return (
            <InternshipPostCard
              key={post.id}
              matchedTags={matchedTags}
              onAdd={addPost}
              post={post}
              registered={registered}
              saving={savingId === post.id}
            />
          );
        })}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label>{label}</Label>
      <div className="mt-2">{children}</div>
    </div>
  );
}

function parseTags(value: string) {
  return value
    .split(/[;|、]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function uniqueTags(tags: string[]) {
  return Array.from(new Set(tags.filter(Boolean)));
}

function normalizeName(value: string) {
  return value.trim().toLowerCase();
}

function isRegistered(companies: Company[], post: InternshipPost) {
  return companies.some((company) => normalizeName(company.name) === normalizeName(post.companyName));
}

function getMatchedTags(companies: Company[], post: InternshipPost) {
  const registeredTags = new Set(companies.flatMap((company) => [...company.tags, company.industry ?? ""]).filter(Boolean));
  return post.tags.filter((tag) => registeredTags.has(tag));
}
