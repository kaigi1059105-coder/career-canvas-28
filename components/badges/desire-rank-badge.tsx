import { Badge } from "@/components/ui/badge";
import { DESIRE_RANK, getOptionLabel, type DesireRank } from "@/lib/constants";

const desireTone: Record<DesireRank, "slate" | "blue" | "emerald" | "amber" | "red" | "violet"> = {
  s: "blue",
  a: "emerald",
  b: "amber",
  c: "slate",
  pending: "violet",
};

export function DesireRankBadge({ desireRank }: { desireRank: DesireRank | null }) {
  if (!desireRank) return <Badge tone="slate">未設定</Badge>;
  return <Badge tone={desireTone[desireRank]}>{getOptionLabel(DESIRE_RANK, desireRank)}</Badge>;
}
