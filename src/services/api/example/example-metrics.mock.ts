import type { StreakDay } from "@/types/api";
import {
  addDays,
  startOfMonth,
  startOfWeek,
  toDay,
  weekday,
  type Day,
} from "@/utils/dates";

import type { DbPerson, DbTask, ExampleDb } from "./example-db.mock";
import { functionOf, isOpen, isPersonal } from "./example-rules.mock";

export type DoneTask = DbTask & { completedAt: string };

/** Só tarefa de cliente conta nas análises e nos pontos (RNK-04, TEL-54 e TEL-82). */
export const clientTasks = (db: ExampleDb) =>
  db.tasks.filter((task) => !isPersonal(db, task));

export const isDone = (db: ExampleDb, task: DbTask): task is DoneTask =>
  functionOf(db, task) === "done" && task.completedAt !== null;

export const doneTasks = (db: ExampleDb) =>
  clientTasks(db).filter((task): task is DoneTask => isDone(db, task));

export const pendingTasks = (db: ExampleDb) =>
  clientTasks(db).filter((task) => isOpen(db, task));

export function inPeriod(iso: string | null, from: Day | null, to: Day | null) {
  if (!iso) return false;
  const day = toDay(iso);
  return (!from || day >= from) && (!to || day <= to);
}

export const sumPoints = (tasks: { points: number | null }[]) =>
  tasks.reduce((total, { points }) => total + (points ?? 0), 0);

const sumSeconds = (tasks: DbTask[]) =>
  tasks.reduce((total, { spentSeconds }) => total + spentSeconds, 0);

export const averageSeconds = (tasks: DbTask[]) =>
  tasks.length ? Math.round(sumSeconds(tasks) / tasks.length) : null;

export function secondsPerPoint(tasks: DbTask[]) {
  const points = sumPoints(tasks);
  return points ? Math.round(sumSeconds(tasks) / points) : null;
}

export const percent = (part: number, total: number) =>
  total ? Math.floor((part / total) * 100) : 0;

export const ofPerson = <T extends { assigneeId: string }>(
  tasks: T[],
  personId: string,
) => tasks.filter(({ assigneeId }) => assigneeId === personId);

/** TEL-49 */
export function monthProgress(db: ExampleDb, personId: string, today: Day) {
  const month = startOfMonth(today);
  const delivered = ofPerson(doneTasks(db), personId).filter((task) =>
    inPeriod(task.completedAt, month, today),
  ).length;
  const pending = ofPerson(pendingTasks(db), personId).length;
  return percent(delivered, delivered + pending);
}

/** PRJ-18 */
export function delivery(db: ExampleDb, tasks: DbTask[]) {
  const delivered = tasks.filter((task) => isDone(db, task)).length;
  const pending = tasks.filter((task) => isOpen(db, task)).length;
  return {
    totalTasks: delivered + pending,
    deliveredTasks: delivered,
    pendingTasks: pending,
    deliveredPercent: percent(delivered, delivered + pending),
  };
}

const DAY_CODES = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;

/** Dia escolhido pelo admin e que não é folga (RNK-12 e RNK-15). */
function dayCounts(db: ExampleDb, personId: string, day: Day) {
  const off = db.daysOff.some(
    (item) =>
      (item.personId === null || item.personId === personId) &&
      day >= item.from &&
      day <= item.to,
  );
  return !off && db.streak.countingDays.includes(DAY_CODES[weekday(day)]);
}

function deliveriesByDay(db: ExampleDb, personId: string) {
  const count = new Map<Day, number>();
  for (const task of ofPerson(doneTasks(db), personId)) {
    const day = toDay(task.completedAt);
    count.set(day, (count.get(day) ?? 0) + 1);
  }
  return count;
}

const weekDays = (monday: Day) =>
  Array.from({ length: 7 }, (_, index) => addDays(monday, index));

/** RNK-07, RNK-11, RNK-12, RNK-15 e RNK-16. */
export function streakOf(db: ExampleDb, personId: string, today: Day) {
  const byDay = deliveriesByDay(db, personId);
  const first = [...byDay.keys()].sort()[0];
  if (!first) return 0;

  const { tasks: goal, period } = db.streak;
  let streak = 0;

  if (period === "day") {
    for (let day = today; day >= first; day = addDays(day, -1)) {
      if (!dayCounts(db, personId, day)) continue;
      if ((byDay.get(day) ?? 0) >= goal) streak += 1;
      else if (day !== today) break;
    }
    return streak;
  }

  const thisWeek = startOfWeek(today);
  for (
    let week = thisWeek;
    addDays(week, 6) >= first;
    week = addDays(week, -7)
  ) {
    const days = weekDays(week);
    const total = days.reduce((sum, day) => sum + (byDay.get(day) ?? 0), 0);
    if (!days.some((day) => dayCounts(db, personId, day))) continue;
    if (total >= goal) streak += 1;
    else if (week !== thisWeek) break;
  }
  return streak;
}

/** Os sete dias da semana atual, de segunda a domingo (TEL-72). */
export function streakWeek(
  db: ExampleDb,
  personId: string,
  today: Day,
): StreakDay[] {
  const byDay = deliveriesByDay(db, personId);
  // Na meta por semana, o dia com qualquer entrega já ajuda.
  const goal = db.streak.period === "day" ? db.streak.tasks : 1;
  return weekDays(startOfWeek(today)).map((day) => {
    const deliveries = byDay.get(day) ?? 0;
    return {
      day,
      deliveries,
      counts: dayCounts(db, personId, day),
      goalMet: deliveries >= goal,
    };
  });
}

export function streakGoalMet(db: ExampleDb, personId: string, today: Day) {
  const byDay = deliveriesByDay(db, personId);
  const days =
    db.streak.period === "day" ? [today] : weekDays(startOfWeek(today));
  return (
    days.reduce((sum, day) => sum + (byDay.get(day) ?? 0), 0) >= db.streak.tasks
  );
}

export type DbMember = DbPerson & { level: "admin" | "dev" };

export const members = (db: ExampleDb) =>
  db.people
    .filter((person): person is DbMember => person.level !== null)
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR", { numeric: true }));

/** RNK-01, RNK-03 e RNK-09. */
export function rankingOf(db: ExampleDb, from: Day | null, to: Day) {
  const done = doneTasks(db).filter((task) =>
    inPeriod(task.completedAt, from, to),
  );
  const rows = members(db)
    .map((person) => {
      const tasks = ofPerson(done, person.id);
      const finished = tasks.map(({ completedAt }) => completedAt).sort();
      return {
        person,
        points: sumPoints(tasks),
        completedTasks: tasks.length,
        reachedAt: finished.at(-1) ?? "",
      };
    })
    .sort(
      (a, b) =>
        b.points - a.points || a.reachedAt.localeCompare(b.reachedAt),
    );
  return rows.map((row) => ({
    ...row,
    position: rows.filter(({ points }) => points > row.points).length + 1,
  }));
}

/** Média de tempo de cada SP, para comparar (TEL-60). */
export function averageByPoints(tasks: DbTask[]) {
  const groups = new Map<number | null, DbTask[]>();
  for (const task of tasks)
    groups.set(task.points, [...(groups.get(task.points) ?? []), task]);
  return new Map(
    [...groups].map(([points, group]) => [
      points,
      { average: averageSeconds(group) ?? 0, count: group.length },
    ]),
  );
}

export function elapsed(task: DbTask, now: number) {
  const running = task.startedAt ? now - Date.parse(task.startedAt) : 0;
  return Math.round(task.spentSeconds + Math.max(0, running) / 1000);
}
