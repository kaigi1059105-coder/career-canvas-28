import Anthropic from "@anthropic-ai/sdk";

import { getMockCompanyAnalysis } from "@/lib/ai/mock-company-analysis";
import { buildAiPrompt } from "@/lib/ai/prompts";
import type {
  AiGenerateRequest,
  AiGenerateResponse,
  CompanyAnalysisMode,
  MockCompanyAnalysis,
} from "@/lib/ai/types";

type OpenAiResponse = {
  output_text?: string;
  output?: {
    content?: {
      text?: string;
    }[];
    text?: string;
  }[];
};

const fallbackTexts: Record<AiGenerateRequest["kind"], string> = {
  company_analysis: "APIキー未設定のため、モック企業分析を表示しています。",
  es_revision:
    "【改善方針】\n結論を先に置き、行動と成果を数字で補強しましょう。\n\n【修正版の方向性】\n課題、行動、結果、学び、企業で活かせる点の順に整理すると伝わりやすくなります。",
  interview_questions:
    "1. なぜこの業界を志望していますか。\n確認意図: 業界理解と就活軸の一貫性。\n\n2. 学生時代に最も力を入れたことは何ですか。\n確認意図: 行動量と再現性。",
  reverse_questions:
    "1. 新卒が早期に成果を出すために、入社前から準備しておくべきことは何ですか。\n2. 現場で活躍している若手に共通する行動は何ですか。",
  win_strategy:
    "【刺さる強み】\n顧客課題を自分ごと化し、周囲を巻き込みながら改善できる点。\n\n【志望理由の核】\n事業成長と顧客価値の両方に近い距離で関われること。",
};

export async function generateAiContent(input: AiGenerateRequest): Promise<AiGenerateResponse> {
  const anthropicApiKey = process.env.ANTHROPIC_API_KEY;
  const openAiApiKey = process.env.OPENAI_API_KEY;
  const mode = input.mode ?? "quick_3min";

  if (anthropicApiKey) {
    return generateWithAnthropic(input, mode, anthropicApiKey);
  }

  if (!openAiApiKey) {
    return createMockResponse(
      input,
      mode,
      "ANTHROPIC_API_KEY / OPENAI_API_KEY が未設定のため、モック結果を表示しています。",
    );
  }

  const apiKey = openAiApiKey;
  const { instructions, prompt } = buildAiPrompt(input);

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        instructions,
        input: prompt,
        max_output_tokens: 1400,
      }),
    });

    if (!response.ok) {
      return createMockResponse(input, mode, `OpenAI APIの呼び出しに失敗したため、モック結果を表示しています。status=${response.status}`);
    }

    const payload = (await response.json()) as OpenAiResponse;
    const output = extractOutputText(payload) || fallbackTexts[input.kind];

    return {
      kind: input.kind,
      provider: "openai",
      output,
      analysis: input.kind === "company_analysis" ? parseCompanyAnalysis(input.companyName || "対象企業", mode, output) : undefined,
    };
  } catch {
    return createMockResponse(input, mode, "AI生成中にエラーが発生したため、モック結果を表示しています。");
  }
}

async function generateWithAnthropic(
  input: AiGenerateRequest,
  mode: CompanyAnalysisMode,
  apiKey: string,
): Promise<AiGenerateResponse> {
  const { instructions, prompt } = buildAiPrompt(input);

  try {
    const client = new Anthropic({ apiKey });
    const message = await client.messages.create({
      model: process.env.ANTHROPIC_MODEL || "claude-opus-4-8",
      max_tokens: 2000,
      system: instructions,
      messages: [{ role: "user", content: prompt }],
    });

    if (message.stop_reason === "refusal") {
      return createMockResponse(input, mode, "AIが応答を生成できなかったため、モック結果を表示しています。");
    }

    const output = message.content
      .filter((block): block is Anthropic.TextBlock => block.type === "text")
      .map((block) => block.text)
      .join("\n")
      .trim();

    if (!output) {
      return createMockResponse(input, mode, "AIの応答が空だったため、モック結果を表示しています。");
    }

    return {
      kind: input.kind,
      provider: "anthropic",
      output,
      analysis:
        input.kind === "company_analysis"
          ? parseCompanyAnalysis(input.companyName || "対象企業", mode, output)
          : undefined,
    };
  } catch {
    return createMockResponse(input, mode, "AI生成中にエラーが発生したため、モック結果を表示しています。");
  }
}

async function createMockResponse(
  input: AiGenerateRequest,
  mode: CompanyAnalysisMode,
  warning: string,
): Promise<AiGenerateResponse> {
  if (input.kind === "company_analysis") {
    const analysis = await getMockCompanyAnalysis(input.companyName || "対象企業", mode);
    return {
      kind: input.kind,
      provider: "mock",
      output: formatCompanyAnalysis(analysis),
      analysis,
      warning,
    };
  }

  return {
    kind: input.kind,
    provider: "mock",
    output: fallbackTexts[input.kind],
    warning,
  };
}

function extractOutputText(payload: OpenAiResponse) {
  if (payload.output_text?.trim()) return payload.output_text.trim();

  return (
    payload.output
      ?.flatMap((item) => {
        if (item.text) return [item.text];
        return item.content?.map((content) => content.text).filter(Boolean) ?? [];
      })
      .join("\n")
      .trim() ?? ""
  );
}

function parseCompanyAnalysis(companyName: string, mode: CompanyAnalysisMode, output: string): MockCompanyAnalysis {
  return {
    companyName,
    mode,
    facts: extractSection(output, "事実"),
    assumptions: extractSection(output, "推測"),
    interviewPhrases: extractSection(output, "面接で使える言い換え"),
    cautions: extractSection(output, "注意点"),
  };
}

function extractSection(output: string, heading: string) {
  const match = output.match(new RegExp(`【${heading}】([\\s\\S]*?)(?=\\n?【|$)`));
  const section = match?.[1]?.trim();
  if (!section) return ["生成結果の該当セクションを確認してください。"];

  return section
    .split(/\n+/)
    .map((line) => line.replace(/^[-・\d.\s]+/, "").trim())
    .filter(Boolean)
    .slice(0, 6);
}

function formatCompanyAnalysis(analysis: MockCompanyAnalysis) {
  return [
    "【事実】",
    ...analysis.facts.map((item) => `・${item}`),
    "",
    "【推測】",
    ...analysis.assumptions.map((item) => `・${item}`),
    "",
    "【面接で使える言い換え】",
    ...analysis.interviewPhrases.map((item) => `・${item}`),
    "",
    "【注意点】",
    ...analysis.cautions.map((item) => `・${item}`),
  ].join("\n");
}
