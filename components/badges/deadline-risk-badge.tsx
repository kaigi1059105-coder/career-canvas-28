import { Badge } from "@/components/ui/badge";
import type { DeadlineRisk } from "@/lib/utils/deadline-risk";

const toneByRisk = {
  red: "red",
  orange: "amber",
  yellow: "amber",
  blue: "blue",
} as const;

export function DeadlineRiskBadge({ risk }: { risk: DeadlineRisk }) {
  return <Badge tone={toneByRisk[risk.level]}>危険度 {risk.label}</Badge>;
}
