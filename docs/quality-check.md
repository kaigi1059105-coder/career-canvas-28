# 品質チェック方針

## 今すぐ確認するコマンド

```bash
npm run typecheck
npm run lint
npm run build
```

まとめて確認する場合:

```bash
npm run check
```

## 本番前の手動確認リスト

- ログインして `/companies` を開ける
- 企業をクイック追加できる
- 企業名から企業別キャンバスへ遷移できる
- 企業別キャンバスで基本情報を保存できる
- 企業一覧から企業を削除できる
- 企業別キャンバスの削除セクションから企業を削除できる
- 削除した企業が一覧に戻っても表示されない
- 別ユーザーの企業が表示・削除できない
- スマホ幅で下部ナビから「ホーム / 今日 / 企業 / タスク / 締切」へ移動できる
- スマホ幅でクイック追加ダイアログが画面内に収まる
- スマホ幅で企業カードから詳細へ移動できる

## テスト対象にする優先順位

1. `lib/utils/priority-score.ts`
2. `lib/utils/deadline-risk.ts`
3. `lib/utils/dashboard-filters.ts`
4. `lib/utils/daily-focus.ts`
5. `lib/utils/today-priorities.ts`
6. `lib/utils/application-portfolio.ts`
7. `lib/internships/csv.ts`

## Vitest導入方針

今はUIやE2Eより、日付・締切・優先度・危険度の純粋関数からテストします。

導入する場合の想定:

```bash
npm install -D vitest
```

追加する想定スクリプト:

```json
{
  "scripts": {
    "test": "vitest run"
  }
}
```

## Playwright導入判断

ログイン、企業追加、企業詳細保存、ダッシュボード表示が安定してから導入します。現時点では本格E2Eより、Supabase接続とRLSの手動確認を優先します。
