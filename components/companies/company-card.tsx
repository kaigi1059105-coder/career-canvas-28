"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { CalendarClock, ChevronRight, Trash2 } from "lucide-react";

import { DeadlineRiskBadge } from "@/components/badges/deadline-risk-badge";
import { InlineDateInput, InlineSelect } from "@/components/companies/inline-edit-controls";
import { IndustryBadge } from "@/components/industry/industry-badge";
import { Button } from "@/components/ui/button";
import { NEXT_ACTION_TYPES, PRIORITY, SELECTION_STATUS } from "@/lib/constants";
import { calculateDeadlineRisk } from "@/lib/utils/deadline-risk";
import { isClosedCompany } from "@/lib/utils/company-status";
import type { CompanyListEditableField, CompanyListInlineUpdate, CompanyListItem } from "@/types/company";

type CompanyCardProps = {
  company: CompanyListItem;
  deleting?: boolean;
  savingCellKey?: string | null;
  onDelete?: (company: CompanyListItem) => void;
  onUpdate?: (company: CompanyListItem, patch: CompanyListInlineUpdate, field: CompanyListEditableField) => void;
};

export function CompanyCard({ company, deleting = false, savingCellKey, onDelete, onUpdate }: CompanyCardProps) {
  const deadlineRisk = calculateDeadlineRisk(company);
  const closed = isClosedCompany(company);

  function isSaving(field: CompanyListEditableField) {
    return savingCellKey === `${company.id}:${field}`;
  }

  return (
    <article
      className={
        closed
          ? "rounded-2xl border border-slate-200 bg-slate-100/80 p-4 text-slate-500 shadow-sm transition active:scale-[0.99]"
          : "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition active:scale-[0.99]"
      }
    >
      <Link className="block" href={`/companies/${company.id}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className={closed ? "truncate text-base font-semibold text-slate-600" : "truncate text-base font-semibold text-slate-950"}>{company.name}</h3>
            <div className="mt-1">
              <IndustryBadge industry={company.industry} />
            </div>
          </div>
          <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
        </div>
      </Link>

      <div className="mt-3 flex flex-wrap gap-1.5">{closed ? null : <DeadlineRiskBadge risk={deadlineRisk} />}</div>

      <div className="mt-4 space-y-3 text-sm">
        <MobileEditRow label="選考">
          <InlineSelect
            onChange={(value) => onUpdate?.(company, { selection_status: value ?? "not_applied" }, "selection_status")}
            options={SELECTION_STATUS}
            saving={isSaving("selection_status")}
            value={company.selection_status}
          />
        </MobileEditRow>
        <MobileEditRow
          label={
            <span className="flex items-center gap-1.5">
              <CalendarClock className="h-4 w-4" />
              締切
            </span>
          }
        >
          <InlineDateInput
            muted={closed}
            onChange={(value) => onUpdate?.(company, { deadline_at: value }, "deadline_at")}
            saving={isSaving("deadline_at")}
            value={company.deadline_at}
          />
        </MobileEditRow>
        <MobileEditRow label="NEXT">
          {closed ? (
            <span className="inline-flex h-8 w-full items-center rounded-lg bg-slate-100 px-2 text-xs font-medium text-slate-400">終了済み</span>
          ) : (
            <InlineSelect
              onChange={(value) => onUpdate?.(company, { next_action_type: value }, "next_action_type")}
              options={NEXT_ACTION_TYPES}
              saving={isSaving("next_action_type")}
              value={company.next_action_type}
            />
          )}
        </MobileEditRow>
        <MobileEditRow label="優先度">
          <InlineSelect
            onChange={(value) => onUpdate?.(company, { priority: value }, "priority")}
            options={PRIORITY}
            saving={isSaving("priority")}
            value={company.priority}
          />
        </MobileEditRow>
      </div>

      {onDelete ? (
        <Button className="mt-3 w-full text-red-700 hover:bg-red-50 hover:text-red-800" disabled={deleting} onClick={() => onDelete(company)} variant="outline">
          <Trash2 className="h-4 w-4" />
          {deleting ? "削除中..." : "削除"}
        </Button>
      ) : null}
    </article>
  );
}

function MobileEditRow({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[72px_1fr] items-center gap-2">
      <span className="text-xs font-medium text-slate-500">{label}</span>
      {children}
    </div>
  );
}
