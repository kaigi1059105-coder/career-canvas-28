import { BookOpenText } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { getIndustryGuide } from "@/lib/industry/industry-guides";

export function IndustryGuideCard({ industry }: { industry: string | null | undefined }) {
  const guide = getIndustryGuide(industry);

  if (!industry) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
        業界を入力すると、ここに業界解説が表示されます。
      </div>
    );
  }

  if (!guide) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
        この業界の解説はまだ登録されていません。AI分析またはメモで補完してください。
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-blue-700 shadow-sm">
          <BookOpenText className="h-4 w-4" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-slate-950">業界解説: {guide.name}</h3>
            <Badge tone="blue">面接準備</Badge>
          </div>
          <p className="mt-1 text-sm leading-6 text-slate-700">{guide.summary}</p>
        </div>
      </div>
      <div className="mt-4 grid gap-3 text-sm md:grid-cols-2">
        <GuideItem label="ビジネスモデル" value={guide.businessModel} />
        <GuideItem label="主な顧客" value={guide.customers} />
        <GuideItem label="収益源" value={guide.revenue} />
        <GuideItem label="仕事の特徴" value={guide.workStyle} />
        <GuideItem label="新卒で得られる経験" value={guide.newGradExperience} />
        <GuideItem label="面接で見られやすいポイント" value={guide.interviewPoints} />
        <GuideItem label="志望理由で使える観点" value={guide.motivationAngles} />
        <GuideItem label="注意点" value={guide.cautions} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {guide.examples.map((example) => (
          <Badge key={example}>{example}</Badge>
        ))}
      </div>
    </div>
  );
}

function GuideItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/80 p-3">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 leading-6 text-slate-800">{value}</p>
    </div>
  );
}
