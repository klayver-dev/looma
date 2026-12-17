import type { ColumnType, TableCondition, TableField } from "@/types/table";

/** Comparações de cada tipo de coluna (VIS-12). A primeira é a padrão. */
export const OPERATORS: Record<
  ColumnType,
  readonly [operator: string, label: string][]
> = {
  text: [
    ["contains", "contém"],
    ["notcontains", "não contém"],
    ["eq", "é igual a"],
  ],
  number: [
    ["eq", "é igual a"],
    ["gt", "é maior que"],
    ["lt", "é menor que"],
  ],
  option: [
    ["eq", "é"],
    ["neq", "não é"],
  ],
  date: [
    ["from", "a partir de"],
    ["until", "até"],
    ["on", "em"],
  ],
};

export function newCondition(field: TableField): TableCondition {
  return { field: field.id, operator: OPERATORS[field.type][0][0], value: "" };
}

/** `campo:operador:valor`, como no contrato. O valor pode ter dois pontos. */
export function serializeCondition(condition: TableCondition): string {
  const value = condition.value.trim();
  return `${condition.field}:${condition.operator}:${value}`;
}

/** A condição como a API espera, com o número na unidade dela. */
export function toApiCondition(
  condition: TableCondition,
  fields: readonly TableField[],
): string {
  const scale = fields.find(({ id }) => id === condition.field)?.scale;
  return serializeCondition(
    scale
      ? {
          ...condition,
          value: String(Math.round(Number(condition.value) * scale)),
        }
      : condition,
  );
}

/** Lê a condição do endereço. Um link antigo ou errado é ignorado. */
export function parseCondition(
  text: string,
  fields: readonly TableField[],
): TableCondition | null {
  const [id, operator, ...rest] = text.split(":");
  const value = rest.join(":");
  const field = fields.find((item) => item.id === id);
  const known =
    field && OPERATORS[field.type].some(([name]) => name === operator);
  return known && value.trim() ? { field: id, operator, value } : null;
}

export const isComplete = ({ value }: TableCondition) => value.trim() !== "";
