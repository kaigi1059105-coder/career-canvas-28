export type Option<T extends string> = {
  value: T;
  label: string;
  description?: string;
};

export const INDUSTRIES = [
  { value: "人材", label: "人材" },
  { value: "人材・IT", label: "人材・IT" },
  { value: "IT", label: "IT" },
  { value: "SaaS", label: "SaaS" },
  { value: "FinTech", label: "FinTech" },
  { value: "広告", label: "広告" },
  { value: "広告・IT", label: "広告・IT" },
  { value: "広告・DX", label: "広告・DX" },
  { value: "マーケティング", label: "マーケティング" },
  { value: "コンサル", label: "コンサル" },
  { value: "総合デベロッパー", label: "総合デベロッパー" },
  { value: "商業系デベロッパー", label: "商業系デベロッパー" },
  { value: "住宅系デベロッパー", label: "住宅系デベロッパー" },
  { value: "不動産仲介", label: "不動産仲介" },
  { value: "不動産管理", label: "不動産管理" },
  { value: "買取再販", label: "買取再販" },
  { value: "金融", label: "金融" },
  { value: "銀行", label: "銀行" },
  { value: "証券", label: "証券" },
  { value: "保険", label: "保険" },
  { value: "カード・決済", label: "カード・決済" },
  { value: "商社", label: "商社" },
  { value: "総合商社", label: "総合商社" },
  { value: "専門商社", label: "専門商社" },
  { value: "メーカー", label: "メーカー" },
  { value: "食品", label: "食品" },
  { value: "消費財", label: "消費財" },
  { value: "化粧品", label: "化粧品" },
  { value: "医薬品", label: "医薬品" },
  { value: "医療・ヘルスケア", label: "医療・ヘルスケア" },
  { value: "小売", label: "小売" },
  { value: "EC", label: "EC" },
  { value: "IT・EC", label: "IT・EC" },
  { value: "IT・CtoC", label: "IT・CtoC" },
  { value: "通信", label: "通信" },
  { value: "物流", label: "物流" },
  { value: "交通・鉄道", label: "交通・鉄道" },
  { value: "航空", label: "航空" },
  { value: "旅行・観光", label: "旅行・観光" },
  { value: "ホテル", label: "ホテル" },
  { value: "ブライダル", label: "ブライダル" },
  { value: "教育", label: "教育" },
  { value: "出版・メディア", label: "出版・メディア" },
  { value: "エンタメ", label: "エンタメ" },
  { value: "ゲーム", label: "ゲーム" },
  { value: "スポーツ", label: "スポーツ" },
  { value: "再エネ", label: "再エネ" },
  { value: "エネルギー", label: "エネルギー" },
  { value: "インフラ", label: "インフラ" },
  { value: "建設", label: "建設" },
  { value: "官公庁・自治体", label: "官公庁・自治体" },
  { value: "NPO・ソーシャル", label: "NPO・ソーシャル" },
] as const satisfies readonly Option<string>[];

export const INTERN_TYPES = [
  { value: "summer", label: "サマーインターン" },
  { value: "early_selection", label: "早期選考" },
  { value: "autumn_winter", label: "秋冬インターン" },
  { value: "main_selection", label: "本選考" },
  { value: "briefing", label: "説明会" },
  { value: "ob_og_visit", label: "OB/OG訪問" },
  { value: "event", label: "イベント" },
  { value: "other", label: "その他" },
] as const satisfies readonly Option<string>[];

export const DESIRE_RANK = [
  { value: "s", label: "S" },
  { value: "a", label: "A" },
  { value: "b", label: "B" },
  { value: "c", label: "C" },
  { value: "pending", label: "保留" },
] as const satisfies readonly Option<string>[];

export const PRIORITY = [
  { value: "high", label: "高" },
  { value: "medium", label: "中" },
  { value: "low", label: "低" },
] as const satisfies readonly Option<string>[];

export const SELECTION_STATUS = [
  { value: "not_applied", label: "未応募" },
  { value: "waiting_selection_start", label: "選考開始待ち" },
  { value: "briefing_attended", label: "説明会参加" },
  { value: "es_drafting", label: "ES作成中" },
  { value: "es_submitted", label: "ES提出済" },
  { value: "waiting_company_reply", label: "企業返信待ち" },
  { value: "web_test", label: "Webテスト" },
  { value: "group_discussion", label: "GD" },
  { value: "first_interview", label: "1次面接" },
  { value: "second_interview", label: "2次面接" },
  { value: "final_interview", label: "最終面接" },
  { value: "offer", label: "合格" },
  { value: "rejected_es", label: "ES落ち" },
  { value: "rejected_web_test", label: "Webテスト落ち" },
  { value: "rejected_gd", label: "GD落ち" },
  { value: "rejected_first_interview", label: "1次面接落ち" },
  { value: "rejected_second_interview", label: "2次面接落ち" },
  { value: "rejected_final_interview", label: "最終面接落ち" },
  { value: "rejected_other", label: "その他不合格" },
  { value: "rejected", label: "その他不合格" },
  { value: "withdrawn", label: "辞退" },
] as const satisfies readonly Option<string>[];

export const NEXT_ACTION_TYPES = [
  { value: "analyze_company", label: "企業分析する" },
  { value: "check_es_questions", label: "ES設問を確認する" },
  { value: "draft_es", label: "ES下書きを作る" },
  { value: "revise_es", label: "ES添削する" },
  { value: "submit_es", label: "ES提出する" },
  { value: "check_web_test", label: "Webテスト確認" },
  { value: "take_web_test", label: "Webテストを受ける" },
  { value: "prepare_web_test", label: "Webテスト対策する" },
  { value: "prepare_gd", label: "GD対策する" },
  { value: "prepare_first_interview", label: "1次面接対策する" },
  { value: "prepare_second_interview", label: "2次面接対策する" },
  { value: "prepare_final_interview", label: "最終面接対策する" },
  { value: "make_reverse_questions", label: "逆質問を作る" },
  { value: "schedule_interview", label: "面接日程を調整する" },
  { value: "attend_interview", label: "面接を受ける" },
  { value: "send_thank_you_email", label: "お礼メールを送る" },
  { value: "waiting_result", label: "結果待ち" },
  { value: "decline", label: "辞退連絡する" },
  { value: "visit_ob_og", label: "OB/OG訪問する" },
  { value: "attend_briefing", label: "説明会に参加する" },
  { value: "check_mypage", label: "マイページ確認する" },
  { value: "waiting_reminder", label: "リマインド待ち" },
  { value: "check_acceptance_deadline", label: "承諾期限を確認する" },
  { value: "compare_companies", label: "他社比較する" },
  { value: "write_reflection", label: "振り返りを書く" },
  { value: "organize_motivation", label: "志望理由を整理する" },
  { value: "record_withdrawal_reason", label: "辞退理由を記録する" },
  { value: "done", label: "完了" },
] as const satisfies readonly Option<string>[];

export const NEXT_ACTION_STATUS = [
  { value: "not_started", label: "未着手" },
  { value: "in_progress", label: "進行中" },
  { value: "done", label: "完了" },
] as const satisfies readonly Option<string>[];

export const TASK_STATUS = [
  { value: "not_started", label: "未着手" },
  { value: "in_progress", label: "進行中" },
  { value: "done", label: "完了" },
  { value: "skipped", label: "スキップ" },
] as const satisfies readonly Option<string>[];

export const REMINDER_TYPES = [
  { value: "today_morning", label: "今日の朝" },
  { value: "today", label: "今日中" },
  { value: "tomorrow_morning", label: "明日の朝" },
  { value: "by_tomorrow", label: "明日まで" },
  { value: "seven_days_before", label: "締切7日前" },
  { value: "three_days_before", label: "締切3日前" },
  { value: "one_day_before", label: "締切前日" },
  { value: "deadline_day", label: "締切当日" },
  { value: "interview_previous_day", label: "面接前日" },
  { value: "interview_day_morning", label: "面接当日の朝" },
  { value: "custom", label: "自由日時" },
] as const satisfies readonly Option<string>[];

export const REMINDER_STATUS = [
  { value: "active", label: "有効" },
  { value: "done", label: "完了" },
  { value: "dismissed", label: "非表示" },
] as const satisfies readonly Option<string>[];

export const ES_COMPLETION_STATUS = [
  { value: "not_started", label: "未着手" },
  { value: "thirty", label: "30%" },
  { value: "seventy", label: "70%" },
  { value: "completed", label: "完成" },
  { value: "submitted", label: "提出済" },
] as const satisfies readonly Option<string>[];

export const EPISODE_CATEGORIES = [
  { value: "gakuchika", label: "ガクチカ" },
  { value: "self_pr", label: "自己PR" },
  { value: "leadership", label: "リーダーシップ" },
  { value: "failure", label: "挫折経験" },
  { value: "teamwork", label: "チーム経験" },
  { value: "career_axis", label: "就活軸" },
] as const satisfies readonly Option<string>[];

export const USAGE_TYPES = [
  { value: "es", label: "ES" },
  { value: "interview", label: "面接" },
  { value: "motivation", label: "志望理由" },
  { value: "reverse_question", label: "逆質問" },
] as const satisfies readonly Option<string>[];

export const APPLICATION_DECISION = [
  { value: "apply", label: "応募する" },
  { value: "hold", label: "保留" },
  { value: "do_not_apply", label: "応募しない" },
  { value: "info_needed", label: "情報不足" },
] as const satisfies readonly Option<string>[];

export const SELECTION_DIFFICULTY = [
  { value: "challenge", label: "チャレンジ" },
  { value: "reasonable", label: "妥当" },
  { value: "safe", label: "安全" },
  { value: "practice", label: "練習" },
  { value: "unknown", label: "不明" },
] as const satisfies readonly Option<string>[];

export const PASS_PROBABILITY = [
  { value: "high", label: "高" },
  { value: "medium", label: "中" },
  { value: "low", label: "低" },
  { value: "unknown", label: "不明" },
] as const satisfies readonly Option<string>[];

export const SELECTION_REVIEW_TYPES = [
  { value: "interview", label: "面接" },
  { value: "group_discussion", label: "GD" },
  { value: "web_test", label: "Webテスト" },
  { value: "briefing", label: "説明会" },
  { value: "other", label: "その他" },
] as const satisfies readonly Option<string>[];

export const REVIEW_FEELINGS = [
  { value: "good", label: "良い" },
  { value: "normal", label: "普通" },
  { value: "subtle", label: "微妙" },
  { value: "bad", label: "悪い" },
] as const satisfies readonly Option<string>[];

export const SELECTION_REVIEW_RESULTS = [
  { value: "waiting", label: "結果待ち" },
  { value: "passed", label: "通過" },
  { value: "rejected", label: "不合格" },
  { value: "withdrawn", label: "辞退" },
  { value: "unknown", label: "不明" },
] as const satisfies readonly Option<string>[];

export const ES_LIBRARY_CATEGORIES = [
  { value: "gakuchika_400", label: "ガクチカ400字" },
  { value: "gakuchika_300", label: "ガクチカ300字" },
  { value: "self_pr_400", label: "自己PR400字" },
  { value: "self_pr_300", label: "自己PR300字" },
  { value: "failure", label: "挫折経験" },
  { value: "leadership", label: "リーダー経験" },
  { value: "values", label: "価値観" },
  { value: "motivation_template", label: "志望理由テンプレ" },
  { value: "long_internship", label: "長期インターン経験" },
  { value: "part_time_job", label: "アルバイト経験" },
  { value: "other", label: "その他" },
] as const satisfies readonly Option<string>[];

export type Industry = (typeof INDUSTRIES)[number]["value"];
export type InternType = (typeof INTERN_TYPES)[number]["value"];
export type DesireRank = (typeof DESIRE_RANK)[number]["value"];
export type Priority = (typeof PRIORITY)[number]["value"];
export type SelectionStatus = (typeof SELECTION_STATUS)[number]["value"];
export type NextActionType = (typeof NEXT_ACTION_TYPES)[number]["value"];
export type NextActionStatus = (typeof NEXT_ACTION_STATUS)[number]["value"];
export type TaskStatus = (typeof TASK_STATUS)[number]["value"];
export type ReminderType = (typeof REMINDER_TYPES)[number]["value"];
export type ReminderStatus = (typeof REMINDER_STATUS)[number]["value"];
export type EsCompletionStatus = (typeof ES_COMPLETION_STATUS)[number]["value"];
export type EpisodeCategory = (typeof EPISODE_CATEGORIES)[number]["value"];
export type UsageType = (typeof USAGE_TYPES)[number]["value"];
export type ApplicationDecision = (typeof APPLICATION_DECISION)[number]["value"];
export type SelectionDifficulty = (typeof SELECTION_DIFFICULTY)[number]["value"];
export type PassProbability = (typeof PASS_PROBABILITY)[number]["value"];
export type SelectionReviewType = (typeof SELECTION_REVIEW_TYPES)[number]["value"];
export type ReviewFeeling = (typeof REVIEW_FEELINGS)[number]["value"];
export type SelectionReviewResult = (typeof SELECTION_REVIEW_RESULTS)[number]["value"];
export type EsLibraryCategory = (typeof ES_LIBRARY_CATEGORIES)[number]["value"];

export const NEXT_ACTION_SUGGESTIONS: Record<SelectionStatus, NextActionType[]> = {
  not_applied: ["analyze_company", "check_es_questions"],
  waiting_selection_start: ["attend_briefing", "check_mypage"],
  briefing_attended: ["analyze_company", "check_es_questions"],
  es_drafting: ["draft_es", "revise_es"],
  es_submitted: ["check_web_test", "waiting_result"],
  waiting_company_reply: ["waiting_result", "check_mypage"],
  web_test: ["prepare_web_test", "take_web_test"],
  group_discussion: ["prepare_gd"],
  first_interview: ["prepare_first_interview", "make_reverse_questions"],
  second_interview: ["prepare_second_interview", "make_reverse_questions"],
  final_interview: ["prepare_final_interview", "organize_motivation"],
  offer: ["done"],
  rejected_es: ["done"],
  rejected_web_test: ["done"],
  rejected_gd: ["done"],
  rejected_first_interview: ["done"],
  rejected_second_interview: ["done"],
  rejected_final_interview: ["done"],
  rejected_other: ["done"],
  rejected: ["done"],
  withdrawn: ["done"],
};

export function getOptionLabel<T extends string>(
  options: readonly Option<T>[],
  value: T | string | null | undefined,
) {
  return options.find((option) => option.value === value)?.label ?? "未設定";
}
