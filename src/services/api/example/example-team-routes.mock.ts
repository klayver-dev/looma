import { TASK_TYPES } from "@/schemas/task-schema";
import type {
  Candidate,
  Invitation,
  InvitationInput,
  Member,
  MemberAnalysis,
  MemberRemovalInput,
  MemberStats,
  MemberUpdateInput,
} from "@/types/api";
import { addMonths, startOfMonth, toDay } from "@/utils/dates";
import { normalize } from "@/utils/text";

import { newId, type DbPerson, type ExampleDb } from "./example-db.mock";
import {
  averageSeconds,
  clientTasks,
  doneTasks,
  inPeriod,
  members,
  monthProgress,
  ofPerson,
  pendingTasks,
  rankingOf,
  secondsPerPoint,
  sumPoints,
  type DbMember,
} from "./example-metrics.mock";
import {
  applyConditions,
  applySort,
  paginate,
  toCsv,
  type Columns,
} from "./example-query.mock";
import {
  created,
  fail,
  noContent,
  ok,
  route,
  type ExampleRoute,
} from "./example-router.mock";
import {
  functionOf,
  handOver,
  isOpen,
  isUnapproved,
  personOf,
  personRef,
  projectOf,
  toPersonRef,
  toProjectRef,
  toTaskRef,
} from "./example-rules.mock";

const toMember = (person: DbPerson): Member => ({
  ...toPersonRef(person),
  level: person.level ?? "dev",
  active: person.level !== null,
});

function memberOf(db: ExampleDb, id: string): DbMember {
  const person = personOf(db, id);
  if (!person.level) fail("NOT_FOUND");
  return person as DbMember;
}

function statsOf(db: ExampleDb, person: DbMember, now: number): MemberStats {
  const done = ofPerson(doneTasks(db), person.id);
  const pending = ofPerson(pendingTasks(db), person.id);
  return {
    person: toPersonRef(person),
    email: person.email,
    level: person.level,
    completedTasks: done.length,
    points: sumPoints(done),
    pendingTasks: pending.length,
    averageSeconds: averageSeconds(done),
    secondsPerPoint: secondsPerPoint(done),
    lastDeliveryAt: done.map((task) => task.completedAt).sort().at(-1) ?? null,
    monthProgress: monthProgress(db, person.id, toDay(now)),
    currentTasks: pending
      .filter((task) => functionOf(db, task) === "in_progress")
      .map(toTaskRef),
  };
}

const STATS_COLUMNS: Columns<MemberStats> = {
  name: { type: "text", value: (row) => row.person.name },
  level: { type: "option", value: (row) => row.level },
  completedTasks: { type: "number", value: (row) => row.completedTasks },
  points: { type: "number", value: (row) => row.points },
  averageSeconds: { type: "number", value: (row) => row.averageSeconds },
  secondsPerPoint: { type: "number", value: (row) => row.secondsPerPoint },
  pendingTasks: { type: "number", value: (row) => row.pendingTasks },
  lastDeliveryAt: { type: "date", value: (row) => row.lastDeliveryAt },
};

function filteredStats(db: ExampleDb, query: URLSearchParams, now: number) {
  const search = normalize(query.get("search") ?? "");
  const rows = members(db)
    .map((person) => statsOf(db, person, now))
    .filter(({ person, email }) =>
      normalize(`${person.name} ${email}`).includes(search),
    );
  return applySort(
    applyConditions(rows, query, STATS_COLUMNS),
    query,
    STATS_COLUMNS,
  );
}

/** Pendentes e não aprovadas de cliente, que precisam de outro responsável (PES-21). */
const tasksToReassign = (db: ExampleDb, personId: string) =>
  ofPerson(clientTasks(db), personId).filter(
    (task) => isOpen(db, task) || isUnapproved(db, task),
  );

function refuseLastAdmin(db: ExampleDb, person: DbPerson) {
  const admins = db.people.filter(({ level }) => level === "admin");
  if (person.level === "admin" && admins.length === 1) fail("LAST_ADMIN");
}

function analysis(
  db: ExampleDb,
  person: DbMember,
  from: string | null,
  to: string,
  now: number,
): MemberAnalysis {
  const today = toDay(now);
  const all = doneTasks(db).filter((task) =>
    inPeriod(task.completedAt, from, to),
  );
  const own = ofPerson(all, person.id);
  const bySpeed = [...own].sort((a, b) => a.spentSeconds - b.spentSeconds);
  const toTime = (task: (typeof own)[number] | undefined) =>
    task
      ? { task: toTaskRef(task), seconds: Math.round(task.spentSeconds) }
      : null;
  const month = startOfMonth(today);
  const everything = ofPerson(doneTasks(db), person.id);
  const projectIds = [...new Set(own.map(({ projectId }) => projectId))];

  return {
    person: toPersonRef(person),
    level: person.level,
    period: { from, to },
    completedTasks: own.length,
    points: sumPoints(own),
    bugsSolved: own.filter(({ type }) => type === "bug").length,
    pendingTasks: ofPerson(pendingTasks(db), person.id).length,
    monthProgress: monthProgress(db, person.id, today),
    rankingPosition:
      rankingOf(db, month, today).find(
        (row) => row.person.id === person.id && row.points > 0,
      )?.position ?? null,
    averageSeconds: averageSeconds(own),
    teamAverageSeconds: averageSeconds(all),
    secondsPerPoint: secondsPerPoint(own),
    teamSecondsPerPoint: secondsPerPoint(all),
    fastest: toTime(bySpeed[0]),
    slowest: toTime(bySpeed.at(-1)),
    pointsByMonth: Array.from({ length: 6 }, (_, index) => {
      const start = addMonths(month, index - 5);
      return {
        month: start.slice(0, 7),
        points: sumPoints(
          everything.filter((task) =>
            toDay(task.completedAt).startsWith(start.slice(0, 7)),
          ),
        ),
      };
    }),
    tasksByType: TASK_TYPES.map((type) => ({
      type,
      count: own.filter((task) => task.type === type).length,
    })),
    tasksByProject: projectIds
      .map((id) => ({
        project: toProjectRef(projectOf(db, id)),
        count: own.filter(({ projectId }) => projectId === id).length,
      }))
      .sort((a, b) => b.count - a.count),
  };
}

const toCandidate = (db: ExampleDb, person: DbPerson): Candidate => ({
  id: person.id,
  name: person.name,
  email: person.email,
  avatarUrl: person.avatarUrl,
  registeredAt: person.registeredAt,
  loginMethods: [
    ...(person.passwordMark ? (["password"] as const) : []),
    ...(person.usesGoogle ? (["google"] as const) : []),
  ],
  canDelete: !person.wasMember,
  pendingInvitationId:
    db.invitations.find(({ personId }) => personId === person.id)?.id ?? null,
});

function candidateOf(db: ExampleDb, id: string) {
  const person = personOf(db, id);
  if (person.level) fail("NOT_FOUND");
  return person;
}

const toInvitation = (
  db: ExampleDb,
  invitation: ExampleDb["invitations"][number],
): Invitation => {
  const { id, name, email } = personOf(db, invitation.personId);
  return {
    id: invitation.id,
    candidate: { id, name, email },
    invitedAt: invitation.invitedAt,
    invitedBy: personRef(db, invitation.invitedById),
  };
};

const hours = (seconds: number | null) =>
  seconds === null ? null : Math.round(seconds / 360) / 10;

export const teamRoutes: ExampleRoute[] = [
  route("GET", "/team/members", "member", ({ db, query }) => {
    const active = query.get("active");
    const people = [
      ...members(db),
      ...db.people.filter((person) => !person.level && person.wasMember),
    ];
    return ok(
      people
        .map(toMember)
        .filter((member) => !active || String(member.active) === active),
    );
  }),

  route("GET", "/team/members/stats", "admin", ({ db, query, now }) =>
    ok(paginate(filteredStats(db, query, now), query)),
  ),

  route("GET", "/team/members/stats/export", "admin", ({ db, query, now }) =>
    ok(
      toCsv(
        [
          "Pessoa",
          "E-mail",
          "Nível",
          "Entregues",
          "Pontos",
          "Média por tarefa (h)",
          "Tempo por ponto (h)",
          "Pendentes",
          "Última entrega",
        ],
        filteredStats(db, query, now).map((row) => [
          row.person.name,
          row.email,
          row.level === "admin" ? "Admin" : "Dev",
          row.completedTasks,
          row.points,
          hours(row.averageSeconds),
          hours(row.secondsPerPoint),
          row.pendingTasks,
          row.lastDeliveryAt && toDay(row.lastDeliveryAt),
        ]),
      ),
    ),
  ),

  route("GET", "/team/members/:id/analysis", "admin", (request) => {
    const { db, params, query, now } = request;
    return ok(
      analysis(
        db,
        memberOf(db, params.id),
        query.get("from"),
        query.get("to") ?? toDay(now),
        now,
      ),
    );
  }),

  route("PATCH", "/team/members/:id", "admin", ({ db, params, body }) => {
    const { level } = body as MemberUpdateInput;
    const person = memberOf(db, params.id);
    if (level !== "admin") refuseLastAdmin(db, person);
    person.level = level;
    return ok(toMember(person));
  }),

  route("GET", "/team/members/:id/removal", "admin", ({ db, params }) => {
    const tasks = tasksToReassign(db, memberOf(db, params.id).id);
    return ok({
      pendingTasks: tasks.length,
      items: tasks.slice(0, 50).map(toTaskRef),
    });
  }),

  route("POST", "/team/members/:id/removal", "admin", (request) => {
    const { db, params, body, me, now } = request;
    const { reassignTo } = body as MemberRemovalInput;
    const person: DbPerson = memberOf(db, params.id);
    refuseLastAdmin(db, person);
    const tasks = tasksToReassign(db, person.id);
    if (tasks.length) {
      if (!reassignTo) fail("REASSIGN_REQUIRED");
      if (reassignTo === person.id || !personOf(db, reassignTo).level)
        fail("INACTIVE_PERSON");
      for (const task of tasks) handOver(db, me, task, reassignTo, now);
    }
    person.level = null;
    return noContent();
  }),

  route("GET", "/team/candidates", "admin", ({ db, query }) => {
    const search = normalize(query.get("search") ?? "");
    return ok(
      paginate(
        db.people
          .filter((person) => !person.level)
          .filter(({ name, email }) =>
            normalize(`${name} ${email}`).includes(search),
          )
          .sort((a, b) => b.registeredAt.localeCompare(a.registeredAt))
          .map((person) => toCandidate(db, person)),
        query,
      ),
    );
  }),

  route("DELETE", "/team/candidates/:id", "admin", ({ db, params }) => {
    const person = candidateOf(db, params.id);
    if (person.wasMember) fail("HAS_HISTORY");
    db.people = db.people.filter((item) => item !== person);
    db.invitations = db.invitations.filter(
      ({ personId }) => personId !== person.id,
    );
    // Avisos sobre a conta apagada também somem.
    db.notifications = db.notifications.filter(
      ({ personId }) => personId !== person.id,
    );
    return noContent();
  }),

  route("GET", "/team/invitations", "admin", ({ db, query }) =>
    ok(
      paginate(
        db.invitations.map((item) => toInvitation(db, item)),
        query,
      ),
    ),
  ),

  route("POST", "/team/invitations", "admin", ({ db, body, me, now }) => {
    const email = (body as InvitationInput).email.trim().toLowerCase();
    const person = db.people.find((item) => item.email === email);
    if (!person) fail("EMAIL_NOT_REGISTERED");
    if (person.level) fail("ALREADY_MEMBER");
    if (db.invitations.some(({ personId }) => personId === person.id))
      fail("INVITATION_EXISTS");
    const invitation = {
      id: newId(),
      personId: person.id,
      invitedAt: new Date(now).toISOString(),
      invitedById: me.id,
    };
    db.invitations.unshift(invitation);
    return created(toInvitation(db, invitation));
  }),

  route("DELETE", "/team/invitations/:id", "admin", ({ db, params }) => {
    const exists = db.invitations.some(({ id }) => id === params.id);
    if (!exists) fail("INVITATION_CLOSED");
    db.invitations = db.invitations.filter(({ id }) => id !== params.id);
    return noContent();
  }),
];
