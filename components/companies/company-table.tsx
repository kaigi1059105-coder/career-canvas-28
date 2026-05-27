"use client";

import Link from "next/link";
import { Trash2 } from "lucide-react";

import { DeadlineRiskBadge } from "@/components/badges/deadline-risk-badge";
import { CompanyCard } from "@/components/companies/company-card";
import { InlineDateInput, InlineSelect, InlineTextInput } from "@/components/companies/inline-edit-controls";
import { Button } from "@/components/ui/button";
import {
  DESIRE_RANK,
  INDUSTRIES,
  INTERN_TYPES,
  NEXT_ACTION_TYPES,
  PRIORITY,
  SELECTION_STATUS,
} from "@/lib/constants";
import { calculateDeadlineRisk } from "@/lib/utils/deadline-risk";
import { isClosedCompany } from "@/lib/utils/company-status";
import type { CompanyListEditableField, CompanyListInlineUpdate, CompanyListItem } from "@/types/company";

type CompanyTableProps = {
  companies: CompanyListItem[];
  deletingId?: string | null;
  savingCellKey?: string | null;
  onDelete?: (company: CompanyListItem) => void;
  onUpdate?: (company: CompanyListItem, patch: CompanyListInlineUpdate, field: CompanyListEditableField) => void;
};

export function CompanyTable({ companies, deletingId, savingCellKey, onDelete, onUpdate }: CompanyTableProps) {
  if (companies.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="font-medium text-slate-950">条件に合う企業がありません</p>
        <p className="mt-1 text-sm text-slate-500">フィルターを外すか、クイック追加で企業を登録してください。</p>
      </div>
    );
  }

  function isSaving(companyId: string, field: CompanyListEditableField) {
    return savingCellKey === `${companyId}:${field}`;
  }

  return (
    <>
      <datalist id="company-industry-options">
        {INDUSTRIES.map((industry) => (
          <option key={industry.value} value={industry.value} />
        ))}
      </datalist>

      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1040px] text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-3 py-2.5">企業名</th>
                <th className="px-2 py-2.5">応募区分</th>
                <th className="px-2 py-2.5">業界</th>
                <th className="px-2 py-2.5">志望度</th>
                <th className="px-2 py-2.5">選考ステータス</th>
                <th className="px-2 py-2.5">締切</th>
                <th className="px-2 py-2.5">危険度</th>
                <th className="px-2 py-2.5">NEXT</th>
                <th className="px-2 py-2.5">優先度</th>
                <th className="px-2 py-2.5">削除</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {companies.map((company) => {
                const deadlineRisk = calculateDeadlineRisk(company);
                const risky = deadlineRisk.level === "red" || deadlineRisk.level === "orange";
                const closed = isClosedCompany(company);

                return (
                  <tr
                    className={closed ? "bg-slate-50 text-slate-500 transition hover:bg-slate-100" : "transition hover:bg-slate-50"}
                    key={company.id}
                  >
                    <td className="max-w-[210px] px-3 py-2.5">
                      <Link
                        className={closed ? "block truncate font-semibold text-slate-600 transition hover:text-slate-900" : "block truncate font-semibold text-slate-950 transition hover:text-blue-700"}
                        href={`/companies/${company.id}`}
                      >
                        {company.name}
                      </Link>
                    </td>
                    <td className="w-[132px] px-2 py-2.5">
                      <InlineSelect
                        onChange={(value) => onUpdate?.(company, { intern_type: value }, "intern_type")}
                        options={INTERN_TYPES}
                        saving={isSaving(company.id, "intern_type")}
                        value={company.intern_type}
                      />
                    </td>
                    <td className="w-[150px] px-2 py-2.5">
                      <InlineTextInput
                        listId="company-industry-options"
                        onCommit={(value) => onUpdate?.(company, { industry: value }, "industry")}
                        saving={isSaving(company.id, "industry")}
                        value={company.industry}
                      />
                    </td>
                    <td className="w-[92px] px-2 py-2.5">
                      <InlineSelect
                        onChange={(value) => onUpdate?.(company, { desire_rank: value }, "desire_rank")}
                        options={DESIRE_RANK}
                        saving={isSaving(company.id, "desire_rank")}
                        value={company.desire_rank}
                      />
                    </td>
                    <td className="w-[164px] px-2 py-2.5">
                      <InlineSelect
                        onChange={(value) => onUpdate?.(company, { selection_status: value ?? "not_applied" }, "selection_status")}
                        options={SELECTION_STATUS}
                        saving={isSaving(company.id, "selection_status")}
                        value={company.selection_status}
                      />
                    </td>
                    <td className="w-[132px] px-2 py-2.5">
                      <InlineDateInput
                        muted={closed}
                        onChange={(value) => onUpdate?.(company, { deadline_at: value }, "deadline_at")}
                        saving={isSaving(company.id, "deadline_at")}
                        value={company.deadline_at}
                      />
                    </td>
                    <td className="w-[104px] px-2 py-2.5">
                      {closed ? (
                        <span className="inline-flex h-7 items-center rounded-lg bg-slate-100 px-2 text-xs font-medium text-slate-400">終了済み</span>
                      ) : (
                        <div className={risky ? "inline-flex rounded-lg ring-2 ring-red-100" : undefined}>
                          <DeadlineRiskBadge risk={deadlineRisk} />
                        </div>
                      )}
                    </td>
                    <td className="w-[176px] px-2 py-2.5">
                      {closed ? (
                        <span className="inline-flex h-8 items-center rounded-lg bg-slate-100 px-2 text-xs font-medium text-slate-400">終了済み</span>
                      ) : (
                        <InlineSelect
                          onChange={(value) => onUpdate?.(company, { next_action_type: value }, "next_action_type")}
                          options={NEXT_ACTION_TYPES}
                          saving={isSaving(company.id, "next_action_type")}
                          value={company.next_action_type}
                        />
                      )}
                    </td>
                    <td className="w-[96px] px-2 py-2.5">
                      <InlineSelect
                        onChange={(value) => onUpdate?.(company, { priority: value }, "priority")}
                        options={PRIORITY}
                        saving={isSaving(company.id, "priority")}
                        value={company.priority}
                      />
                    </td>
                    <td className="w-[92px] px-2 py-2.5">
                      {onDelete ? (
                        <Button
                          className="text-red-700 hover:bg-red-50 hover:text-red-800"
                          disabled={deletingId === company.id}
                          onClick={() => onDelete(company)}
                          size="sm"
                          variant="ghost"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid gap-3 md:hidden">
        {companies.map((company) => (
          <CompanyCard
            company={company}
            deleting={deletingId === company.id}
            key={company.id}
            onDelete={onDelete}
            onUpdate={onUpdate}
            savingCellKey={savingCellKey}
          />
        ))}
      </div>
    </>
  );
}
