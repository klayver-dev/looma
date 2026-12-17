import { z } from "zod";

import {
  pullRequestsSchema,
  rejectSchema,
  taskSchema,
  taskUpdateSchema,
} from "@/schemas/task-schema";
import type {
  HistoryEvent,
  StatusChangeInput,
  TaskAction,
  TransferInput,
} from "@/types/api";
import { toDay } from "@/utils/dates";
import { formatDuration } from "@/utils/duration";
import { inListOrder } from "@/utils/status-order";
import { normalize } from "@/utils/text";

import type { DbPerson, DbTask, ExampleDb } from "./example-db.mock";
import { inPeriod } from "./example-metrics.mock";
import {
  applyConditions,
  applySort,
  byCursor,
  oneOf,
  paginate,
  parse,
  toCsv,
  type Columns,
} from "./example-query.mock";
import {
  created,
  fail,
  failField,
  noContent,
  ok,
  route,
  type ExampleReply,
  type ExampleRequest,
  type ExampleRoute,
} from "./example-router.mock";
import {
  addHistory,
  adminIds,
  allowedActions,
  branchOf,
  canSeeProject,
  canSeeTask,
  canSeeTime,
  currentVersion,
  fixedStatus,
  functionOf,
  handOver,
  isAdmin,
  isPersonal,
  notify,
  personOf,
  personRef,
  projectOf,
  statusOf,
  stopTimer,
  toListItem,
  toTask,
  visibleTask,
} from "./example-rules.mock";

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

/** TEL-25: Bug alto, outras altas, outros Bugs, Média e Baixa. */
function urgency(task: DbTask) {
  if (task.priority === "high") return task.type === "bug" ? 0 : 1;
  if (task.type === "bug") return 2;
  return task.priority === "medium" ? 3 : 4;
}

export const byUrgency = (a: DbTask, b: DbTask) =>
  urgency(a) - urgency(b) || a.createdAt.localeCompare(b.createdAt);

function taskColumns(db: ExampleDb): Columns<DbTask> {
  return {
    number: { type: "number", value: (task) => task.number },
    name: { type: "text", value: (task) => task.name },
    status: {
      type: "option",
      value: (task) => task.statusId,
      order: (task) =>
        db.statuses.findIndex(({ id }) => id === task.statusId),
    },
    project: {
      type: "option",
      value: (task) => task.projectId,
      order: (task) => projectOf(db, task.projectId).name,
    },
    type: { type: "option", value: (task) => task.type },
    priority: {
      type: "option",
      value: (task) => task.priority,
      order: (task) => PRIORITY_ORDER[task.priority],
    },
    points: { type: "number", value: (task) => task.points },
    assignee: {
      type: "option",
      value: (task) => task.assigneeId,
      order: (task) => personOf(db, task.assigneeId).name,
    },
    createdAt: { type: "date", value: (task) => task.createdAt },
    completedAt: { type: "date", value: (task) => task.completedAt },
  };
}

const NO_STATUS_FILTER = { status: false };

function filterTasks(
  db: ExampleDb,
  me: DbPerson,
  query: URLSearchParams,
  { status } = { status: true },
) {
  const search = normalize(query.get("search") ?? "").replace(/^#/, "");
  const from = query.get("completedFrom");
  const to = query.get("completedTo");

  const rows = db.tasks.filter((task) => {
    const { clientId } = projectOf(db, task.projectId);
    return (
      canSeeTask(db, me, task) &&
      (String(task.number) === search ||
        normalize(`${task.layer ?? ""} ${task.name}`).includes(search)) &&
      oneOf(query, "assigneeId", task.assigneeId) &&
      oneOf(query, "clientId", clientId) &&
      oneOf(query, "projectId", task.projectId) &&
      oneOf(query, "type", task.type) &&
      oneOf(query, "version", task.version) &&
      oneOf(query, "priority", task.priority) &&
      oneOf(query, "layer", task.layer) &&
      ((!from && !to) || inPeriod(task.completedAt, from, to)) &&
      (!status ||
        (oneOf(query, "statusId", task.statusId) &&
          oneOf(query, "statusFunction", functionOf(db, task))))
    );
  });
  return applyConditions(rows, query, taskColumns(db));
}

/** TEL-25 vale dentro de cada status, e as concluídas vêm da mais nova. */
const standardOrder = (db: ExampleDb) => {
  const position = new Map(
    inListOrder(db.statuses, (status) => status).map(({ id }, index) => [
      id,
      index,
    ]),
  );
  return (a: DbTask, b: DbTask) =>
    (position.get(a.statusId) ?? 0) - (position.get(b.statusId) ?? 0) ||
    (b.completedAt ?? "").localeCompare(a.completedAt ?? "") ||
    byUrgency(a, b) ||
    a.number - b.number;
};

const sortTasks = (db: ExampleDb, rows: DbTask[], query: URLSearchParams) =>
  applySort(rows, query, taskColumns(db), standardOrder(db));

/** Rota de uma ação da tarefa: confere se a pessoa pode antes de fazer. */
function action(
  path: string,
  name: TaskAction,
  run: (request: ExampleRequest & { task: DbTask }) => ExampleReply | void,
  method: "POST" | "PUT" = "POST",
): ExampleRoute {
  return route(method, `/tasks/:number/${path}`, "member", (request) => {
    const { db, me, params } = request;
    const task = visibleTask(db, me, params.number);
    if (!allowedActions(db, me, task).includes(name)) refuse(request, task, name);
    return run({ ...request, task }) ?? ok(toTask(db, me, task));
  });
}

const ADMIN_ACTIONS: TaskAction[] = [
  "approve",
  "reject",
  "cancel",
  "reopen",
  "edit_time",
  "delete",
];

/** Diz se falta permissão ou se o status é que não deixa. */
function refuse(
  { db, me }: ExampleRequest,
  task: DbTask,
  name: TaskAction,
): never {
  const mine = task.assigneeId === me.id;
  if (name === "start" && !mine) fail("FORBIDDEN");
  if (name === "resubmit" && task.creatorId !== me.id) fail("FORBIDDEN");
  if (!isAdmin(me) && (ADMIN_ACTIONS.includes(name) || !mine)) fail("FORBIDDEN");
  if (name === "transfer" && isPersonal(db, task)) fail("PERSONAL_TASK");
  fail("INVALID_TRANSITION");
}

function moveTo(
  { db, me, now }: Pick<ExampleRequest, "db" | "me" | "now">,
  task: DbTask,
  statusId: string,
) {
  const from = statusOf(db, task.statusId);
  const to = statusOf(db, statusId);
  if (from.id === to.id) return;
  if (to.function !== "in_progress") stopTimer(task, now);
  task.statusId = to.id;
  // FLX-03 e FLX-04
  task.completedAt = to.function === "done" ? new Date(now).toISOString() : null;
  addHistory(task, me, now, "status_changed", {
    from: from.name,
    to: to.name,
  });
}

function openProject(db: ExampleDb, me: DbPerson, projectId: string) {
  const project = db.projects.find(({ id }) => id === projectId);
  if (!project || !canSeeProject(me, project))
    failField("projectId", "NOT_FOUND", "Escolha o projeto.");
  return project;
}

function checkVersion(
  project: ExampleDb["projects"][number],
  version: number | undefined,
) {
  const chosen = version ?? currentVersion(project);
  if (!project.versions.some(({ number }) => number === chosen))
    failField("version", "NOT_FOUND", "Escolha uma versão do projeto.");
  return chosen;
}

function checkLayer(db: ExampleDb, layer: string | null | undefined) {
  if (!layer) return null;
  if (!db.layers.includes(layer))
    failField("layer", "NOT_FOUND", "Escolha uma camada da lista.");
  return layer;
}

function createTask({ db, me, now, body }: ExampleRequest) {
  const input = parse(taskSchema, body);
  const project = openProject(db, me, input.projectId);
  if (project.archived) fail("ARCHIVED");

  const personal = project.ownerId !== null;
  if (!personal && !input.points)
    failField("points", "REQUIRED", "Escolha o SP.");
  const assigneeId = personal ? me.id : (input.assigneeId ?? me.id);
  if (!personOf(db, assigneeId).level) fail("INACTIVE_PERSON");

  const admin = isAdmin(me);
  const task: DbTask = {
    number: db.nextNumber++,
    name: input.name,
    layer: checkLayer(db, input.layer),
    type: input.type,
    priority: input.priority ?? "medium",
    points: personal ? null : (input.points ?? null),
    projectId: project.id,
    version: checkVersion(project, input.version),
    assigneeId,
    creatorId: me.id,
    // FLX-01
    statusId: fixedStatus(db, admin ? "todo" : "pending_approval").id,
    createdAt: new Date(now).toISOString(),
    completedAt: null,
    spentSeconds: 0,
    startedAt: null,
    description: input.description,
    rejectionReason: null,
    branchName: null,
    pullRequestUrls: [],
    previousTimes: [],
    history: [],
  };
  addHistory(task, me, now, "created");
  db.tasks.push(task);

  if (admin)
    notify(db, now, me, [assigneeId], {
      kind: "task_assigned",
      message: "Você recebeu uma tarefa nova.",
      taskNumber: task.number,
    });
  else
    notify(db, now, me, adminIds(db), {
      kind: "task_awaiting_approval",
      message: `${me.name} criou uma tarefa e espera sua aprovação.`,
      taskNumber: task.number,
    });
  return task;
}

function updateTask({ db, me, now, body }: ExampleRequest, task: DbTask) {
  const input = parse(taskUpdateSchema, body);
  if (input.points && input.points !== task.points) {
    if (!isAdmin(me)) fail("FORBIDDEN", "Só o admin muda o SP.");
    if (functionOf(db, task) === "done") fail("TASK_DONE");
    if (isPersonal(db, task)) fail("PERSONAL_TASK");
    addHistory(task, me, now, "points_changed", {
      from: task.points === null ? null : String(task.points),
      to: String(input.points),
    });
    task.points = input.points;
  }

  const project = openProject(db, me, input.projectId ?? task.projectId);
  if (project.id !== task.projectId) {
    if (project.archived) fail("ARCHIVED");
    // Pessoal e de cliente têm regras de SP e de responsável diferentes.
    if ((project.ownerId !== null) !== isPersonal(db, task))
      fail("PERSONAL_TASK");
  }
  const sameProject = project.id === task.projectId;
  const next = {
    name: input.name ?? task.name,
    layer:
      input.layer === undefined ? task.layer : checkLayer(db, input.layer),
    type: input.type ?? task.type,
    priority: input.priority ?? task.priority,
    description: input.description ?? task.description,
    projectId: project.id,
    version: checkVersion(
      project,
      input.version ?? (sameProject ? task.version : undefined),
    ),
  };
  const changed = Object.entries(next).some(
    ([key, value]) => task[key as keyof typeof next] !== value,
  );
  if (changed) addHistory(task, me, now, "edited");
  Object.assign(task, next);
}

const toHistory = (
  db: ExampleDb,
  { byId, ...event }: DbTask["history"][number],
): HistoryEvent => ({ ...event, by: personRef(db, byId) });

const TYPE_LABELS = {
  feature: "Feature",
  improvement: "Melhoria",
  bug: "Bug",
  adjustment: "Ajuste",
};
const PRIORITY_LABELS = { high: "Alta", medium: "Média", low: "Baixa" };

export const taskRoutes: ExampleRoute[] = [
  route("GET", "/tasks", "member", ({ db, me, query }) => {
    const rows = sortTasks(db, filterTasks(db, me, query), query);
    const page = paginate(rows, query);
    return ok({
      ...page,
      items: page.items.map((task) => toListItem(db, me, task)),
    });
  }),

  route("POST", "/tasks", "member", (request) =>
    created(toTask(request.db, request.me, createTask(request))),
  ),

  route("GET", "/tasks/counts", "member", ({ db, me, query }) => {
    const rows = filterTasks(db, me, query, NO_STATUS_FILTER);
    return ok(
      db.statuses.map((status) => ({
        status,
        count: rows.filter(({ statusId }) => statusId === status.id).length,
      })),
    );
  }),

  route("GET", "/tasks/next-number", "member", ({ db }) =>
    ok({ number: db.nextNumber }),
  ),

  route("GET", "/tasks/export", "admin", ({ db, me, query }) =>
    ok(
      toCsv(
        [
          "ID",
          "Tarefa",
          "Status",
          "Responsável",
          "Projeto",
          "Versão",
          "Tipo",
          "Prioridade",
          "SP",
          "Criada em",
          "Concluída em",
        ],
        sortTasks(db, filterTasks(db, me, query), query).map((task) => [
          task.number,
          task.layer ? `[${task.layer}] ${task.name}` : task.name,
          statusOf(db, task.statusId).name,
          personOf(db, task.assigneeId).name,
          projectOf(db, task.projectId).name,
          `v${task.version}`,
          TYPE_LABELS[task.type],
          PRIORITY_LABELS[task.priority],
          task.points,
          toDay(task.createdAt),
          task.completedAt && toDay(task.completedAt),
        ]),
      ),
    ),
  ),

  route("GET", "/tasks/:number", "member", ({ db, me, params }) =>
    ok(toTask(db, me, visibleTask(db, me, params.number))),
  ),

  route("PATCH", "/tasks/:number", "member", (request) => {
    const { db, me, params } = request;
    const task = visibleTask(db, me, params.number);
    if (!allowedActions(db, me, task).includes("edit")) fail("FORBIDDEN");
    updateTask(request, task);
    return ok(toTask(db, me, task));
  }),

  route("DELETE", "/tasks/:number", "admin", ({ db, me, params }) => {
    const task = visibleTask(db, me, params.number);
    if (functionOf(db, task) === "done") fail("TASK_DONE");
    db.tasks = db.tasks.filter((item) => item !== task);
    db.notifications = db.notifications.filter(
      ({ taskNumber }) => taskNumber !== task.number,
    );
    return noContent();
  }),

  action("approve", "approve", ({ db, me, now, task }) => {
    task.statusId = fixedStatus(db, "todo").id;
    task.rejectionReason = null;
    addHistory(task, me, now, "approved");
    notify(db, now, me, [task.creatorId], {
      kind: "task_approved",
      message: "Sua tarefa foi aprovada.",
      taskNumber: task.number,
    });
    if (task.assigneeId !== task.creatorId)
      notify(db, now, me, [task.assigneeId], {
        kind: "task_assigned",
        message: "Você recebeu uma tarefa nova.",
        taskNumber: task.number,
      });
  }),

  action("reject", "reject", ({ db, me, now, body, task }) => {
    const { reason } = parse(rejectSchema, body);
    task.statusId = fixedStatus(db, "rejected").id;
    task.rejectionReason = reason;
    addHistory(task, me, now, "rejected", { note: reason });
    notify(db, now, me, [task.creatorId], {
      kind: "task_rejected",
      message: "Sua tarefa foi recusada.",
      taskNumber: task.number,
    });
  }),

  action("resubmit", "resubmit", ({ db, me, now, task }) => {
    task.statusId = fixedStatus(db, "pending_approval").id;
    task.rejectionReason = null;
    addHistory(task, me, now, "resubmitted");
    notify(db, now, me, adminIds(db), {
      kind: "task_awaiting_approval",
      message: "Uma tarefa corrigida espera sua aprovação.",
      taskNumber: task.number,
    });
  }),

  action("start", "start", (request) => {
    const { db, now, task } = request;
    moveTo(request, task, fixedStatus(db, "in_progress").id);
    task.startedAt = new Date(now).toISOString();
  }),

  action("finish", "finish", (request) => {
    const { db, me, body, task } = request;
    const { pullRequestUrls } = parse(pullRequestsSchema, body);
    moveTo(request, task, fixedStatus(db, "done").id);
    task.pullRequestUrls = pullRequestUrls;
    return ok({
      task: toTask(db, me, task),
      timeSpentSeconds: canSeeTime(me, task)
        ? Math.round(task.spentSeconds)
        : null,
      pointsEarned: task.points,
    });
  }),

  action("reopen", "reopen", (request) =>
    moveTo(request, request.task, fixedStatus(request.db, "todo").id),
  ),

  action("cancel", "cancel", (request) =>
    moveTo(request, request.task, fixedStatus(request.db, "canceled").id),
  ),

  action(
    "status",
    "change_status",
    (request) => {
      const { db, me, task } = request;
      const { statusId } = request.body as StatusChangeInput;
      const from = functionOf(db, task);
      const to = statusOf(db, statusId).function;
      const goesBack = from === "in_progress" && to === "todo";
      if (from !== to && !(goesBack && isAdmin(me))) fail("INVALID_TRANSITION");
      moveTo(request, task, statusId);
    },
    "PUT",
  ),

  action("transfer", "transfer", ({ db, me, now, body, task }) => {
    const { assigneeId } = body as TransferInput;
    if (!personOf(db, assigneeId).level) fail("INACTIVE_PERSON");
    if (assigneeId === task.assigneeId) return;
    handOver(db, me, task, assigneeId, now);
    notify(db, now, me, [assigneeId], {
      kind: "task_assigned",
      message: "Você recebeu uma tarefa nova.",
      taskNumber: task.number,
    });
  }),

  action("branch", "copy_branch", ({ db, task }) => {
    task.branchName = branchOf(db, task);
  }),

  action(
    "pull-requests",
    "edit_pull_requests",
    ({ me, now, body, task }) => {
      const { pullRequestUrls } = parse(pullRequestsSchema, body);
      addHistory(task, me, now, "pull_requests_changed", {
        from: task.pullRequestUrls.join(", ") || null,
        to: pullRequestUrls.join(", ") || null,
      });
      task.pullRequestUrls = pullRequestUrls;
    },
    "PUT",
  ),

  action(
    "time",
    "edit_time",
    ({ me, now, body, task }) => {
      const { seconds } = parse(
        z.object({ seconds: z.number().int().min(0) }),
        body,
      );
      addHistory(task, me, now, "time_changed", {
        from: formatDuration(task.spentSeconds),
        to: formatDuration(seconds),
      });
      task.spentSeconds = seconds;
    },
    "PUT",
  ),

  route("GET", "/tasks/:number/history", "member", (request) => {
    const { db, me, params, query } = request;
    const task = visibleTask(db, me, params.number);
    const events = task.history.filter(
      ({ kind }) => kind !== "time_changed" || canSeeTime(me, task),
    );
    const page = byCursor(events, query, ({ id }) => id);
    return ok({
      ...page,
      items: page.items.map((event) => toHistory(db, event)),
    });
  }),
];
