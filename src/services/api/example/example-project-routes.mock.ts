import {
  clientSchema,
  projectSchema,
  versionSchema,
} from "@/schemas/project-schema";
import type {
  ClientUpdateInput,
  ProjectAnalysis,
  ProjectStats,
  ProjectUpdateInput,
  Version,
} from "@/types/api";
import { toDay } from "@/utils/dates";
import { normalize } from "@/utils/text";

import {
  newId,
  type DbPerson,
  type DbProject,
  type ExampleDb,
} from "./example-db.mock";
import { readImage } from "./example-files.mock";
import { delivery } from "./example-metrics.mock";
import {
  applyConditions,
  applySort,
  oneOf,
  paginate,
  parse,
  type Columns,
} from "./example-query.mock";
import {
  created,
  fail,
  failField,
  noContent,
  ok,
  route,
  type ExampleRoute,
} from "./example-router.mock";
import {
  canSeeProject,
  currentVersion,
  personRef,
  projectOf,
  toClient,
  toProject,
} from "./example-rules.mock";

const LOGO_LIMIT = 2 * 1024 * 1024;

const sameName = (a: string, b: string) => normalize(a) === normalize(b);

function visibleProject(db: ExampleDb, me: DbPerson, id: string) {
  const project = projectOf(db, id);
  if (!canSeeProject(me, project)) fail("NOT_FOUND");
  return project;
}

function clientOf(db: ExampleDb, id: string) {
  return db.clients.find((client) => client.id === id) ?? fail("NOT_FOUND");
}

/** O nome não se repete no mesmo cliente nem entre os pessoais (PRJ-04). */
function refuseSameName(
  db: ExampleDb,
  name: string,
  owner: Pick<DbProject, "clientId" | "ownerId">,
  ignored?: DbProject,
) {
  const repeated = db.projects.some(
    (project) =>
      project !== ignored &&
      project.clientId === owner.clientId &&
      project.ownerId === owner.ownerId &&
      sameName(project.name, name),
  );
  if (repeated) fail("NAME_IN_USE", "Já existe um projeto com esse nome.");
}

const tasksOf = (db: ExampleDb, project: DbProject, version?: number) =>
  db.tasks.filter(
    (task) =>
      task.projectId === project.id &&
      (version === undefined || task.version === version),
  );

function toVersion(
  db: ExampleDb,
  project: DbProject,
  version: DbProject["versions"][number],
): Version {
  return { ...version, ...delivery(db, tasksOf(db, project, version.number)) };
}

/** Quem tem tarefa no projeto (PRJ-19). */
const peopleIn = (tasks: ExampleDb["tasks"]) => [
  ...new Set(tasks.map(({ assigneeId }) => assigneeId)),
];

function statsOf(db: ExampleDb, project: DbProject): ProjectStats {
  const version = currentVersion(project);
  const current = project.versions.find(({ number }) => number === version);
  return {
    project: toProject(db, project),
    version,
    versionReleased: Boolean(current?.releasedAt),
    ...delivery(db, tasksOf(db, project, version)),
    people: peopleIn(tasksOf(db, project)).map((id) => personRef(db, id)),
  };
}

const STATS_COLUMNS: Columns<ProjectStats> = {
  name: { type: "text", value: (row) => row.project.name },
  version: { type: "number", value: (row) => row.version },
  released: { type: "option", value: (row) => row.versionReleased },
  people: { type: "number", value: (row) => row.people.length },
  pendingTasks: { type: "number", value: (row) => row.pendingTasks },
  deliveredPercent: { type: "number", value: (row) => row.deliveredPercent },
};

function listProjects(db: ExampleDb, me: DbPerson, query: URLSearchParams) {
  const search = normalize(query.get("search") ?? "");
  return db.projects.filter(
    (project) =>
      canSeeProject(me, project) &&
      normalize(project.name).includes(search) &&
      oneOf(query, "clientId", project.clientId) &&
      (query.get("status") ?? "active") ===
        (project.archived ? "archived" : "active"),
  );
}

function analysis(
  db: ExampleDb,
  project: DbProject,
  version: number | null,
): ProjectAnalysis {
  const tasks = tasksOf(db, project, version ?? undefined);
  return {
    project: toProject(db, project),
    version,
    ...delivery(db, tasks),
    tasksByStatus: db.statuses.map((status) => ({
      status,
      count: tasks.filter(({ statusId }) => statusId === status.id).length,
    })),
    people: peopleIn(tasks).map((id) => {
      const own = delivery(
        db,
        tasks.filter(({ assigneeId }) => assigneeId === id),
      );
      return {
        person: personRef(db, id),
        deliveredTasks: own.deliveredTasks,
        pendingTasks: own.pendingTasks,
      };
    }),
  };
}

export const projectRoutes: ExampleRoute[] = [
  route("GET", "/clients", "member", ({ db, query }) => {
    const search = normalize(query.get("search") ?? "");
    return ok(
      paginate(
        db.clients
          .map(toClient)
          .filter(
            (client) =>
              normalize(client.name).includes(search) &&
              oneOf(query, "status", client.status),
          )
          .sort((a, b) => a.name.localeCompare(b.name, "pt-BR")),
        query,
      ),
    );
  }),

  route("POST", "/clients", "admin", ({ db, body }) => {
    const { name } = parse(clientSchema, body);
    if (db.clients.some((client) => sameName(client.name, name)))
      fail("NAME_IN_USE", "Já existe um cliente com esse nome.");
    const client = { id: newId(), name, archived: false };
    db.clients.push(client);
    return created(toClient(client));
  }),

  route("PATCH", "/clients/:id", "admin", ({ db, params, body }) => {
    const client = clientOf(db, params.id);
    const input = body as ClientUpdateInput;
    if (input.name !== undefined) {
      const { name } = parse(clientSchema, input);
      if (db.clients.some((item) => item !== client && sameName(item.name, name)))
        fail("NAME_IN_USE", "Já existe um cliente com esse nome.");
      client.name = name;
    }
    if (input.status) client.archived = input.status === "archived";
    return ok(toClient(client));
  }),

  route("DELETE", "/clients/:id", "admin", ({ db, params }) => {
    const client = clientOf(db, params.id);
    if (db.projects.some(({ clientId }) => clientId === client.id))
      fail("HAS_HISTORY");
    db.clients = db.clients.filter((item) => item !== client);
    return noContent();
  }),

  route("GET", "/projects", "member", ({ db, me, query }) =>
    ok(
      paginate(
        listProjects(db, me, query).map((project) => toProject(db, project)),
        query,
      ),
    ),
  ),

  route("POST", "/projects", "admin", ({ db, me, body }) => {
    const input = parse(projectSchema, body);
    if (!input.personal) {
      if (!input.clientId)
        failField("clientId", "REQUIRED", "Escolha o cliente.");
      if (clientOf(db, input.clientId).archived) fail("ARCHIVED");
    }
    const owner = input.personal
      ? { clientId: null, ownerId: me.id }
      : { clientId: input.clientId, ownerId: null };
    refuseSameName(db, input.name, owner);
    const project: DbProject = {
      id: newId(),
      name: input.name,
      description: input.description,
      logoUrl: null,
      ...owner,
      archived: false,
      versions: [{ number: 1, changes: null, releasedAt: null }],
    };
    db.projects.push(project);
    return created(toProject(db, project));
  }),

  route("GET", "/projects/stats", "admin", ({ db, me, query }) => {
    const rows = listProjects(db, me, query).map((item) => statsOf(db, item));
    return ok(
      paginate(
        applySort(
          applyConditions(rows, query, STATS_COLUMNS),
          query,
          STATS_COLUMNS,
        ),
        query,
      ),
    );
  }),

  route("GET", "/projects/:id", "admin", ({ db, me, params }) =>
    ok(toProject(db, visibleProject(db, me, params.id))),
  ),

  route("PATCH", "/projects/:id", "admin", ({ db, me, params, body }) => {
    const project = visibleProject(db, me, params.id);
    const input = body as ProjectUpdateInput;
    const next = parse(projectSchema, {
      name: input.name ?? project.name,
      personal: project.ownerId !== null,
      clientId: input.clientId ?? project.clientId,
      description:
        input.description === undefined
          ? project.description
          : input.description,
    });
    const clientId = project.ownerId ? null : next.clientId;
    if (clientId) clientOf(db, clientId);
    refuseSameName(
      db,
      next.name,
      { clientId, ownerId: project.ownerId },
      project,
    );
    Object.assign(project, {
      name: next.name,
      clientId,
      description: next.description,
    });
    if (input.status) project.archived = input.status === "archived";
    return ok(toProject(db, project));
  }),

  route("DELETE", "/projects/:id", "admin", ({ db, me, params }) => {
    const project = visibleProject(db, me, params.id);
    if (tasksOf(db, project).length) fail("HAS_HISTORY");
    db.projects = db.projects.filter((item) => item !== project);
    return noContent();
  }),

  route("PUT", "/projects/:id/logo", "admin", ({ db, me, params, body }) => {
    const project = visibleProject(db, me, params.id);
    project.logoUrl = readImage(body, LOGO_LIMIT);
    return ok(toProject(db, project));
  }),

  route("DELETE", "/projects/:id/logo", "admin", ({ db, me, params }) => {
    visibleProject(db, me, params.id).logoUrl = null;
    return noContent();
  }),

  route("GET", "/projects/:id/analysis", "admin", (request) => {
    const { db, me, params, query } = request;
    const version = query.get("version");
    return ok(
      analysis(
        db,
        visibleProject(db, me, params.id),
        version ? Number(version) : null,
      ),
    );
  }),

  route("GET", "/projects/:id/versions", "member", ({ db, me, params }) => {
    const project = visibleProject(db, me, params.id);
    return ok(
      [...project.versions]
        .sort((a, b) => b.number - a.number)
        .map((version) => toVersion(db, project, version)),
    );
  }),

  route("POST", "/projects/:id/versions", "admin", (request) => {
    const { db, me, params, body } = request;
    const project = visibleProject(db, me, params.id);
    if (project.archived) fail("ARCHIVED");
    const version = {
      number: currentVersion(project) + 1,
      changes: parse(versionSchema, body).changes,
      releasedAt: null,
    };
    project.versions.push(version);
    return created(toVersion(db, project, version));
  }),

  route("POST", "/projects/:id/versions/:version/release", "admin", (request) => {
    const { db, me, params, now } = request;
    const project = visibleProject(db, me, params.id);
    const version =
      project.versions.find(
        ({ number }) => number === Number(params.version),
      ) ?? fail("NOT_FOUND");
    if (version.releasedAt) fail("ALREADY_RELEASED");
    version.releasedAt = toDay(now);
    return ok(toVersion(db, project, version));
  }),
];
