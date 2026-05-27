"use client";

import { ExternalLink, Plus, RadioTower } from "lucide-react";

import { GoogleCalendarButton } from "@/components/calendar/google-calendar-button";
import { IcsDownloadButton } from "@/components/calendar/ics-download-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { InternshipPost } from "@/lib/internships/types";
import { formatDateJa } from "@/lib/utils/date";

type InternshipPostCardProps = {
  post: InternshipPost;
  saving: boolean;
  registered: boolean;
  matchedTags: string[];
  onAdd: (post: InternshipPost) => void;
};

export function InternshipPostCard({ post, saving, registered, matchedTags, onAdd }: InternshipPostCardProps) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold text-slate-950">{post.companyName}</h3>
            <Badge tone="blue">{post.graduationYear}卒</Badge>
            <Badge tone="red">締切 {formatDateJa(post.deadline_at)}</Badge>
            {registered ? <Badge tone="emerald">企業管理に登録済み</Badge> : null}
          </div>
          <p className="mt-2 font-medium text-slate-800">{post.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {post.industry} / {post.role}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-blue-700">
          <RadioTower className="h-4 w-4" />
          {post.sourceName}
        </div>
      </div>

      <p className="mt-4 text-sm leading-6 text-slate-700">{post.summary}</p>

      {post.applicationRequirements ? (
        <p className="mt-3 rounded-2xl bg-slate-50 p-3 text-sm leading-6 text-slate-700">
          応募条件メモ: {post.applicationRequirements}
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2">
        {matchedTags.length ? <Badge tone="emerald">登録企業と近い: {matchedTags.slice(0, 3).join(" / ")}</Badge> : null}
        {post.tags.map((tag) => (
          <Badge key={tag}>{tag}</Badge>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <GoogleCalendarButton
          date={post.deadline_at}
          details={`${post.companyName} / ${post.title}\n${post.url}`}
          title={`${post.companyName}: インターン応募締切`}
        />
        <IcsDownloadButton
          date={post.deadline_at}
          details={`${post.companyName} / ${post.title}\n${post.url}`}
          title={`${post.companyName}: インターン応募締切`}
        />
        {post.url ? (
          <Button asChild variant="outline">
            <a href={post.url} rel="noreferrer" target="_blank">
              <ExternalLink className="h-4 w-4" />
              応募ページ
            </a>
          </Button>
        ) : null}
        <Button disabled={saving || registered} onClick={() => onAdd(post)}>
          <Plus className="h-4 w-4" />
          {registered ? "登録済み" : saving ? "追加中..." : "企業管理に追加"}
        </Button>
      </div>
    </article>
  );
}
