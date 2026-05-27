"use client";

import { FormEvent, useState } from "react";
import { LogIn, UserPlus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isSupabaseConfigured } from "@/lib/supabase/client";

type AuthMode = "login" | "signup";

export function LoginForm() {
  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isSupabaseConfigured) {
      toast.error("Supabase環境変数を設定してください");
      return;
    }

    if (!email.trim() || password.length < 6) {
      toast.error("メールアドレスと6文字以上のパスワードを入力してください");
      return;
    }

    if (mode === "signup" && !name.trim()) {
      toast.error("名前を入力してください");
      return;
    }

    setLoading(true);

    if (mode === "login") {
      try {
        const response = await fetch("/auth/sign-in", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), password }),
        });
        const result = await readAuthResult(response);

        if (!response.ok) {
          toast.error("ログインに失敗しました", { description: result.error });
          return;
        }

        toast.success("ログインしました");
        window.location.assign("/companies");
      } catch {
        toast.error("ログイン処理が止まりました", {
          description: "画面を更新して再度お試しください。",
        });
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      const response = await fetch("/auth/sign-up", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), name: name.trim(), password }),
      });
      const result = await readAuthResult(response);

      if (!response.ok) {
        toast.error("サインアップに失敗しました", { description: result.error });
        return;
      }

      if (result.needsConfirmation) {
        toast.success("確認メールを送信しました", {
          description: "メール内のリンクを開くとログインできます。",
        });
        return;
      }

      toast.success("アカウントを作成しました");
      window.location.assign("/companies");
    } catch {
      toast.error("アカウント作成処理が止まりました", {
        description: "画面を更新して再度お試しください。",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-canvas">
      <div className="mb-6">
        <p className="text-sm font-medium text-blue-700">Career Canvas 28</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-normal text-slate-950">
          {mode === "login" ? "ログイン" : "サインアップ"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          企業・タスク・ESメモをユーザーごとに分離して管理します。
        </p>
      </div>

      {!isSupabaseConfigured ? (
        <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          `.env.local` に `NEXT_PUBLIC_SUPABASE_URL` と `NEXT_PUBLIC_SUPABASE_ANON_KEY` を設定してください。
        </div>
      ) : null}

      <form className="space-y-4" onSubmit={handleSubmit}>
        {mode === "signup" ? (
          <div className="grid gap-2">
            <Label htmlFor="name">名前</Label>
            <Input
              autoComplete="name"
              disabled={loading}
              id="name"
              onChange={(event) => setName(event.target.value)}
              placeholder="山田 太郎"
              value={name}
            />
          </div>
        ) : null}
        <div className="grid gap-2">
          <Label htmlFor="email">メールアドレス</Label>
          <Input
            autoComplete="email"
            disabled={loading}
            id="email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="student@example.com"
            type="email"
            value={email}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">パスワード</Label>
          <Input
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            disabled={loading}
            id="password"
            onChange={(event) => setPassword(event.target.value)}
            placeholder="6文字以上"
            type="password"
            value={password}
          />
        </div>
        <Button className="w-full" disabled={loading || !isSupabaseConfigured} type="submit">
          {mode === "login" ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
          {loading ? "処理中..." : mode === "login" ? "ログイン" : "アカウント作成"}
        </Button>
      </form>

      <div className="mt-4 text-center text-sm">
        {mode === "login" ? (
          <button className="font-medium text-blue-700 transition hover:text-blue-900" onClick={() => setMode("signup")} type="button">
            アカウントを作成する
          </button>
        ) : (
          <button className="font-medium text-blue-700 transition hover:text-blue-900" onClick={() => setMode("login")} type="button">
            ログインに戻る
          </button>
        )}
      </div>
    </div>
  );
}

async function readAuthResult(response: Response) {
  const contentType = response.headers.get("content-type") ?? "";

  if (!contentType.includes("application/json")) {
    return { error: "ログイン処理の応答を確認できませんでした。画面を更新して再度お試しください。" };
  }

  return (await response.json()) as { error?: string; needsConfirmation?: boolean };
}
