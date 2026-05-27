import { Badge } from "@/components/ui/badge";
import { PRIORITY, getOptionLabel, type Priority } from "@/lib/constants";

const priorityTone: Record<Priority, "slate" | "blue" | "emerald" | "amber" | "red" | "violet"> = {
  high: "red",
  medium: "amber",
  low: "slate",
};

export function PriorityBadge({ priority }: { priority: Priority | null }) {
  if (!priority) return <Badge tone="slate">未設定</Badge>;
  return <Badge tone={priorityTone[priority]}>{getOptionLabel(PRIORITY, priority)}</Badge>;
}
