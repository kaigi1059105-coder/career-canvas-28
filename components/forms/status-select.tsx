"use client";

import { Select } from "@/components/ui/select";
import { SELECTION_STATUS, type SelectionStatus } from "@/lib/constants";

type StatusSelectProps = {
  value: SelectionStatus;
  disabled?: boolean;
  onChange: (value: SelectionStatus) => void;
};

export function StatusSelect({ value, disabled, onChange }: StatusSelectProps) {
  return (
    <Select
      disabled={disabled}
      onChange={(event) => onChange((event.target.value || "not_applied") as SelectionStatus)}
      options={SELECTION_STATUS}
      placeholder="選考ステータス"
      value={value}
    />
  );
}
