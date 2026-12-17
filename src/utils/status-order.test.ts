import { describe, expect, it } from "vitest";

import type { StatusFunction } from "@/types/api";

import { inListOrder } from "./status-order";

describe("inListOrder", () => {
  it("põe o que está em andamento antes e mantém juntos os de mesma função", () => {
    const statuses: { name: string; function: StatusFunction }[] = [
      { name: "Aguardando aprovação", function: "pending_approval" },
      { name: "A fazer", function: "todo" },
      { name: "Em teste", function: "in_progress" },
      { name: "Iniciada", function: "in_progress" },
      { name: "Concluída", function: "done" },
    ];
    expect(
      inListOrder(statuses, (status) => status).map(({ name }) => name),
    ).toEqual([
      "Em teste",
      "Iniciada",
      "A fazer",
      "Aguardando aprovação",
      "Concluída",
    ]);
  });
});
