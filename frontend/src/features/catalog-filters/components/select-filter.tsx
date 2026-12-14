"use client";

import { ChevronDown } from "lucide-react";
import { useId } from "react";

type SelectFilterProps<T extends string> = {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
};

export function SelectFilter<T extends string>({
  label,
  value,
  options,
  onChange,
}: SelectFilterProps<T>) {
  const id = useId();

  return (
    <div className="relative inline-flex h-10 shrink-0 items-center gap-1 rounded-lg border bg-card pr-8 pl-3.5 text-sm transition-colors focus-within:ring-3 focus-within:ring-ring/50 hover:bg-muted">
      <label htmlFor={id} className="text-muted-foreground">
        {label}:
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className="cursor-pointer appearance-none bg-transparent font-medium outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-popover text-popover-foreground">
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 size-4 text-muted-foreground"
        aria-hidden
      />
    </div>
  );
}
