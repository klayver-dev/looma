import { describe, expect, it } from "vitest";

import type { StatusCount, StatusFunction } from "@/types/api";

import { deliveryTotals } from "./delivery";

const count = (fn: StatusFunction, amount: number): StatusCount => ({
  count: amount,
  status: {
    id: fn,
    name: fn,
    function: fn,
    color: "gray",
    visible: true,
    fixed: true,
  } as StatusCount["status"],
});

describe("entrega (PRJ-18)", () => {
  it("ignora recusadas, canceladas e as que esperam aprovação", () => {
    expect(
      deliveryTotals([
        count("pending_approval", 5),
        count("rejected", 4),
        count("canceled", 3),
        count("todo", 1),
        count("in_progress", 1),
        count("done", 1),
      ]),
    ).toEqual({ delivered: 1, pending: 2, total: 3, percent: 33 });
  });

  it("soma os status que têm a mesma função", () => {
    expect(
      deliveryTotals([count("in_progress", 1), count("in_progress", 2), count("done", 3)]),
    ).toMatchObject({ pending: 3, percent: 50 });
  });

  it("fica em zero sem tarefas", () => {
    expect(deliveryTotals([]).percent).toBe(0);
  });
});
