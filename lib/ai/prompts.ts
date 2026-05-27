import type { AiGenerateRequest } from "@/lib/ai/types";

const systemPrompt = [
  "あなたは28卒向けサマーインターン・就活対策に強いキャリア戦略アシスタントです。",
  "出力は日本語で、学生がそのままESや面接準備に使えるように具体的に整理してください。",
  "企業分析では、必ず「【事実】」「【推測】」「【面接で使える言い換え】」「【注意点】」の4見出しで出力してください。",
  "公開情報の断定が難しい場合は、推測であることを明確にしてください。",
].join("\n");

export function buildAiPrompt(input: AiGenerateRequest) {
  const companyName = input.companyName?.trim() || "対象企業";
  const sourceText = input.sourceText?.trim() || "追加情報なし";
  const context = input.context?.trim() || "追加文脈なし";

  switch (input.kind) {
    case "company_analysis":
      return {
        instructions: systemPrompt,
        prompt: [
          `企業名: ${companyName}`,
          `分析モード: ${input.mode ?? "quick_3min"}`,
          `追加文脈: ${context}`,
          "この企業を就活生向けに分析してください。",
        ].join("\n"),
      };
    case "es_revision":
      return {
        instructions: systemPrompt,
        prompt: [
          `企業名: ${companyName}`,
          `追加文脈: ${context}`,
          "次のES本文を添削してください。",
          "改善方針、良い点、弱い点、修正版を分けて出力してください。",
          sourceText,
        ].join("\n\n"),
      };
    case "interview_questions":
      return {
        instructions: systemPrompt,
        prompt: [
          `企業名: ${companyName}`,
          `追加文脈: ${context}`,
          "この企業の面接で聞かれそうな質問を10個作ってください。",
          "質問ごとに、面接官の確認意図と回答の方向性も短く添えてください。",
          sourceText,
        ].join("\n\n"),
      };
    case "reverse_questions":
      return {
        instructions: systemPrompt,
        prompt: [
          `企業名: ${companyName}`,
          `追加文脈: ${context}`,
          "面接で使える逆質問を10個作ってください。",
          "学生が主体性・事業理解・成長意欲を自然に伝えられる質問にしてください。",
          sourceText,
        ].join("\n\n"),
      };
    case "win_strategy":
      return {
        instructions: systemPrompt,
        prompt: [
          `企業名: ${companyName}`,
          `追加文脈: ${context}`,
          "この企業で選考通過するための勝ち筋メモを作ってください。",
          "刺さる強み、使うべきエピソード、避ける話、志望理由の核、懸念への返しを整理してください。",
          sourceText,
        ].join("\n\n"),
      };
  }
}
