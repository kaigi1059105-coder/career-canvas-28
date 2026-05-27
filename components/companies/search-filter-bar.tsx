"use client";

import { Search, SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  DESIRE_RANK,
  INDUSTRIES,
  PRIORITY,
  SELECTION_STATUS,
  type ApplicationDecision,
  type DesireRank,
  type Priority,
  type SelectionStatus,
} from "@/lib/constants";
import type { CompanyQuickFilter } from "@/lib/utils/company-list";

export type CompanyFilters = {
  query: string;
  industry: string;
  desireRank: DesireRank | "";
  selectionStatus: SelectionStatus | "";
  priority: Priority | "";
  applicationDecision: ApplicationDecision | "";
  tag: string;
  deadlineWithin7Days: boolean;
  withoutNextAction: boolean;
  untouched: boolean;
};

type SearchFilterBarProps = {
  filters: CompanyFilters;
  quickFilter: CompanyQuickFilter;
  onChange: (filters: CompanyFilters) => void;
  onQuickFilterChange: (filter: CompanyQuickFilter) => void;
};

const quickFilters: { value: CompanyQuickFilter; label: string }[] = [
  { value: "all", label: "すべて" },
  { value: "favorite", label: "本命" },
  { value: "deadline_week", label: "今週締切" },
  { value: "risky", label: "危険" },
  { value: "untouched", label: "放置" },
  { value: "interview", label: "面接前" },
  { value: "closed", label: "終了済み" },
];

export function SearchFilterBar({ filters, quickFilter, onChange, onQuickFilterChange }: SearchFilterBarProps) {
  return (
    <div className="space-y-3">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {quickFilters.map((filter) => (
          <Button
            className="shrink-0"
            key={filter.value}
            onClick={() => onQuickFilterChange(filter.value)}
            size="sm"
            type="button"
            variant={quickFilter === filter.value ? "secondary" : "outline"}
          >
            {filter.label}
          </Button>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex items-center gap-2 px-1 text-xs font-semibold text-slate-500">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          検索・絞り込み
        </div>
        <div className="mt-3 grid gap-2 md:grid-cols-2 xl:grid-cols-5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              className="pl-9"
              onChange={(event) => onChange({ ...filters, query: event.target.value })}
              placeholder="企業名検索"
              value={filters.query}
            />
          </div>
          <Input
            list="filter-industries"
            onChange={(event) => onChange({ ...filters, industry: event.target.value })}
            placeholder="業界"
            value={filters.industry}
          />
          <datalist id="filter-industries">
            {INDUSTRIES.map((industry) => (
              <option key={industry.value} value={industry.value} />
            ))}
          </datalist>
          <Select
            onChange={(event) => onChange({ ...filters, desireRank: event.target.value as DesireRank | "" })}
            options={DESIRE_RANK}
            placeholder="志望度"
            value={filters.desireRank}
          />
          <Select
            onChange={(event) => onChange({ ...filters, selectionStatus: event.target.value as SelectionStatus | "" })}
            options={SELECTION_STATUS}
            placeholder="選考"
            value={filters.selectionStatus}
          />
          <Select
            onChange={(event) => onChange({ ...filters, priority: event.target.value as Priority | "" })}
            options={PRIORITY}
            placeholder="優先度"
            value={filters.priority}
          />
        </div>
        <div className="mt-2 grid gap-2 md:grid-cols-[1fr_auto_auto_auto]">
          <Input
            onChange={(event) => onChange({ ...filters, tag: event.target.value })}
            placeholder="タグ"
            value={filters.tag}
          />
          <label className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700">
            <input
              checked={filters.deadlineWithin7Days}
              className="h-4 w-4 rounded border-slate-300"
              onChange={(event) => onChange({ ...filters, deadlineWithin7Days: event.target.checked })}
              type="checkbox"
            />
            7日以内
          </label>
          <label className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700">
            <input
              checked={filters.withoutNextAction}
              className="h-4 w-4 rounded border-slate-300"
              onChange={(event) => onChange({ ...filters, withoutNextAction: event.target.checked })}
              type="checkbox"
            />
            NEXT未設定
          </label>
          <label className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700">
            <input
              checked={filters.untouched}
              className="h-4 w-4 rounded border-slate-300"
              onChange={(event) => onChange({ ...filters, untouched: event.target.checked })}
              type="checkbox"
            />
            放置企業
          </label>
        </div>
      </div>
    </div>
  );
}
