import type { CompanyAnalysisMode, MockCompanyAnalysis, MockCompetitiveComparison } from "@/lib/ai/types";

export async function getMockCompanyAnalysis(
  companyName: string,
  mode: CompanyAnalysisMode = "quick_3min",
): Promise<MockCompanyAnalysis> {
  const context = modeContext[mode];

  return {
    companyName,
    mode,
    facts: [
      `${companyName}の事業内容・顧客・収益モデルを整理する想定です。`,
      context.fact,
      "MVPでは外部APIに接続せず、固定サンプルを返します。",
    ],
    assumptions: [
      context.assumption,
      "事業成長の背景には、顧客課題の変化や市場拡大がある可能性があります。",
    ],
    interviewPhrases: [
      `${companyName}では、顧客課題を起点に事業を伸ばしている点に魅力を感じています。`,
      context.phrase,
    ],
    cautions: [
      "MVPのAI分析はモックのため、事実確認には公式情報を参照してください。",
      context.caution,
    ],
  };
}

export async function getMockCompetitiveComparison(companyName: string): Promise<MockCompetitiveComparison> {
  return {
    companyName,
    competitors: [
      {
        name: "同業大手A",
        position: "既存顧客基盤が強い大手プレイヤー",
        difference: `${companyName}は、特定領域での深い顧客理解やスピード感を打ち出すと比較しやすいです。`,
        interviewAngle: "大手との違いを、意思決定の速さや現場への近さとして語る。",
      },
      {
        name: "成長スタートアップB",
        position: "新規性とプロダクト開発力で伸びる企業",
        difference: `${companyName}は、事業の安定性と挑戦環境の両方を見て比較する想定です。`,
        interviewAngle: "成長環境だけでなく、顧客への提供価値を軸に志望理由を作る。",
      },
      {
        name: "隣接業界C",
        position: "似た顧客課題を別アプローチで解く企業",
        difference: `${companyName}は、業界のどの課題をどの切り口で解いているかを明確にすると差別化できます。`,
        interviewAngle: "なぜ隣接業界ではなくこの会社なのかを、就活軸と接続する。",
      },
    ],
  };
}

const modeContext: Record<
  CompanyAnalysisMode,
  { fact: string; assumption: string; phrase: string; caution: string }
> = {
  quick_3min: {
    fact: "まずは会社概要、主要事業、顧客、競合を短く把握するための分析です。",
    assumption: "短時間で見る場合は、企業の強みを1つに絞って仮説化すると使いやすくなります。",
    phrase: "短時間で理解した内容を、自分の経験と接続して話せるように整理したいです。",
    caution: "3分分析は入口なので、面接前には公式サイトや採用ページで確認してください。",
  },
  es: {
    fact: "ESでは、事業内容よりも自分の経験との接続が伝わる材料が重要です。",
    assumption: "ESでは、企業の課題に対して自分がどう貢献できるかを一文で置くと強くなります。",
    phrase: "私の経験の中でも、課題を見つけて周囲を巻き込んだ点を活かせると考えています。",
    caution: "ESでは企業分析の説明が長くなりすぎないようにしてください。",
  },
  interview: {
    fact: "面接では、志望理由・入社後にやりたいこと・逆質問に使える粒度が必要です。",
    assumption: "面接官は、企業理解の深さだけでなく再現性のある経験を見ている可能性があります。",
    phrase: "御社の事業で求められる姿勢と、自分の経験で発揮した強みが重なると感じています。",
    caution: "公開情報だけで断定せず、自分なりの仮説として話す方が自然です。",
  },
  final_interview: {
    fact: "最終面接では、なぜこの会社か、入社後どう伸びるかの一貫性が重視されます。",
    assumption: "他社比較と意思決定軸を言語化できると、志望度の高さが伝わりやすくなります。",
    phrase: "複数社を見た中でも、最も自分の軸と事業の方向性が重なるのが御社だと考えています。",
    caution: "志望度の強さだけでなく、具体的に何へ貢献したいかまで話してください。",
  },
  competitive_comparison: {
    fact: "競合比較では、顧客・提供価値・収益モデル・採用で求める人物像を並べて見ます。",
    assumption: "同業比較では、機能差よりも企業がどの市場課題を選んでいるかを見ると整理しやすいです。",
    phrase: "競合と比較しても、御社が選んでいる顧客課題と解き方に一番惹かれています。",
    caution: "競合批判にならないように、比較は事実と自分の軸を中心に話してください。",
  },
};
