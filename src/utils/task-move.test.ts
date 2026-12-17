import { describe, expect, it } from "vitest";

import type { Status, StatusFunction, TaskAction } from "@/types/api";

import { moveFor } from "./task-move";

const status = (fn: StatusFunction, id: string = fn, fixed = true): Status => ({
  id,
  name: id,
  color: "gray",
  function: fn,
  fixed,
});
const task = (fn: StatusFunction, ...allowedActions: TaskAction[]) => ({
  status: status(fn),
  allowedActions,
});
const testing = status("in_progress", "em-teste", false);

describe("moveFor (TEL-39)", () => {
  it("o responsável inicia, e quem não pode iniciar não arrasta", () => {
    const target = status("in_progress");
    expect(moveFor(task("todo", "start"), target, false)).toBe("start");
    expect(moveFor(task("todo", "cancel"), target, true)).toBeNull();
  });

  it("soltar em Concluída finaliza", () => {
    const started = task("in_progress", "finish");
    expect(moveFor(started, status("done"), false)).toBe("finish");
    expect(moveFor(task("todo", "start"), status("done"), true)).toBeNull();
  });

  it("o admin aprova levando para A fazer", () => {
    expect(
      moveFor(task("pending_approval", "approve"), status("todo"), true),
    ).toBe("approve");
    expect(
      moveFor(task("pending_approval"), status("todo"), false),
    ).toBeNull();
  });

  it("troca entre status da mesma função", () => {
    const started = task("in_progress", "change_status");
    expect(moveFor(started, testing, false)).toBe("change_status");
    expect(moveFor(task("in_progress"), testing, false)).toBeNull();
  });

  it("só o admin devolve uma Iniciada para A fazer", () => {
    const started = task("in_progress", "change_status");
    expect(moveFor(started, status("todo"), true)).toBe("change_status");
    expect(moveFor(started, status("todo"), false)).toBeNull();
  });

  it("não inicia direto em um status criado nem move para o próprio", () => {
    expect(moveFor(task("todo", "start"), testing, false)).toBeNull();
    expect(
      moveFor(task("todo", "start", "change_status"), status("todo"), true),
    ).toBeNull();
  });
});
