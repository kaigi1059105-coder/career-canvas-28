import { CompanyCard } from "@/components/companies/company-card";
import { SELECTION_STATUS, getOptionLabel } from "@/lib/constants";
import type { CompanyListEditableField, CompanyListInlineUpdate, CompanyListItem } from "@/types/company";

export function CompanyKanban({
  companies,
  onUpdate,
  savingCellKey,
}: {
  companies: CompanyListItem[];
  savingCellKey?: string | null;
  onUpdate?: (company: CompanyListItem, patch: CompanyListInlineUpdate, field: CompanyListEditableField) => void;
}) {
  return (
    <div className="overflow-x-auto pb-2">
      <div className="grid min-w-[980px] grid-cols-4 gap-3 xl:grid-cols-6">
        {SELECTION_STATUS.map((status) => {
          const items = companies.filter((company) => company.selection_status === status.value);
          if (items.length === 0) return null;

          return (
            <section className="rounded-2xl border border-slate-200 bg-slate-50 p-3" key={status.value}>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-950">{getOptionLabel(SELECTION_STATUS, status.value)}</h3>
                <span className="rounded-lg bg-white px-2 py-1 text-xs text-slate-500 shadow-sm">{items.length}</span>
              </div>
              <div className="space-y-3">
                {items.map((company) => (
                  <CompanyCard company={company} key={company.id} onUpdate={onUpdate} savingCellKey={savingCellKey} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
