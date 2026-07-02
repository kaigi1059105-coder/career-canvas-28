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
        "h-11 w-full cursor-pointer appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-9 text-base text-slate-900 shadow-sm outline-none transition-all duration-150 md:h-10 md:text-sm",
        "bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2394a3b8%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22/%3E%3C/svg%3E')] bg-[position:right_0.65rem_center] bg-no-repeat",
        "hover:border-slate-300 focus:border-primary/60 focus:ring-4 focus:ring-ring/10",
        "disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60",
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
