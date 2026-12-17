import { TASK_TYPES } from "@/schemas/task-schema";
import type {
  AdminDashboard,
  AttentionItem,
  DashboardCommon,
  Delivery,
  DevDashboard,
  Ranking,
  RunningTask,
  TimeRow,
  TimeSummary,
} from "@/types/api";
import {
  addDays,
  addMonths,
  startOfMonth,
  startOfWeek,
  toDay,
  type Day,
} from "@/utils/dates";
import { normalize } from "@/utils/text";

import type { DbPerson, DbTask, ExampleDb } from "./example-db.mock";
import {
  averageByPoints,
  averageSeconds,
  clientTasks,
  delivery,
  doneTasks,
  elapsed,
  inPeriod,
  isDone,
  members,
  ofPerson,
  pendingTasks,
  rankingOf,
  secondsPerPoint,
  streakGoalMet,
  streakOf,
  streakWeek,
  sumPoints,
  type DoneTask,
} from "./example-metrics.mock";
import {
  applyConditions,
  applySort,
  byCursor,
  oneOf,
  paginate,
  toCsv,
  type Columns,
} from "./example-query.mock";
import {
  fail,
  ok,
  route,
  type ExampleRequest,
  type ExampleRoute,
} from "./example-router.mock";
import {
  canSeeTask,
  currentVersion,
  functionOf,
  isAdmin,
  personOf,
  personRef,
  projectOf,
  toListItem,
  toPersonRef,
  toProjectRef,
  toTaskRef,
} from "./example-rules.mock";
import { byUrgency } from "./example-task-routes.mock";

const TYPE_LABELS = {
  feature: "Feature",
  improvement: "Melhoria",
  bug: "Bug",
  adjustment: "Ajuste",
};

// ---------- Dashboard ----------

function dashboardCommon(
  db: ExampleDb,
  tasks: DbTask[],
  now: number,
  forDev: boolean,
): DashboardCommon {
  const today = toDay(now);
  const month = startOfMonth(today);
  const lastMonth = addMonths(month, -1);
  // Até o mesmo dia do mês passado, sem passar do fim dele.
  const sameDay = [
    `${lastMonth.slice(0, 8)}${today.slice(8)}`,
    addDays(month, -1),
  ].sort()[0];

  const done = tasks.filter((task): task is DoneTask => isDone(db, task));
  const current = done.filter((task) =>
    inPeriod(task.completedAt, month, today),
  );
  const previous = done.filter((task) =>
    inPeriod(task.completedAt, lastMonth, sameDay),
  );
  const withFunction = (fn: string) =>
    tasks.filter((task) => functionOf(db, task) === fn);

  const averages = averageByPoints(done);
  const overAverage = withFunction("in_progress").filter((task) => {
    const base = averages.get(task.points);
    return base && elapsed(task, now) > base.average;
  });
  const highBugs = withFunction("todo").filter(
    ({ type, priority }) => type === "bug" && priority === "high",
  );
  const attention = (reason: AttentionItem["reason"], items: DbTask[]) =>
    items.map((task) => ({
      reason,
      task: toTaskRef(task),
      assignee: personRef(db, task.assigneeId),
    }));

  const thisWeek = startOfWeek(today);
  return {
    deliveries: { current: current.length, previous: previous.length },
    points: { current: sumPoints(current), previous: sumPoints(previous) },
    inProgress: withFunction("in_progress").length,
    todo: withFunction("todo").length,
    attention: [
      ...(forDev
        ? attention("rejected", withFunction("rejected"))
        : attention("awaiting_approval", withFunction("pending_approval"))),
      ...attention("high_priority_bug", highBugs),
      ...attention("over_average_time", overAverage),
    ],
    deliveriesByWeek: Array.from({ length: 8 }, (_, index) => {
      const weekStart = addDays(thisWeek, (index - 7) * 7);
      return {
        weekStart,
        count: done.filter((task) =>
          inPeriod(task.completedAt, weekStart, addDays(weekStart, 6)),
        ).length,
      };
    }),
  };
}

function adminDashboard(
  db: ExampleDb,
  me: DbPerson,
  now: number,
): AdminDashboard {
  const today = toDay(now);
  const tasks = clientTasks(db);
  const monthDone = doneTasks(db).filter((task) =>
    inPeriod(task.completedAt, startOfMonth(today), today),
  );
  const pending = pendingTasks(db);
  return {
    scope: "team",
    ...dashboardCommon(db, tasks, now, false),
    awaitingApproval: tasks.filter(
      (task) => functionOf(db, task) === "pending_approval",
    ).length,
    teamNow: members(db).map((person) => {
      const own = ofPerson(pending, person.id);
      return {
        person: toPersonRef(person),
        currentTasks: own
          .filter((task) => functionOf(db, task) === "in_progress")
          .map(toTaskRef),
        todo: own.filter((task) => functionOf(db, task) === "todo").length,
        monthPoints: sumPoints(ofPerson(monthDone, person.id)),
      };
    }),
    projects: db.projects
      .filter(({ ownerId, archived }) => !ownerId && !archived)
      .map((project) => {
        const version = currentVersion(project);
        const { deliveredPercent, pendingTasks: count } = delivery(
          db,
          tasks.filter(
            (task) =>
              task.projectId === project.id && task.version === version,
          ),
        );
        return {
          project: toProjectRef(project),
          deliveredPercent,
          pendingTasks: count,
        };
      }),
  };
}

function devDashboard(db: ExampleDb, me: DbPerson, now: number): DevDashboard {
  const today = toDay(now);
  // A recusada de quem criou também é da pessoa, mesmo com outro responsável.
  const own = clientTasks(db).filter(
    (task) =>
      task.assigneeId === me.id ||
      (task.creatorId === me.id && functionOf(db, task) === "rejected"),
  );
  const ranking = rankingOf(db, startOfMonth(today), today);
  const mine = ranking.find(({ person }) => person.id === me.id);
  return {
    scope: "own",
    ...dashboardCommon(
      db,
      own.filter((task) => canSeeTask(db, me, task)),
      now,
      true,
    ),
    rankingPosition: mine?.points ? mine.position : null,
    rankingSize: ranking.length,
    // As iniciadas vêm primeiro, como no Figma.
    nextTasks: ["in_progress", "todo"]
      .flatMap((fn) =>
        own.filter((task) => functionOf(db, task) === fn).sort(byUrgency),
      )
      .slice(0, 5)
      .map((task) => toListItem(db, me, task)),
    streak: streakOf(db, me.id, today),
    streakGoal: streakGoal(db),
    streakGoalMetNow: streakGoalMet(db, me.id, today),
  };
}

const streakGoal = ({ streak }: ExampleDb) => ({
  tasks: streak.tasks,
  period: streak.period,
});

// ---------- Mural de PRs ----------

const toDelivery = (db: ExampleDb, task: DoneTask): Delivery => ({
  task: toTaskRef(task),
  project: toProjectRef(projectOf(db, task.projectId)),
  type: task.type,
  points: task.points,
  finishedBy: personRef(db, task.assigneeId),
  finishedAt: task.completedAt,
  pullRequestUrls: task.pullRequestUrls,
});

const visibleDeliveries = (db: ExampleDb, me: DbPerson) =>
  db.tasks
    .filter(
      (task): task is DoneTask =>
        isDone(db, task) && canSeeTask(db, me, task),
    )
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt));

// ---------- Tempo ----------

interface TimeFilter {
  from: Day | null;
  to: Day;
  /** Tarefas que a pessoa pode comparar: todas para o admin, as próprias para o dev. */
  base: DoneTask[];
  tasks: DoneTask[];
  matches: (task: DbTask) => boolean;
}

function timeFilter({ db, me, query, now }: ExampleRequest): TimeFilter {
  const people = query.getAll("assigneeId");
  if (!isAdmin(me) && people.some((id) => id !== me.id)) fail("FORBIDDEN");
  const from = query.get("from");
  const to = query.get("to") ?? toDay(now);
  const base = isAdmin(me) ? doneTasks(db) : ofPerson(doneTasks(db), me.id);
  const matches = (task: DbTask) =>
    (isAdmin(me) || task.assigneeId === me.id) &&
    oneOf(query, "assigneeId", task.assigneeId) &&
    oneOf(query, "projectId", task.projectId);
  return {
    from,
    to,
    base,
    matches,
    tasks: base.filter(
      (task) => matches(task) && inPeriod(task.completedAt, from, to),
    ),
  };
}

function groupAverage<K extends string | number>(
  tasks: DoneTask[],
  keys: readonly K[],
  keyOf: (task: DoneTask) => K | null,
  labelOf: (key: K) => string,
) {
  return keys.flatMap((key) => {
    const group = tasks.filter((task) => keyOf(task) === key);
    const average = averageSeconds(group);
    return average === null
      ? []
      : [
          {
            id: String(key),
            label: labelOf(key),
            completedTasks: group.length,
            averageSeconds: average,
          },
        ];
  });
}

function timeSummary(request: ExampleRequest): TimeSummary {
  const { db, me, now } = request;
  const { from, to, base, tasks, matches } = timeFilter(request);
  const today = toDay(now);
  const month = startOfMonth(today);
  const everyTime = base.filter(matches);
  const since = (day: Day) =>
    averageSeconds(
      everyTime.filter((task) => inPeriod(task.completedAt, day, today)),
    );
  const averages = averageByPoints(base);
  const bySpeed = [...tasks].sort((a, b) => a.spentSeconds - b.spentSeconds);
  const toTime = (task: DoneTask) => ({
    task: toTaskRef(task),
    seconds: Math.round(task.spentSeconds),
  });
  const team = members(db);

  return {
    period: { from, to },
    completedTasks: tasks.length,
    averageSeconds: averageSeconds(tasks),
    secondsPerPoint: secondsPerPoint(tasks),
    weekAverageSeconds: since(startOfWeek(today)),
    monthAverageSeconds: since(month),
    byPerson: isAdmin(me)
      ? groupAverage(
          tasks,
          team.map(({ id }) => id),
          (task) => task.assigneeId,
          (id) => personOf(db, id).name,
        )
      : null,
    byPoints: groupAverage(
      tasks,
      [1, 2, 3, 5, 8, 13],
      (task) => task.points,
      (points) => `${points} SP`,
    ),
    byType: groupAverage(
      tasks,
      TASK_TYPES,
      (task) => task.type,
      (type) => TYPE_LABELS[type],
    ),
    byProject: groupAverage(
      tasks,
      db.projects.map(({ id }) => id),
      (task) => task.projectId,
      (id) => projectOf(db, id).name,
    ),
    secondsPerPointByMonth: Array.from({ length: 6 }, (_, index) => {
      const start = addMonths(month, index - 5).slice(0, 7);
      return {
        month: start,
        seconds: secondsPerPoint(
          everyTime.filter((task) =>
            toDay(task.completedAt).startsWith(start),
          ),
        ),
      };
    }),
    slowest: [...bySpeed].reverse().slice(0, 5).map(toTime),
    fastest: bySpeed.slice(0, 5).map(toTime),
    running: clientTasks(db)
      .filter((task) => task.startedAt && matches(task))
      .map((task): RunningTask => {
        const seconds = elapsed(task, now);
        const average = averages.get(task.points)?.average;
        return {
          task: toTaskRef(task),
          assignee: personRef(db, task.assigneeId),
          points: task.points,
          startedAt: task.startedAt ?? "",
          seconds,
          overAverage: average !== undefined && seconds > average,
        };
      })
      .sort((a, b) => b.seconds - a.seconds),
  };
}

const TIME_COLUMNS: Columns<TimeRow> = {
  name: { type: "text", value: (row) => row.task.name },
  assignee: {
    type: "option",
    value: (row) => row.assignee.id,
    order: (row) => row.assignee.name,
  },
  project: {
    type: "option",
    value: (row) => row.project.id,
    order: (row) => row.project.name,
  },
  type: { type: "option", value: (row) => row.type },
  points: { type: "number", value: (row) => row.points },
  completedAt: { type: "date", value: (row) => row.completedAt },
  seconds: { type: "number", value: (row) => row.seconds },
  secondsPerPoint: { type: "number", value: (row) => row.secondsPerPoint },
  versusAveragePercent: {
    type: "number",
    value: (row) => row.versusAveragePercent,
  },
};

function timeRows(request: ExampleRequest): TimeRow[] {
  const { db, query } = request;
  const { base, tasks } = timeFilter(request);
  const averages = averageByPoints(base);
  const search = normalize(query.get("search") ?? "");
  const rows = tasks
    .filter(({ name }) => normalize(name).includes(search))
    .flatMap((task): TimeRow[] => {
      if (task.points === null) return [];
      const same = averages.get(task.points);
      const comparable = same && same.count > 1 && same.average > 0;
      return [
        {
          task: toTaskRef(task),
          assignee: personRef(db, task.assigneeId),
          project: toProjectRef(projectOf(db, task.projectId)),
          type: task.type,
          points: task.points,
          completedAt: task.completedAt,
          seconds: Math.round(task.spentSeconds),
          secondsPerPoint: Math.round(task.spentSeconds / task.points),
          versusAveragePercent: comparable
            ? Math.round((task.spentSeconds / same.average - 1) * 100)
            : null,
        },
      ];
    });
  return applySort(
    applyConditions(rows, query, TIME_COLUMNS),
    query,
    TIME_COLUMNS,
    (a, b) => b.completedAt.localeCompare(a.completedAt),
  );
}

const hours = (seconds: number) => Math.round(seconds / 360) / 10;

// ---------- Ranking ----------

function ranking({ db, me, query, now }: ExampleRequest): Ranking {
  const today = toDay(now);
  const from = query.get("from");
  const to = query.get("to") ?? today;
  const rows = rankingOf(db, from, to);
  const mine = rows.find(({ person }) => person.id === me.id);
  return {
    period: { from, to },
    entries: rows.map(({ person, position, points, completedTasks }) => ({
      position,
      person: toPersonRef(person),
      points,
      completedTasks,
      streak: streakOf(db, person.id, today),
    })),
    me: {
      streakGoal: streakGoal(db),
      pointsToFirst: (rows[0]?.points ?? 0) - (mine?.points ?? 0),
      week: streakWeek(db, me.id, today),
    },
  };
}

export const reportRoutes: ExampleRoute[] = [
  route("GET", "/dashboard", "member", ({ db, me, now }) =>
    ok(isAdmin(me) ? adminDashboard(db, me, now) : devDashboard(db, me, now)),
  ),

  route("GET", "/deliveries", "member", ({ db, me, query }) => {
    const day = query.get("day");
    const rows = visibleDeliveries(db, me).filter(
      (task) => !day || toDay(task.completedAt) <= day,
    );
    const page = byCursor(rows, query, ({ number }) => String(number));
    return ok({
      ...page,
      items: page.items.map((task) => toDelivery(db, task)),
    });
  }),

  route("GET", "/deliveries/days", "member", ({ db, me, query, now }) => {
    const month = query.get("month") ?? toDay(now).slice(0, 7);
    const days = visibleDeliveries(db, me)
      .map((task) => toDay(task.completedAt))
      .filter((day) => day.startsWith(month));
    return ok(
      [...new Set(days)].map((day) => ({
        day,
        count: days.filter((item) => item === day).length,
      })),
    );
  }),

  route("GET", "/ranking", "member", (request) => ok(ranking(request))),

  route("GET", "/points/summary", "member", ({ db, query, now }) => {
    const today = toDay(now);
    const from = query.get("from");
    const to = query.get("to") ?? today;
    const matches = (task: DbTask) =>
      oneOf(query, "assigneeId", task.assigneeId) &&
      oneOf(query, "projectId", task.projectId) &&
      oneOf(query, "type", task.type) &&
      oneOf(query, "clientId", projectOf(db, task.projectId).clientId);
    const done = doneTasks(db).filter(matches);
    const inRange = done.filter((task) =>
      inPeriod(task.completedAt, from, to),
    );
    const thisWeek = startOfWeek(today);
    const lastFourWeeks = done.filter((task) =>
      inPeriod(task.completedAt, addDays(thisWeek, -28), addDays(thisWeek, -1)),
    );
    return ok({
      period: { from, to },
      delivered: sumPoints(inRange),
      pending: sumPoints(pendingTasks(db).filter(matches)),
      velocity: sumPoints(lastFourWeeks) / 4,
      deliveredByType: TASK_TYPES.map((type) => ({
        type,
        points: sumPoints(inRange.filter((task) => task.type === type)),
      })),
    });
  }),

  route("GET", "/time/summary", "member", (request) =>
    ok(timeSummary(request)),
  ),

  route("GET", "/time/tasks", "member", (request) =>
    ok(paginate(timeRows(request), request.query)),
  ),

  route("GET", "/time/tasks/export", "member", (request) =>
    ok(
      toCsv(
        [
          "ID",
          "Tarefa",
          "Pessoa",
          "Projeto",
          "Tipo",
          "SP",
          "Concluída em",
          "Tempo (h)",
          "Tempo por ponto (h)",
          "Diferença da média (%)",
        ],
        timeRows(request).map((row) => [
          row.task.number,
          row.task.layer
            ? `[${row.task.layer}] ${row.task.name}`
            : row.task.name,
          row.assignee.name,
          row.project.name,
          TYPE_LABELS[row.type],
          row.points,
          toDay(row.completedAt),
          hours(row.seconds),
          hours(row.secondsPerPoint),
          row.versusAveragePercent,
        ]),
      ),
    ),
  ),
];
