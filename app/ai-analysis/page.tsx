import { AiAssistantPanel } from "@/components/ai/ai-assistant-panel";
import { MockAIAnalysisPanel } from "@/components/ai/mock-ai-analysis-panel";

export default function AiAnalysisPage() {
  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <div>
        <p className="text-sm font-medium text-primary">AI Assistant</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-normal text-slate-950">AI企業分析・選考対策</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          企業分析、ES添削、面接想定質問、逆質問、勝ち筋メモをAIで作成します。APIキー未設定時はモックで安全に動きます。
        </p>
      </div>
      <AiAssistantPanel />
      <MockAIAnalysisPanel />
    </section>
  );
}
