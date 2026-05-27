import * as React from "react";

import type { Option } from "@/lib/constants";
import { cn } from "@/lib/utils/cn";

type SelectProps<T extends string> = Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "children"> & {
  options: readonly Option<T>[];
  placeholder?: string;
};

export function Select<T extends string>({
  className,
  options,
  placeholder = "選択してください",
  ...props
}: SelectProps<T>) {
  return (
    <select
      className={cn(
        "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-base shadow-sm outline-none transition md:h-10 md:text-sm",
        "focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60",
        className,
      )}
      {...props}
    >
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
