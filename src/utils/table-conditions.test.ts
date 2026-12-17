import { describe, expect, it } from "vitest";

import type { TableField } from "@/types/table";

import {
  isComplete,
  newCondition,
  parseCondition,
  serializeCondition,
} from "./table-conditions";

const FIELDS: TableField[] = [
  { id: "name", label: "Tarefa", type: "text" },
  { id: "points", label: "SP", type: "number" },
];

describe("condições da tabela (VIS-12)", () => {
  it("começa com a primeira comparação do tipo e sem valor", () => {
    const condition = newCondition(FIELDS[1]);
    expect(condition).toEqual({ field: "points", operator: "eq", value: "" });
    expect(isComplete(condition)).toBe(false);
  });

  it("vai e volta do endereço, mesmo com dois pontos no valor", () => {
    const condition = { field: "name", operator: "contains", value: "a:b" };
    const text = serializeCondition(condition);
    expect(text).toBe("name:contains:a:b");
    expect(parseCondition(text, FIELDS)).toEqual(condition);
  });

  it.each(["outro:eq:1", "points:contains:1", "points:eq:", "points", ""])(
    "ignora %s",
    (text) => {
      expect(parseCondition(text, FIELDS)).toBeNull();
    },
  );
});
