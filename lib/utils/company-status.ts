import type { SelectionStatus } from "@/lib/constants";
import type { Company } from "@/types/company";

export const CLOSED_SELECTION_STATUSES = [
  "offer",
  "rejected_es",
  "rejected_web_test",
  "rejected_gd",
  "rejected_first_interview",
  "rejected_second_interview",
  "rejected_final_interview",
  "rejected_other",
  "rejected",
  "withdrawn",
] as const satisfies readonly SelectionStatus[];

export function isClosedSelectionStatus(status: SelectionStatus | string | null | undefined) {
  return (CLOSED_SELECTION_STATUSES as readonly string[]).includes(status ?? "");
}

export function isClosedCompany(company: Pick<Company, "selection_status"> | { selection_status: string | null | undefined }) {
  return isClosedSelectionStatus(company.selection_status);
}

export function filterActiveCompanies<T extends { selection_status: string | null | undefined }>(companies: T[]) {
  return companies.filter((company) => !isClosedCompany(company));
}
