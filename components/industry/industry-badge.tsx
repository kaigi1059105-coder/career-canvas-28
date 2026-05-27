import { Badge } from "@/components/ui/badge";
import { getIndustryGuide } from "@/lib/industry/industry-guides";

export function IndustryBadge({ industry }: { industry: string | null | undefined }) {
  const guide = getIndustryGuide(industry);

  if (!industry) return <span className="text-slate-400">未設定</span>;

  return (
    <span className="group relative inline-flex">
      <Badge tone={guide ? "blue" : "slate"}>{industry}</Badge>
      <span className="pointer-events-none absolute left-0 top-7 z-30 hidden w-72 rounded-2xl border border-slate-200 bg-white p-3 text-xs leading-5 text-slate-700 shadow-xl group-hover:block group-focus-within:block">
        {guide ? (
          <>
            <span className="font-semibold text-slate-950">{guide.name}</span>
            <span className="mt-1 block">{guide.summary}</span>
            <span className="mt-2 block text-slate-500">面接観点: {guide.motivationAngles}</span>
          </>
        ) : (
          "この業界の解説はまだ登録されていません。"
        )}
      </span>
    </span>
  );
}
