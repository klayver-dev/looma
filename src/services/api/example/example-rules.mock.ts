import type {
  Client,
  PersonRef,
  Project,
  ProjectRef,
  Status,
  StatusFunction,
  Task,
  TaskAction,
  TaskListItem,
  TaskRef,
} from "@/types/api";
import { branchCommand, branchName } from "@/utils/branch";

import type {
  DbHistoryEvent,
  DbPerson,
  DbProject,
  DbTask,
  ExampleDb,
} from "./example-db.mock";
import { newId } from "./example-db.mock";
import { fail } from "./example-router.mock";

export const isAdmin = (person: DbPerson) => person.level === "admin";

function find<T>(list: T[], match: (item: T) => boolean): T {
  return list.find(match) ?? fail("NOT_FOUND");
}

export const personOf = (db: ExampleDb, id: string) =>
  find(db.people, (person) => person.id === id);
export const projectOf = (db: ExampleDb, id: string) =>
  find(db.projects, (project) => project.id === id);
export const statusOf = (db: ExampleDb, id: string): Status =>
  find(db.statuses, (status) => status.id === id);
export const functionOf = (db: ExampleDb, task: DbTask) =>
  statusOf(db, task.statusId).function;
export const fixedStatus = (db: ExampleDb, fn: StatusFunction) =>
  find(db.statuses, (status) => status.fixed && status.function === fn);

export const isPersonal = (db: ExampleDb, task: DbTask) =>
  projectOf(db, task.projectId).ownerId !== null;

const UNAPPROVED: StatusFunction[] = ["pending_approval", "rejected"];
const OPEN: StatusFunction[] = ["todo", "in_progress"];

export const isOpen = (db: ExampleDb, task: DbTask) =>
  OPEN.includes(functionOf(db, task));
export const isUnapproved = (db: ExampleDb, task: DbTask) =>
  UNAPPROVED.includes(functionOf(db, task));

/** PES-12: projeto pessoal só existe para o dono. */
export const canSeeProject = (me: DbPerson, project: DbProject) =>
  project.ownerId === null || project.ownerId === me.id;

/** PES-12 e APR-08. */
export function canSeeTask(db: ExampleDb, me: DbPerson, task: DbTask) {
  if (!canSeeProject(me, projectOf(db, task.projectId))) return false;
  return !isUnapproved(db, task) || isAdmin(me) || task.creatorId === me.id;
}

export function visibleTask(db: ExampleDb, me: DbPerson, number: string) {
  const task = db.tasks.find((item) => item.number === Number(number));
  if (!task || !canSeeTask(db, me, task)) fail("NOT_FOUND");
  return task;
}

/** TMP-13 */
export const canSeeTime = (me: DbPerson, task: DbTask) =>
  isAdmin(me) || task.assigneeId === me.id;

export function allowedActions(
  db: ExampleDb,
  me: DbPerson,
  task: DbTask,
): TaskAction[] {
  const fn = functionOf(db, task);
  const admin = isAdmin(me);
  const mine = task.assigneeId === me.id;
  const open = OPEN.includes(fn);
  const creatorLeft = !personOf(db, task.creatorId).level;
  const sameFunction = db.statuses.filter((item) => item.function === fn);

  const rules: Record<TaskAction, boolean> = {
    edit: admin || (task.creatorId === me.id && UNAPPROVED.includes(fn)),
    delete: admin && fn !== "done",
    approve: admin && fn === "pending_approval",
    reject: admin && fn === "pending_approval",
    resubmit:
      fn === "rejected" && (task.creatorId === me.id || (admin && creatorLeft)),
    start: mine && fn === "todo",
    finish: (mine || admin) && fn === "in_progress",
    change_status:
      (mine || admin) &&
      open &&
      (sameFunction.length > 1 || (admin && fn === "in_progress")),
    cancel: admin && open,
    reopen: admin && (fn === "done" || fn === "canceled"),
    transfer: (mine || admin) && open && !isPersonal(db, task),
    copy_branch: (mine || admin) && open,
    edit_pull_requests: (mine || admin) && fn === "done",
    edit_time:
      admin && !task.startedAt && (fn === "done" || task.spentSeconds > 0),
  };
  return (Object.keys(rules) as TaskAction[]).filter((action) => rules[action]);
}

export const toPersonRef = (person: DbPerson): PersonRef => ({
  id: person.id,
  name: person.name,
  avatarUrl: person.avatarUrl,
});

export const personRef = (db: ExampleDb, id: string) =>
  toPersonRef(personOf(db, id));

export const toProjectRef = (project: DbProject): ProjectRef => ({
  id: project.id,
  name: project.name,
  logoUrl: project.logoUrl,
  personal: project.ownerId !== null,
});

export const toClient = (client: ExampleDb["clients"][number]): Client => ({
  id: client.id,
  name: client.name,
  status: client.archived ? "archived" : "active",
});

export const currentVersion = (project: DbProject) =>
  Math.max(...project.versions.map(({ number }) => number));

export function toProject(db: ExampleDb, project: DbProject): Project {
  const client = db.clients.find(({ id }) => id === project.clientId);
  return {
    ...toProjectRef(project),
    description: project.description,
    client: client ? toClient(client) : null,
    owner: project.ownerId ? personRef(db, project.ownerId) : null,
    status: project.archived ? "archived" : "active",
    currentVersion: currentVersion(project),
  };
}

export const toTaskRef = ({ number, name, layer }: DbTask): TaskRef => ({
  number,
  name,
  layer,
});

export function toListItem(
  db: ExampleDb,
  me: DbPerson,
  task: DbTask,
): TaskListItem {
  const timed =
    canSeeTime(me, task) && (task.spentSeconds > 0 || task.startedAt !== null);
  return {
    ...toTaskRef(task),
    type: task.type,
    priority: task.priority,
    points: task.points,
    status: statusOf(db, task.statusId),
    project: toProjectRef(projectOf(db, task.projectId)),
    version: task.version,
    assignee: personRef(db, task.assigneeId),
    createdAt: task.createdAt,
    completedAt: task.completedAt,
    timeSpentSeconds: timed ? Math.round(task.spentSeconds) : null,
    startedAt: timed ? task.startedAt : null,
    allowedActions: allowedActions(db, me, task),
  };
}

export const branchOf = (db: ExampleDb, task: DbTask) =>
  task.branchName ??
  branchName({ ...task, project: projectOf(db, task.projectId).name });

export function toTask(db: ExampleDb, me: DbPerson, task: DbTask): Task {
  const name = branchOf(db, task);
  const canGetBranch =
    !isUnapproved(db, task) && (isAdmin(me) || task.assigneeId === me.id);
  return {
    ...toListItem(db, me, task),
    description: task.description,
    creator: personRef(db, task.creatorId),
    rejectionReason: task.rejectionReason,
    branch: canGetBranch
      ? { name, command: branchCommand(name), saved: task.branchName !== null }
      : null,
    pullRequestUrls: task.pullRequestUrls,
    previousTimes: isAdmin(me)
      ? task.previousTimes.map(({ personId, seconds }) => ({
          person: personRef(db, personId),
          seconds: Math.round(seconds),
        }))
      : null,
  };
}

export function addHistory(
  task: DbTask,
  me: DbPerson,
  now: number,
  kind: DbHistoryEvent["kind"],
  change: Partial<Pick<DbHistoryEvent, "from" | "to" | "note">> = {},
) {
  task.history.unshift({
    id: newId(),
    at: new Date(now).toISOString(),
    byId: me.id,
    kind,
    from: null,
    to: null,
    note: null,
    ...change,
  });
}

interface Notice {
  kind: ExampleDb["notifications"][number]["kind"];
  message: string;
  taskNumber?: number;
  personId?: string;
}

/** Ninguém é avisado do que a própria pessoa fez. */
export function notify(
  db: ExampleDb,
  now: number,
  me: DbPerson,
  toIds: string[],
  { kind, message, taskNumber, personId }: Notice,
) {
  for (const toId of new Set(toIds)) {
    if (toId === me.id) continue;
    db.notifications.unshift({
      id: newId(),
      toId,
      kind,
      message,
      taskNumber: taskNumber ?? null,
      personId: personId ?? null,
      createdAt: new Date(now).toISOString(),
      seen: false,
    });
  }
}

export const adminIds = (db: ExampleDb) =>
  db.people.filter(isAdmin).map(({ id }) => id);

/** Para o tempo e guarda o que já contou. */
export function stopTimer(task: DbTask, now: number) {
  if (task.startedAt)
    task.spentSeconds += Math.max(0, now - Date.parse(task.startedAt)) / 1000;
  task.startedAt = null;
}

/** TMP-09: quem recebe começa do zero, em A fazer, e o tempo antigo fica guardado. */
export function handOver(
  db: ExampleDb,
  me: DbPerson,
  task: DbTask,
  toId: string,
  now: number,
) {
  const from = personOf(db, task.assigneeId);
  stopTimer(task, now);
  if (task.spentSeconds > 0)
    task.previousTimes.push({ personId: from.id, seconds: task.spentSeconds });
  task.spentSeconds = 0;
  task.assigneeId = toId;
  if (functionOf(db, task) === "in_progress")
    task.statusId = fixedStatus(db, "todo").id;
  addHistory(task, me, now, "transferred", {
    from: from.name,
    to: personOf(db, toId).name,
  });
}
