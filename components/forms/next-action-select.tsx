"use client";

import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { NEXT_ACTION_SUGGESTIONS, NEXT_ACTION_TYPES, getOptionLabel, type NextActionType, type SelectionStatus } from "@/lib/constants";

type NextActionSelectProps = {
  value: NextActionType | null;
  selectionStatus?: SelectionStatus;
  disabled?: boolean;
  onChange: (value: NextActionType | null) => void;
};

export function NextActionSelect({ value, selectionStatus, disabled, onChange }: NextActionSelectProps) {
  const suggestions = selectionStatus ? NEXT_ACTION_SUGGESTIONS[selectionStatus] : [];

  return (
    <div className="space-y-2">
      <Select
        disabled={disabled}
        onChange={(event) => onChange((event.target.value || null) as NextActionType | null)}
        options={NEXT_ACTION_TYPES}
        placeholder="NEXTアクションを選択"
        value={value ?? ""}
      />
      {suggestions.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500">おすすめ</span>
          {suggestions.map((suggestion) => (
            <Button
              disabled={disabled}
              key={suggestion}
              onClick={() => onChange(suggestion)}
              size="sm"
              type="button"
              variant={value === suggestion ? "secondary" : "outline"}
            >
              {getOptionLabel(NEXT_ACTION_TYPES, suggestion)}
            </Button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
