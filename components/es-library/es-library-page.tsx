"use client";

import { FormEvent, type ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { BookOpenText, Plus, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { ES_LIBRARY_CATEGORIES, type EsLibraryCategory } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { joinLineList, normalizeText, parseLineList } from "@/lib/utils/text-list";
import type { EsLibraryItem, EsLibraryItemInsert, EsLibraryItemUpdate } from "@/types/es";

type NewItemForm = {
  title: string;
  category: EsLibraryCategory;
  word_count: string;
  body: string;
};

const initialForm: NewItemForm = {
  title: "",
  category: "gakuchika_400",
  word_count: "",
  body: "",
};

export function EsLibraryPage() {
  const router = useRouter();
  const [items, setItems] = useState<EsLibraryItem[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [form, setForm] = useState<NewItemForm>(initialForm);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<EsLibraryCategory | "">("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      router.replace("/login");
      setLoading(false);
      return;
    }

    setUserId(user.id);
    const { data, error } = await supabase
      .from("es_library_items")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false });

    if (error) toast.error("ESライブラリの取得に失敗しました");
    setItems(data ?? []);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    void fetchItems();
  }, [fetchItems]);

  const filteredItems = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return items.filter((item) => {
      if (category && item.category !== category) return false;
      if (!keyword) return true;
      return `${item.title} ${item.body} ${item.tags.join(" ")}`.toLowerCase().includes(keyword);
    });
  }, [category, items, query]);

  function updateItem<K extends keyof EsLibraryItem>(id: string, key: K, value: EsLibraryItem[K]) {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, [key]: value } : item)));
  }

  async function createItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!userId || !form.title.trim() || !form.body.trim()) {
      toast.error("タイトルと本文を入力してください");
      return;
    }

    setCreating(true);
    const payload: EsLibraryItemInsert = {
      user_id: userId,
      title: form.title.trim(),
      category: form.category,
      word_count: form.word_count ? Number(form.word_count) : null,
      body: form.body.trim(),
      fit_company_types: [],
      fit_question_types: [],
      tags: [],
      memo: null,
    };

    const supabase = createClient();
    const { error } = await supabase.from("es_library_items").insert(payload);
    setCreating(false);

    if (error) {
      toast.error("ES素材の追加に失敗しました");
      return;
    }

    toast.success("ES素材を追加しました");
    setForm(initialForm);
    await fetchItems();
  }

  async function saveItem(item: EsLibraryItem) {
    setSavingId(item.id);
    const payload: EsLibraryItemUpdate = {
      title: item.title.trim(),
      category: item.category,
      word_count: item.word_count,
      body: item.body.trim(),
      fit_company_types: item.fit_company_types,
      fit_question_types: item.fit_question_types,
      tags: item.tags,
      memo: normalizeText(item.memo),
      updated_at: new Date().toISOString(),
    };

    const supabase = createClient();
    const { error } = await supabase.from("es_library_items").update(payload).eq("id", item.id).eq("user_id", item.user_id);
    setSavingId(null);

    if (error) {
      toast.error("ES素材の保存に失敗しました");
      return;
    }

    toast.success("ES素材を保存しました");
    await fetchItems();
  }

  async function deleteItem(item: EsLibraryItem) {
    setSavingId(item.id);
    const supabase = createClient();
    const { error } = await supabase.from("es_library_items").delete().eq("id", item.id).eq("user_id", item.user_id);
    setSavingId(null);

    if (error) {
      toast.error("ES素材の削除に失敗しました");
      return;
    }

    toast.success("ES素材を削除しました");
    await fetchItems();
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-44 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <form className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" onSubmit={createItem}>
        <div className="flex items-center gap-2">
          <BookOpenText className="h-5 w-5 text-blue-700" />
          <h2 className="text-lg font-semibold">ES素材を追加</h2>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-[1fr_220px_140px]">
          <Field label="タイトル">
            <Input
              disabled={creating}
              onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
              placeholder="ガクチカ400字"
              value={form.title}
            />
          </Field>
          <Field label="カテゴリ">
            <Select
              disabled={creating}
              onChange={(event) => setForm((current) => ({ ...current, category: event.target.value as EsLibraryCategory }))}
              options={ES_LIBRARY_CATEGORIES}
              value={form.category}
            />
          </Field>
          <Field label="文字数">
            <Input
              disabled={creating}
              min={0}
              onChange={(event) => setForm((current) => ({ ...current, word_count: event.target.value }))}
              type="number"
              value={form.word_count}
            />
          </Field>
        </div>
        <Field className="mt-4" label="本文">
          <Textarea
            disabled={creating}
            onChange={(event) => setForm((current) => ({ ...current, body: event.target.value }))}
            rows={7}
            value={form.body}
          />
        </Field>
        <div className="mt-4 flex justify-end">
          <Button disabled={creating} type="submit">
            <Plus className="h-4 w-4" />
            {creating ? "追加中..." : "追加する"}
          </Button>
        </div>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-[1fr_240px]">
          <Input onChange={(event) => setQuery(event.target.value)} placeholder="タイトル・本文・タグで検索" value={query} />
          <Select
            onChange={(event) => setCategory(event.target.value as EsLibraryCategory | "")}
            options={ES_LIBRARY_CATEGORIES}
            placeholder="カテゴリ"
            value={category}
          />
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-sm">条件に合うES素材はありません。</p>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item) => (
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" key={item.id}>
              <div className="grid gap-4 md:grid-cols-[1fr_220px_140px]">
                <Field label="タイトル">
                  <Input onChange={(event) => updateItem(item.id, "title", event.target.value)} value={item.title} />
                </Field>
                <Field label="カテゴリ">
                  <Select
                    onChange={(event) => updateItem(item.id, "category", event.target.value as EsLibraryCategory)}
                    options={ES_LIBRARY_CATEGORIES}
                    value={item.category}
                  />
                </Field>
                <Field label="文字数">
                  <Input
                    min={0}
                    onChange={(event) => updateItem(item.id, "word_count", event.target.value ? Number(event.target.value) : null)}
                    type="number"
                    value={item.word_count ?? ""}
                  />
                </Field>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <Field className="md:col-span-2" label="本文">
                  <Textarea onChange={(event) => updateItem(item.id, "body", event.target.value)} rows={8} value={item.body} />
                </Field>
                <Field label="使いやすい企業タイプ">
                  <Textarea
                    onChange={(event) => updateItem(item.id, "fit_company_types", parseLineList(event.target.value))}
                    placeholder="1行に1つ"
                    value={joinLineList(item.fit_company_types)}
                  />
                </Field>
                <Field label="使いやすい設問タイプ">
                  <Textarea
                    onChange={(event) => updateItem(item.id, "fit_question_types", parseLineList(event.target.value))}
                    placeholder="1行に1つ"
                    value={joinLineList(item.fit_question_types)}
                  />
                </Field>
                <Field label="タグ">
                  <Input
                    onChange={(event) => updateItem(item.id, "tags", parseCommaList(event.target.value))}
                    placeholder="主体性, チーム, 営業"
                    value={item.tags.join(", ")}
                  />
                </Field>
                <Field label="メモ">
                  <Textarea onChange={(event) => updateItem(item.id, "memo", event.target.value || null)} value={item.memo ?? ""} />
                </Field>
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <Button disabled={savingId === item.id} onClick={() => deleteItem(item)} variant="outline">
                  <Trash2 className="h-4 w-4" />
                  削除
                </Button>
                <Button disabled={savingId === item.id || !item.title.trim() || !item.body.trim()} onClick={() => saveItem(item)}>
                  <Save className="h-4 w-4" />
                  {savingId === item.id ? "保存中..." : "保存"}
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function Field({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <Label>{label}</Label>
      <div className="mt-2">{children}</div>
    </div>
  );
}

function parseCommaList(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}
