import { Badge } from "@/components/ui/badge";
import { SELECTION_STATUS, getOptionLabel, type SelectionStatus } from "@/lib/constants";

const statusTone: Record<SelectionStatus, "slate" | "blue" | "emerald" | "amber" | "red" | "violet"> = {
  not_applied: "slate",
  waiting_selection_start: "amber",
  briefing_attended: "blue",
  es_drafting: "amber",
  es_submitted: "blue",
  waiting_company_reply: "blue",
  web_test: "blue",
  group_discussion: "violet",
  first_interview: "emerald",
  second_interview: "emerald",
  final_interview: "red",
  offer: "emerald",
  rejected_es: "slate",
  rejected_web_test: "slate",
  rejected_gd: "slate",
  rejected_first_interview: "slate",
  rejected_second_interview: "slate",
  rejected_final_interview: "slate",
  rejected_other: "slate",
  rejected: "slate",
  withdrawn: "slate",
};

export function StatusBadge({ status }: { status: SelectionStatus }) {
  return <Badge tone={statusTone[status]}>{getOptionLabel(SELECTION_STATUS, status)}</Badge>;
}
