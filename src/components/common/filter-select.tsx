"use client";

import { Select, type SelectOption } from "@/components/ui/select";
import { cn } from "@/lib/utils";

const NONE = "none";

interface FilterSelectProps {
  label: string;
  /** Vazio não filtra. */
  value: string;
  options: readonly SelectOption[];
  onChange: (value: string) => void;
  /** Primeira opção, que tira o filtro. */
  noneLabel?: string;
  className?: string;
}

/** Select que filtra uma lista. Fica laranja quando está filtrando. */
export function FilterSelect({
  label,
  value,
  options,
  onChange,
  noneLabel = "Todos",
  className,
}: FilterSelectProps) {
  return (
    <Select
      aria-label={label}
      className={cn("w-auto max-w-52", className)}
      value={value}
      placeholder={label}
      highlighted={value !== ""}
      options={[{ value: NONE, label: noneLabel }, ...options]}
      onChange={(next) => onChange(next === NONE ? "" : next)}
    />
  );
}
