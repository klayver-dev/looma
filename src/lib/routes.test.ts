import { expect, it } from "vitest";

import { safeReturnPath } from "@/lib/routes";

it.each([
  ["/tarefas?tarefa=42", "/tarefas?tarefa=42"],
  [null, "/"],
  ["", "/"],
  ["https://outro.com", "/"],
  ["//outro.com", "/"],
  ["/\\outro.com", "/"],
  ["javascript:alert(1)", "/"],
])("volta de %s para %s", (path, expected) => {
  expect(safeReturnPath(path)).toBe(expected);
});
