"use client";

import { PlusIcon, XIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useDebouncedText } from "@/hooks/use-debounced-text";
import type { TableCondition, TableField, TableState } from "@/types/table";
import {
  isComplete,
  newCondition,
  OPERATORS,
} from "@/utils/table-conditions";

interface ConditionFilterProps {
  fields: readonly TableField[];
  conditions: TableCondition[];
  match: TableState["match"];
  onChange: (conditions: TableCondition[], match: TableState["match"]) => void;
  onClose: () => void;
}

const JOIN_OPTIONS = [
  { value: "all", label: "E" },
  { value: "any", label: "OU" },
] as const;

/** Filtro por condições: coluna, comparação e valor (VIS-12). */
export function ConditionFilter({
  fields,
  conditions,
  match,
  onChange,
  onClose,
}: ConditionFilterProps) {
  // Aqui ficam também as linhas sem valor, que ainda não filtram nada.
  const [rows, setRows] = useState(() =>
    (conditions.length ? conditions : [newCondition(fields[0])]).map(
      (condition, key) => ({ key, condition }),
    ),
  );

  const apply = (next: typeof rows, join = match) => {
    setRows(next);
    onChange(
      next.map(({ condition }) => condition).filter(isComplete),
      join,
    );
  };
  const change = (key: number, condition: TableCondition) =>
    apply(rows.map((row) => (row.key === key ? { key, condition } : row)));
  const remove = (key: number) => {
    const next = rows.filter((row) => row.key !== key);
    apply(next);
    if (!next.length) onClose();
  };
  const add = () =>
    setRows([
      ...rows,
      {
        key: Math.max(-1, ...rows.map(({ key }) => key)) + 1,
        condition: newCondition(fields[0]),
      },
    ]);

  return (
    <section
      aria-label="Filtro por condições"
      className="mb-3 flex flex-col gap-[9px] rounded-[13px] border border-line bg-panel p-[13px]"
    >
      {rows.map(({ key, condition }, index) => {
        const field =
          fields.find(({ id }) => id === condition.field) ?? fields[0];
        return (
          <div
            key={key}
            className="grid grid-cols-[70px_minmax(120px,200px)_minmax(110px,160px)_minmax(120px,260px)_38px] items-center gap-2 @max-[760px]:grid-cols-[1fr_38px] @max-[760px]:border-b @max-[760px]:border-line @max-[760px]:pb-2.5"
          >
            <div className="text-ink-soft @max-[760px]:col-span-2 @max-[760px]:max-w-24">
              {index === 1 ? (
                <Select
                  aria-label="Juntar condições com"
                  value={match}
                  options={JOIN_OPTIONS}
                  onChange={(join) => apply(rows, join)}
                />
              ) : index === 0 ? (
                "Onde"
              ) : match === "all" ? (
                "E"
              ) : (
                "OU"
              )}
            </div>
            <Select
              aria-label="Coluna"
              value={field.id}
              options={fields.map(({ id, label }) => ({ value: id, label }))}
              onChange={(id) => {
                const next = fields.find((item) => item.id === id);
                if (next && next.id !== field.id)
                  change(key, newCondition(next));
              }}
            />
            <Select
              aria-label="Comparação"
              className="@max-[760px]:col-start-1"
              value={condition.operator}
              options={OPERATORS[field.type].map(([value, label]) => ({
                value,
                label,
              }))}
              onChange={(operator) => change(key, { ...condition, operator })}
            />
            {field.type === "option" ? (
              <Select
                aria-label="Valor"
                className="@max-[760px]:col-start-1"
                value={condition.value}
                options={field.options ?? []}
                onChange={(value) => change(key, { ...condition, value })}
              />
            ) : (
              <ValueInput
                key={field.id}
                field={field}
                value={condition.value}
                onChange={(value) => change(key, { ...condition, value })}
              />
            )}
            <Button
              variant="ghost"
              size="icon"
              className="@max-[760px]:col-start-2 @max-[760px]:row-start-2"
              aria-label="Tirar condição"
              onClick={() => remove(key)}
            >
              <XIcon />
            </Button>
          </div>
        );
      })}
      <div className="flex flex-wrap gap-2.5">
        <Button variant="outline" size="sm" onClick={add}>
          <PlusIcon />
          Adicionar condição
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            onChange([], "all");
            onClose();
          }}
        >
          Limpar filtros
        </Button>
      </div>
    </section>
  );
}

interface ValueInputProps {
  field: TableField;
  value: string;
  onChange: (value: string) => void;
}

const INPUT_TYPES = { text: "text", number: "number", date: "date" } as const;

function ValueInput({ field, value, onChange }: ValueInputProps) {
  const [text, setText] = useDebouncedText(value, onChange);
  return (
    <Input
      aria-label="Valor"
      type={field.type === "option" ? "text" : INPUT_TYPES[field.type]}
      step="any"
      placeholder={field.placeholder ?? "Valor"}
      value={text}
      onChange={(event) => setText(event.target.value)}
      className="@max-[760px]:col-start-1"
    />
  );
}
