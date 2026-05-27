"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Link2, Plus, Save, Unlink } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { EPISODE_CATEGORIES, type EpisodeCategory } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { normalizeText, parseCommaList } from "@/lib/utils/text-list";
import type { Episode, EpisodeInsert, EpisodeUpdate } from "@/types/episode";
import type { CompanyEpisodeLink, CompanyEpisodeLinkInsert } from "@/types/strategy";

type EpisodeManagerProps = {
  companyId: string;
  userId: string;
};

type NewEpisodeForm = {
  title: string;
  category: EpisodeCategory | "";
  summary: string;
  strength_tags: string;
  detail_text: string;
};

export function EpisodeManager({ companyId, userId }: EpisodeManagerProps) {
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [links, setLinks] = useState<CompanyEpisodeLink[]>([]);
  const [newEpisode, setNewEpisode] = useState<NewEpisodeForm>({
    title: "",
    category: "gakuchika",
    summary: "",
    strength_tags: "",
    detail_text: "",
  });
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const fetchEpisodes = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const [episodesResult, linksResult] = await Promise.all([
      supabase.from("episodes").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
      supabase.from("company_episode_links").select("*").eq("user_id", userId).eq("company_id", companyId),
    ]);

    if (episodesResult.error || linksResult.error) {
      toast.error("エピソードの取得に失敗しました");
    }

    setEpisodes(episodesResult.data ?? []);
    setLinks(linksResult.data ?? []);
    setLoading(false);
  }, [companyId, userId]);

  useEffect(() => {
    void fetchEpisodes();
  }, [fetchEpisodes]);

  const linkByEpisodeId = useMemo(() => {
    return new Map(links.map((link) => [link.episode_id, link]));
  }, [links]);

  function updateEpisode<K extends keyof Episode>(id: string, key: K, value: Episode[K]) {
    setEpisodes((current) => current.map((episode) => (episode.id === id ? { ...episode, [key]: value } : episode)));
  }

  async function createEpisode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newEpisode.title.trim()) return;

    setCreating(true);
    const payload: EpisodeInsert = {
      user_id: userId,
      title: newEpisode.title.trim(),
      category: newEpisode.category || null,
      summary: normalizeText(newEpisode.summary),
      strength_tags: parseCommaList(newEpisode.strength_tags),
      detail_text: normalizeText(newEpisode.detail_text),
      best_question_types: [],
      avoid_company_types: [],
    };

    const supabase = createClient();
    const { data, error } = await supabase.from("episodes").insert(payload).select("*").single();

    if (error || !data) {
      setCreating(false);
      toast.error("エピソードの追加に失敗しました");
      return;
    }

    const linkPayload: CompanyEpisodeLinkInsert = {
      user_id: userId,
      company_id: companyId,
      episode_id: data.id,
      fit_reason: "この企業で使う候補",
      usage_type: "interview",
    };
    const linkResult = await supabase
      .from("company_episode_links")
      .upsert(linkPayload, { onConflict: "company_id,episode_id,usage_type" });
    setCreating(false);

    if (linkResult.error) {
      toast.error("企業への紐付けに失敗しました");
      return;
    }

    toast.success("エピソードを追加しました");
    setNewEpisode({ title: "", category: "gakuchika", summary: "", strength_tags: "", detail_text: "" });
    await fetchEpisodes();
  }

  async function saveEpisode(episode: Episode) {
    setSavingId(episode.id);
    const payload: EpisodeUpdate = {
      title: episode.title.trim(),
      category: episode.category,
      summary: normalizeText(episode.summary),
      strength_tags: episode.strength_tags,
      detail_text: normalizeText(episode.detail_text),
      best_question_types: episode.best_question_types,
      avoid_company_types: episode.avoid_company_types,
      updated_at: new Date().toISOString(),
    };

    const supabase = createClient();
    const { error } = await supabase.from("episodes").update(payload).eq("id", episode.id).eq("user_id", userId);
    setSavingId(null);

    if (error) {
      toast.error("エピソードの保存に失敗しました");
      return;
    }

    toast.success("エピソードを保存しました");
    await fetchEpisodes();
  }

  async function linkEpisode(episode: Episode) {
    setSavingId(episode.id);
    const payload: CompanyEpisodeLinkInsert = {
      user_id: userId,
      company_id: companyId,
      episode_id: episode.id,
      fit_reason: "この企業で使う候補",
      usage_type: "interview",
    };

    const supabase = createClient();
    const { error } = await supabase
      .from("company_episode_links")
      .upsert(payload, { onConflict: "company_id,episode_id,usage_type" });
    setSavingId(null);

    if (error) {
      toast.error("エピソードの紐付けに失敗しました");
      return;
    }

    toast.success("この企業に紐付けました");
    await fetchEpisodes();
  }

  async function unlinkEpisode(link: CompanyEpisodeLink) {
    setSavingId(link.episode_id);
    const supabase = createClient();
    const { error } = await supabase.from("company_episode_links").delete().eq("id", link.id).eq("user_id", userId);
    setSavingId(null);

    if (error) {
      toast.error("エピソードの紐付け解除に失敗しました");
      return;
    }

    toast.success("紐付けを解除しました");
    await fetchEpisodes();
  }

  if (loading) return <Skeleton className="h-56 w-full" />;

  return (
    <div className="space-y-5">
      <form className="rounded-md border bg-slate-50 p-4" onSubmit={createEpisode}>
        <div className="flex items-center gap-2 font-semibold">
          <Plus className="h-4 w-4 text-blue-700" />
          エピソードを追加
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="grid gap-2">
            <Label>タイトル</Label>
            <Input
              disabled={creating}
              onChange={(event) => setNewEpisode((current) => ({ ...current, title: event.target.value }))}
              placeholder="例：長期インターンで受注率を改善した経験"
              value={newEpisode.title}
            />
          </div>
          <div className="grid gap-2">
            <Label>カテゴリ</Label>
            <Select
              disabled={creating}
              onChange={(event) => setNewEpisode((current) => ({ ...current, category: event.target.value as EpisodeCategory }))}
              options={EPISODE_CATEGORIES}
              value={newEpisode.category}
            />
          </div>
          <div className="grid gap-2">
            <Label>強みタグ</Label>
            <Input
              disabled={creating}
              onChange={(event) => setNewEpisode((current) => ({ ...current, strength_tags: event.target.value }))}
              placeholder="課題発見, 巻き込み, やり切る力"
              value={newEpisode.strength_tags}
            />
          </div>
          <div className="grid gap-2">
            <Label>要約</Label>
            <Textarea
              disabled={creating}
              onChange={(event) => setNewEpisode((current) => ({ ...current, summary: event.target.value }))}
              value={newEpisode.summary}
            />
          </div>
          <div className="grid gap-2 md:col-span-2">
            <Label>詳細</Label>
            <Textarea
              disabled={creating}
              onChange={(event) => setNewEpisode((current) => ({ ...current, detail_text: event.target.value }))}
              value={newEpisode.detail_text}
            />
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <Button disabled={creating || !newEpisode.title.trim()} type="submit">
            {creating ? "追加中..." : "追加してこの企業に紐付け"}
          </Button>
        </div>
      </form>

      {episodes.length === 0 ? (
        <p className="rounded-md bg-slate-50 p-4 text-sm text-muted-foreground">まだエピソードがありません。</p>
      ) : (
        <div className="space-y-4">
          {episodes.map((episode) => {
            const link = linkByEpisodeId.get(episode.id);

            return (
              <article className={link ? "rounded-md border border-blue-200 bg-blue-50/30 p-4" : "rounded-md border p-4"} key={episode.id}>
                <div className="grid gap-4 md:grid-cols-[1fr_180px]">
                  <div className="grid gap-2">
                    <Label>タイトル</Label>
                    <Input onChange={(event) => updateEpisode(episode.id, "title", event.target.value)} value={episode.title} />
                  </div>
                  <div className="grid gap-2">
                    <Label>カテゴリ</Label>
                    <Select
                      onChange={(event) => updateEpisode(episode.id, "category", (event.target.value || null) as EpisodeCategory | null)}
                      options={EPISODE_CATEGORIES}
                      value={episode.category ?? ""}
                    />
                  </div>
                </div>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div className="grid gap-2">
                    <Label>強みタグ</Label>
                    <Input
                      onChange={(event) => updateEpisode(episode.id, "strength_tags", parseCommaList(event.target.value))}
                      value={episode.strength_tags.join(", ")}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>要約</Label>
                    <Textarea onChange={(event) => updateEpisode(episode.id, "summary", event.target.value || null)} value={episode.summary ?? ""} />
                  </div>
                  <div className="grid gap-2 md:col-span-2">
                    <Label>詳細</Label>
                    <Textarea
                      onChange={(event) => updateEpisode(episode.id, "detail_text", event.target.value || null)}
                      value={episode.detail_text ?? ""}
                    />
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap justify-end gap-2">
                  {link ? (
                    <Button disabled={savingId === episode.id} onClick={() => unlinkEpisode(link)} variant="outline">
                      <Unlink className="h-4 w-4" />
                      紐付け解除
                    </Button>
                  ) : (
                    <Button disabled={savingId === episode.id} onClick={() => linkEpisode(episode)} variant="outline">
                      <Link2 className="h-4 w-4" />
                      この企業で使う
                    </Button>
                  )}
                  <Button disabled={savingId === episode.id || !episode.title.trim()} onClick={() => saveEpisode(episode)}>
                    <Save className="h-4 w-4" />
                    {savingId === episode.id ? "保存中..." : "保存"}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
