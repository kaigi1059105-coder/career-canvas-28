# Career Canvas 28 / 就活管理OS

28卒向けのサマーインターン・就活管理Webアプリです。企業管理、締切、NEXTアクション、タスク、リマインド、ES、面接対策、勝ち筋メモ、AI支援、インターン情報をまとめて管理します。

## 技術スタック

- Next.js 15 / App Router
- TypeScript
- Tailwind CSS
- shadcn/ui 方針の自前UI
- Supabase Auth / PostgreSQL / RLS
- Vercel デプロイ前提

## ローカル起動

```bash
npm install
cp .env.example .env.local
npm run dev
```

`.env.local` には最低限以下を設定します。

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

AIを本番利用する場合だけ、サーバー側環境変数に `OPENAI_API_KEY` を設定します。未設定でもモックに自動フォールバックします。

## Supabase セットアップ

1. Supabase の SQLエディタで `supabase/schema.sql` を実行します。
2. 必要に応じて `supabase/seed.sql` を実行します。
3. 追加マイグレーションを使う場合は、該当SQLを一度だけ実行します。
4. Authentication の Email provider を有効にします。
5. 開発中にメール確認を省略したい場合は、Supabase側で Email confirmation を一時的に無効化します。

RLSは `auth.uid()` と各テーブルの `user_id` を照合し、自分のデータだけを閲覧・作成・更新・削除できる方針です。

## 主要機能

- ログイン/ログアウト
- ユーザーごとのデータ分離
- 企業登録、企業一覧、企業別キャンバス
- NEXTアクション、締切、タスク、リマインド
- ダッシュボード、今日の優先対応
- ES設問、ESライブラリ、面接対策、勝ち筋メモ、エピソード管理
- 応募判断、選考後レビュー、面接前チェックリスト
- 締切危険度、応募ポートフォリオ
- AI企業分析、ES添削、面接質問、逆質問、勝ち筋補助
- 28卒インターン情報、CSV取り込み、企業管理への即追加
- Googleカレンダー追加リンク、ICSダウンロード
- PWA用 manifest と仮アイコン

## 外部連携

現在はOAuthなしで使える範囲にしています。

- Googleカレンダー: 追加リンクで手動登録
- ICS: ファイルダウンロードで手動登録
- アプリ内通知: トップバーの通知ベルに、期限が来たリマインドを表示
- メール通知: 将来拡張（Resend等のメールAPIキー設定後に有効化予定）
- LINE通知: 将来拡張（LINE Messaging APIのチャネル設定後に有効化予定）

将来の外部連携用に、以下の環境変数を `.env.example` に用意しています。

```bash
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
LINE_CHANNEL_ID=
LINE_CHANNEL_SECRET=
```

## AI設定

AI生成は `/api/ai/generate` の Route Handler でサーバー側実行します。APIキーはクライアントへ渡しません。

Claude（Anthropic）とOpenAIの両方に対応しています。`ANTHROPIC_API_KEY` が設定されていればClaudeを優先し、なければ `OPENAI_API_KEY` を使います。

```bash
# どちらか片方でOK
ANTHROPIC_API_KEY=
ANTHROPIC_MODEL=claude-opus-4-8

OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
```

どちらのキーも未設定、またはAPI呼び出しに失敗した場合はモック結果を返します（アプリは止まりません）。

## CSVインポート形式

インターン情報ページでは以下の列を取り込めます。

```csv
企業名,イベント名,卒年,締切日,URL,応募条件,業界,タグ,メモ
SmartHR,28卒サマーインターン,2028,2026-06-01,https://example.com,SaaS志望者向け,SaaS,SaaS;本命,確認したい
```

タグは `;` 区切りがおすすめです。

## Vercel デプロイ手順

1. GitHubにリポジトリを置きます。
2. Vercelでこのリポジトリをインポートします。
3. Environment Variables に `.env.example` の必要項目を設定します。
4. Supabase の Authentication URL 設定で、Vercelの本番URLを許可します。
5. Supabase のRLSが有効なことを確認します。
6. デプロイ後、スマホでログイン、企業追加、企業詳細保存を確認します。

## スマホでアプリのように使う方法

ローカル開発中にスマホで見る場合は、PCとスマホを同じWi-Fiにつなぎ、PCのLAN用URLを開きます。

例:

```bash
npm run dev:lan
```

スマホでは `http://<PCのIPアドレス>:3000` を開いてください。`localhost:3000` はスマホ自身を見に行くため開けません。

### iPhone

1. SafariでURLを開く
2. 共有ボタンを押す
3. 「ホーム画面に追加」を押す
4. 「追加」を押す

### Android

1. ChromeでURLを開く
2. メニューを押す
3. 「ホーム画面に追加」を押す
4. 「追加」を押す

PWA用のアイコンは以下に置いています。

- `public/icons/icon-192.png`
- `public/icons/icon-512.png`
- `public/apple-touch-icon.png`

## 本番公開前チェックリスト

- Supabase URL / anon key がVercelに設定されている
- RLSが主要テーブルで有効
- SQL追加ファイルを本番DBに適用済み
- Authのメール確認設定が運用方針どおり
- スマホで `/dashboard` `/companies` `/focus` `/internships` が大きく崩れない
- AIを使う場合は `OPENAI_API_KEY` をVercelに設定
- Google/LINE本格連携は、OAuthやWebhook設定後に別途実装

## 品質方針

- `npm run typecheck`
- `npm run lint`
- `npm run test`（Vitestによる計算ロジックのテスト）
- `npm run build`

計算ロジックは `lib/utils` に純粋関数として分離し、`tests/` 配下のVitestでテストしています（優先度スコア、締切危険度、日付計算、CSV取り込み）。
詳しいテスト方針は `docs/quality-check.md` に整理しています。
