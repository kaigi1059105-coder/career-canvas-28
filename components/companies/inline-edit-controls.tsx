"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import { Loader2 } from "lucide-react";

import type { Option } from "@/lib/constants";
import { cn } from "@/lib/utils/cn";
import { toDateInputValue } from "@/lib/utils/date";

type InlineSelectProps<T extends string> = {
  value: T | null;
  options: readonly Option<T>[];
  onChange: (value: T | null) => void;
  placeholder?: string;
  saving?: boolean;
  disabled?: boolean;
  className?: string;
};

export function InlineSelect<T extends string>({
  value,
  options,
  onChange,
  placeholder = "未設定",
  saving = false,
  disabled = false,
  className,
}: InlineSelectProps<T>) {
  return (
    <div className="relative">
      <select
        className={cn(
          "h-8 w-full min-w-0 rounded-lg border border-transparent bg-transparent px-2 pr-7 text-xs font-medium text-slate-700 outline-none transition",
          "hover:border-slate-200 hover:bg-white focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-500/10",
          "disabled:cursor-not-allowed disabled:opacity-60",
          saving && "opacity-70",
          className,
        )}
        disabled={disabled || saving}
        onChange={(event) => onChange((event.target.value || null) as T | null)}
        value={value ?? ""}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {saving ? <Loader2 className="pointer-events-none absolute right-2 top-2 h-4 w-4 animate-spin text-slate-400" /> : null}
    </div>
  );
}

type InlineDateInputProps = {
  value: string | null;
  onChange: (value: string | null) => void;
  saving?: boolean;
  muted?: boolean;
};

export function InlineDateInput({ value, onChange, saving = false, muted = false }: InlineDateInputProps) {
  return (
    <div className="relative">
      <input
        className={cn(
          "h-8 w-full rounded-lg border border-transparent bg-transparent px-2 pr-7 text-xs font-medium text-slate-700 outline-none transition",
          "hover:border-slate-200 hover:bg-white focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-500/10",
          muted && "text-slate-400",
          saving && "opacity-70",
        )}
        disabled={saving}
        onChange={(event) => onChange(event.target.value || null)}
        type="date"
        value={toDateInputValue(value)}
      />
      {saving ? <Loader2 className="pointer-events-none absolute right-2 top-2 h-4 w-4 animate-spin text-slate-400" /> : null}
    </div>
  );
}

type InlineTextInputProps = {
  value: string | null;
  onCommit: (value: string | null) => void;
  listId?: string;
  placeholder?: string;
  saving?: boolean;
};

export function InlineTextInput({ value, onCommit, listId, placeholder = "未設定", saving = false }: InlineTextInputProps) {
  const [draft, setDraft] = useState(value ?? "");

  useEffect(() => {
    setDraft(value ?? "");
  }, [value]);

  function commit() {
    const normalized = draft.trim() || null;
    if (normalized === (value ?? null)) return;
    onCommit(normalized);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.currentTarget.blur();
    }
    if (event.key === "Escape") {
      setDraft(value ?? "");
      event.currentTarget.blur();
    }
  }

  return (
    <div className="relative">
      <input
        className={cn(
          "h-8 w-full rounded-lg border border-transparent bg-transparent px-2 pr-7 text-xs font-medium text-slate-700 outline-none transition",
          "placeholder:text-slate-400 hover:border-slate-200 hover:bg-white focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-500/10",
          saving && "opacity-70",
        )}
        disabled={saving}
        list={listId}
        onBlur={commit}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        value={draft}
      />
      {saving ? <Loader2 className="pointer-events-none absolute right-2 top-2 h-4 w-4 animate-spin text-slate-400" /> : null}
    </div>
  );
}
