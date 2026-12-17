import { z } from "zod";

import {
  dayOffSchema,
  statusSchema,
  streakSchema,
} from "@/schemas/settings-schema";
import type { DayOff } from "@/types/api";
import { normalize } from "@/utils/text";

import { newId, type DbDayOff, type ExampleDb } from "./example-db.mock";
import { parse } from "./example-query.mock";
import {
  created,
  fail,
  noContent,
  ok,
  route,
  type ExampleRoute,
} from "./example-router.mock";
import { fixedStatus, personRef, statusOf } from "./example-rules.mock";

const layerSchema = z.object({
  code: z.string().regex(/^[A-Z0-9]{2,6}$/, "Use de 2 a 6 letras ou números."),
});

const toDayOff = (
  db: ExampleDb,
  { personId, ...item }: DbDayOff,
): DayOff => ({ ...item, person: personId ? personRef(db, personId) : null });

/** FLX-19 */
function refuseSameName(db: ExampleDb, name: string, ignoredId?: string) {
  const repeated = db.statuses.some(
    (status) =>
      status.id !== ignoredId && normalize(status.name) === normalize(name),
  );
  if (repeated) fail("NAME_IN_USE", "Já existe um status com esse nome.");
}

export const settingsRoutes: ExampleRoute[] = [
  route("GET", "/statuses", "member", ({ db }) => ok(db.statuses)),

  route("POST", "/statuses", "admin", ({ db, body }) => {
    const input = parse(statusSchema, body);
    refuseSameName(db, input.name);
    const status = { id: newId(), ...input, fixed: false };
    // O novo fica logo depois dos que contam como o mesmo.
    const last = db.statuses.findLastIndex(
      (item) => item.function === input.function,
    );
    db.statuses.splice(last + 1, 0, status);
    return created(status);
  }),

  route("PATCH", "/statuses/:id", "admin", ({ db, params, body }) => {
    const status = statusOf(db, params.id);
    const input = parse(
      statusSchema.pick({ name: true, color: true }).partial(),
      body,
    );
    if (input.name) refuseSameName(db, input.name, status.id);
    return ok(Object.assign(status, input));
  }),

  route("DELETE", "/statuses/:id", "admin", ({ db, params }) => {
    const status = statusOf(db, params.id);
    if (status.fixed) fail("FIXED_STATUS");
    // FLX-18
    const standard = fixedStatus(db, status.function).id;
    for (const task of db.tasks)
      if (task.statusId === status.id) task.statusId = standard;
    db.statuses = db.statuses.filter((item) => item !== status);
    return noContent();
  }),

  route("GET", "/layers", "member", ({ db }) =>
    ok(db.layers.map((code) => ({ code }))),
  ),

  route("POST", "/layers", "admin", ({ db, body }) => {
    const { code } = parse(layerSchema, body);
    if (db.layers.includes(code))
      fail("NAME_IN_USE", "Essa camada já existe.");
    db.layers.push(code);
    return created({ code });
  }),

  route("GET", "/settings/streak", "admin", ({ db }) => ok(db.streak)),

  route("PUT", "/settings/streak", "admin", ({ db, body }) => {
    db.streak = parse(streakSchema, body);
    return ok(db.streak);
  }),

  route("GET", "/settings/days-off", "admin", ({ db, query }) => {
    const year = query.get("year");
    return ok(
      db.daysOff
        .filter(
          ({ from, to }) =>
            !year || (from.slice(0, 4) <= year && to.slice(0, 4) >= year),
        )
        .sort((a, b) => a.from.localeCompare(b.from))
        .map((item) => toDayOff(db, item)),
    );
  }),

  route("POST", "/settings/days-off", "admin", ({ db, body }) => {
    const item = { id: newId(), ...parse(dayOffSchema, body) };
    db.daysOff.push(item);
    return created(toDayOff(db, item));
  }),

  route("DELETE", "/settings/days-off/:id", "admin", ({ db, params }) => {
    if (!db.daysOff.some(({ id }) => id === params.id)) fail("NOT_FOUND");
    db.daysOff = db.daysOff.filter(({ id }) => id !== params.id);
    return noContent();
  }),
];
