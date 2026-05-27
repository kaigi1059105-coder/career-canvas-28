"use client";

import { Select } from "@/components/ui/select";
import { REMINDER_TYPES, type ReminderType } from "@/lib/constants";

type ReminderSelectProps = {
  value: ReminderType | "";
  disabled?: boolean;
  onChange: (value: ReminderType | "") => void;
};

export function ReminderSelect({ value, disabled, onChange }: ReminderSelectProps) {
  return (
    <Select
      disabled={disabled}
      onChange={(event) => onChange(event.target.value as ReminderType | "")}
      options={REMINDER_TYPES}
      placeholder="リマインドタイミング"
      value={value}
    />
  );
}
