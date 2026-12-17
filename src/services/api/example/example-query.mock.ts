import type { z } from "zod";

import type { Pagination } from "@/types/api";
import type { Page } from "@/types/pagination";
import { toDay } from "@/utils/dates";
import { normalize } from "@/utils/text";

import { ExampleFailure, fail } from "./example-router.mock";

/** Confere o corpo com o mesmo schema que o formulário usa. */
export function parse<T>(schema: z.ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (result.success) return result.data;
  throw new ExampleFailure(
    "VALIDATION_ERROR",
    undefined,
    result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      code: issue.code.toUpperCase(),
      message: issue.message,
    })),
  );
}

type Value = string | number | boolean | null;

interface Column<T> {
  type: "text" | "number" | "option" | "date";
  value: (row: T) => Value;
  /** Quando a ordem não é a do valor, como em prioridade. */
  order?: (row: T) => Value;
}

export type Columns<T> = Record<string, Column<T>>;

const OPERATORS: Record<
  Column<never>["type"],
  Record<string, (value: Value, expected: string) => boolean>
> = {
  text: {
    contains: (value, expected) =>
      normalize(String(value ?? "")).includes(normalize(expected)),
    notcontains: (value, expected) =>
      !normalize(String(value ?? "")).includes(normalize(expected)),
    eq: (value, expected) =>
      normalize(String(value ?? "")) === normalize(expected),
  },
  number: {
    eq: (value, expected) => value !== null && Number(value) === +expected,
    gt: (value, expected) => value !== null && Number(value) > +expected,
    lt: (value, expected) => value !== null && Number(value) < +expected,
  },
  option: {
    eq: (value, expected) => String(value) === expected,
    neq: (value, expected) => String(value) !== expected,
  },
  date: {
    from: (value, expected) =>
      value !== null && toDay(String(value)) >= expected,
    until: (value, expected) =>
      value !== null && toDay(String(value)) <= expected,
    on: (value, expected) =>
      value !== null && toDay(String(value)) === expected,
  },
};

/** Aplica `condition` e `match` (VIS-12). */
export function applyConditions<T>(
  rows: T[],
  query: URLSearchParams,
  columns: Columns<T>,
): T[] {
  const tests = query.getAll("condition").map((condition) => {
    const [field, operator, ...rest] = condition.split(":");
    const column = columns[field];
    const test = column && OPERATORS[column.type][operator];
    if (!test) fail("INVALID_QUERY");
    return (row: T) => test(column.value(row), rest.join(":"));
  });
  if (!tests.length) return rows;
  return rows.filter((row) =>
    query.get("match") === "any"
      ? tests.some((test) => test(row))
      : tests.every((test) => test(row)),
  );
}

function compare(a: Value, b: Value): number {
  if (typeof a === "string" && typeof b === "string")
    return a.localeCompare(b, "pt-BR", { numeric: true, sensitivity: "base" });
  return Number(a) - Number(b);
}

export function applySort<T>(
  rows: T[],
  query: URLSearchParams,
  columns: Columns<T>,
  standard?: (a: T, b: T) => number,
): T[] {
  const sorts = query.getAll("sort").map((sort) => {
    const descending = sort.startsWith("-");
    const column = columns[descending ? sort.slice(1) : sort];
    if (!column) fail("INVALID_QUERY");
    const read = column.order ?? column.value;
    return (a: T, b: T) => {
      const [first, second] = [read(a), read(b)];
      // Sem valor fica sempre no fim.
      if (first === null || second === null)
        return Number(first === null) - Number(second === null);
      return compare(first, second) * (descending ? -1 : 1);
    };
  });
  if (standard) sorts.push(standard);
  return [...rows].sort((a, b) => {
    for (const sort of sorts) {
      const result = sort(a, b);
      if (result) return result;
    }
    return 0;
  });
}

const PAGE_SIZES: readonly number[] = [10, 25, 50, 100];

export function paginate<T>(rows: T[], query: URLSearchParams): Page<T> {
  const page = Number(query.get("page") ?? 1);
  const pageSize = Number(query.get("pageSize") ?? 10);
  if (!Number.isInteger(page) || page < 1 || !PAGE_SIZES.includes(pageSize))
    fail("INVALID_QUERY");
  return {
    items: rows.slice((page - 1) * pageSize, page * pageSize),
    pagination: {
      page,
      pageSize: pageSize as Pagination["pageSize"],
      totalItems: rows.length,
      totalPages: Math.ceil(rows.length / pageSize),
    },
  };
}

export function byCursor<T>(
  rows: T[],
  query: URLSearchParams,
  idOf: (row: T) => string,
) {
  const cursor = query.get("cursor");
  const limit = Number(query.get("limit") ?? 20);
  const start = cursor ? rows.findIndex((row) => idOf(row) === cursor) + 1 : 0;
  const items = rows.slice(start, start + limit);
  const hasMore = start + limit < rows.length;
  return {
    items,
    nextCursor: hasMore && items.length ? idOf(items[items.length - 1]) : null,
  };
}

/** Filtro repetido vale como "ou". Sem o filtro, tudo passa. */
export function oneOf(query: URLSearchParams, name: string, value: Value) {
  const accepted = query.getAll(name);
  return !accepted.length || accepted.includes(String(value));
}

type Cell = string | number | null;

/** Planilha que o Excel em português abre direto. */
export function toCsv(header: string[], rows: Cell[][]) {
  const cell = (value: Cell) => {
    if (value === null) return "";
    if (typeof value === "number") return String(value).replace(".", ",");
    // Evita que um texto vire fórmula ao abrir a planilha.
    const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
    return /[";\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
  };
  const lines = [header, ...rows].map((row) => row.map(cell).join(";"));
  return `﻿${lines.join("\r\n")}`;
}
