import { beforeEach, describe, expect, it } from "vitest";

import { EXAMPLE_PASSWORD } from "@/lib/example-accounts";
import type {
  AdminDashboard,
  DevDashboard,
  Me,
  Ranking,
  Task,
  TaskListItem,
  TimeRow,
} from "@/types/api";
import type { Page } from "@/types/pagination";

import { getDb, resetDb } from "./example-db.mock";
import { ExampleFailure, handle } from "./example-router.mock";
import { EXAMPLE_ROUTES } from "./example-routes.mock";
import { PEOPLE_IDS, PROJECT_IDS } from "./example-seed.mock";

// O mesmo momento do Figma: 16/12/2026 às 17h20.
const NOW = Date.parse("2026-12-16T20:20:00Z");
const HOUR = 3_600_000;
const DESCRIPTION =
  "Contexto: falta isso.\n\nO que fazer: criar.\n\nComo validar: abrir a tela.";

let now = NOW;

function call<T>(method: string, url: string, body?: unknown): T {
  const [path, search] = url.split("?");
  return handle(EXAMPLE_ROUTES, {
    method,
    path,
    query: new URLSearchParams(search),
    body,
    db: getDb(),
    now,
  }).data as T;
}

function codeOf(run: () => unknown) {
  try {
    run();
  } catch (error) {
    if (error instanceof ExampleFailure) return error.body.error.code;
    throw error;
  }
  return null;
}

const loginAs = (person: keyof typeof PEOPLE_IDS) =>
  call<Me>("POST", "/auth/login", {
    email: `${person}@exemplo.com`,
    password: EXAMPLE_PASSWORD,
  });

const newTask = (extra: object = {}) => ({
  name: "Criar tela de teste do exemplo",
  type: "feature",
  description: DESCRIPTION,
  projectId: PROJECT_IDS.store,
  points: 3,
  ...extra,
});

beforeEach(() => {
  now = NOW;
  resetDb(NOW);
});

describe("sessão", () => {
  it("trocar de admin para dev muda o que GET /me devolve", () => {
    expect(call<Me>("GET", "/me").membership?.level).toBe("admin");
    loginAs("dev1");
    expect(call<Me>("GET", "/me")).toMatchObject({
      name: "Dev 1",
      membership: { level: "dev" },
    });
  });

  it("recusa senha errada e quem não está logado", () => {
    expect(
      codeOf(() =>
        call("POST", "/auth/login", {
          email: "dev1@exemplo.com",
          password: "errada",
        }),
      ),
    ).toBe("INVALID_CREDENTIALS");
    call("POST", "/auth/logout");
    expect(codeOf(() => call("GET", "/me"))).toBe("UNAUTHENTICATED");
  });

  it("quem não tem time só vê o próprio convite (ACE-03)", () => {
    loginAs("joana");
    expect(codeOf(() => call("GET", "/tasks"))).toBe("NO_TEAM");
    const [invitation] = call<{ id: string }[]>("GET", "/me/invitations");
    call("POST", `/me/invitations/${invitation.id}/accept`);
    expect(call<Me>("GET", "/me").membership?.level).toBe("dev");
  });

  it("bloqueia o código depois de 5 erros (ACE-28)", () => {
    const email = "dev1@exemplo.com";
    call("POST", "/auth/password-recovery", { email, channel: "email" });
    const verify = (code: string) =>
      codeOf(() =>
        call("POST", "/auth/password-recovery/verify", { email, code }),
      );
    for (let attempt = 0; attempt < 5; attempt += 1)
      expect(verify("000000")).toBe("INVALID_CODE");
    expect(verify("123456")).toBe("INVALID_CODE");
  });
});

describe("quem vê o quê", () => {
  const numbers = () =>
    call<Page<TaskListItem>>("GET", "/tasks?pageSize=100").items.map(
      ({ number }) => number,
    );

  it("tarefa pessoal só aparece para o dono (PES-12)", () => {
    expect(numbers()).toContain(66);
    loginAs("dev1");
    expect(numbers()).not.toContain(66);
    expect(codeOf(() => call("GET", "/tasks/66"))).toBe("NOT_FOUND");
  });

  it("tarefa não aprovada só aparece para quem criou e para o admin (APR-08)", () => {
    loginAs("dev1");
    expect(numbers()).toContain(67);
    expect(numbers()).not.toContain(68);
    loginAs("dev2");
    expect(numbers()).toContain(68);
    expect(numbers()).not.toContain(67);
  });

  it("o dev só vê o próprio tempo (TMP-13)", () => {
    loginAs("dev1");
    expect(call<Task>("GET", "/tasks/57").startedAt).not.toBeNull();
    expect(call<Task>("GET", "/tasks/61").startedAt).toBeNull();
    expect(call<Task>("GET", "/tasks/55").timeSpentSeconds).toBeNull();
    expect(
      codeOf(() =>
        call("GET", `/time/tasks?assigneeId=${PEOPLE_IDS.dev2}`),
      ),
    ).toBe("FORBIDDEN");
  });

  it("o dev não abre o que é só do admin", () => {
    loginAs("dev1");
    for (const path of [
      "/projects/stats",
      "/team/members/stats",
      "/settings/streak",
    ])
      expect(codeOf(() => call("GET", path)), path).toBe("FORBIDDEN");
  });
});

describe("fluxo da tarefa", () => {
  it("de dev nasce aguardando, o admin aprova e o dev conclui", () => {
    loginAs("dev1");
    const { number, status, branch } = call<Task>("POST", "/tasks", newTask());
    expect(status.function).toBe("pending_approval");
    expect(branch).toBeNull();
    expect(codeOf(() => call("POST", `/tasks/${number}/start`))).toBe(
      "INVALID_TRANSITION",
    );

    loginAs("admin");
    call("POST", `/tasks/${number}/approve`);
    expect(codeOf(() => call("POST", `/tasks/${number}/start`))).toBe(
      "FORBIDDEN",
    );

    loginAs("dev1");
    call("POST", `/tasks/${number}/start`);
    now += 2 * HOUR;
    expect(
      call("POST", `/tasks/${number}/finish`, { pullRequestUrls: [] }),
    ).toMatchObject({ timeSpentSeconds: 7200, pointsEarned: 3 });
  });

  it("reaberta e iniciada de novo soma o tempo (TMP-10) e tira os pontos (PTS-04)", () => {
    const pointsOf = (id: string) =>
      call<Ranking>("GET", "/ranking?from=2026-12-01").entries.find(
        ({ person }) => person.id === id,
      )?.points;
    const before = pointsOf(PEOPLE_IDS.dev2)!;
    call("POST", "/tasks/55/reopen");
    expect(pointsOf(PEOPLE_IDS.dev2)).toBe(before - 5);

    loginAs("dev2");
    call("POST", "/tasks/55/start");
    now += HOUR;
    const { task } = call<{ task: Task }>("POST", "/tasks/55/finish", {
      pullRequestUrls: [],
    });
    expect(task.timeSpentSeconds).toBe(8.5 * 3600);
  });

  it("transferida volta para A fazer e zera o tempo (TMP-09)", () => {
    loginAs("dev1");
    const task = call<Task>("POST", "/tasks/57/transfer", {
      assigneeId: PEOPLE_IDS.dev3,
    });
    expect(task.status.function).toBe("todo");
    loginAs("admin");
    const seen = call<Task>("GET", "/tasks/57");
    expect(seen.timeSpentSeconds).toBeNull();
    expect(seen.previousTimes).toHaveLength(1);
    expect(seen.points).toBe(2);
  });

  it("guarda a branch na primeira cópia (BRA-08)", () => {
    const first = call<Task>("POST", "/tasks/42/branch").branch;
    call("PATCH", "/tasks/42", { name: "Criar outra tela de login no app" });
    expect(call<Task>("GET", "/tasks/42").branch).toEqual(first);
    expect(first?.name).toBe(
      "app-criar-tela-de-login-com-biometria-app-de-entregas-42",
    );
  });

  it("não exclui concluída nem transfere pessoal", () => {
    expect(codeOf(() => call("DELETE", "/tasks/55"))).toBe("TASK_DONE");
    expect(
      codeOf(() =>
        call("POST", "/tasks/66/transfer", { assigneeId: PEOPLE_IDS.dev1 }),
      ),
    ).toBe("PERSONAL_TASK");
  });

  it("aponta o campo inválido", () => {
    try {
      call("POST", "/tasks", newTask({ name: "curto", points: null }));
      expect.unreachable();
    } catch (error) {
      expect((error as ExampleFailure).body.error).toMatchObject({
        code: "VALIDATION_ERROR",
        fields: [{ field: "name" }, { field: "name" }],
      });
    }
  });
});

describe("listas", () => {
  it("segue a ordem de urgência (TEL-25)", () => {
    const { items } = call<Page<TaskListItem>>(
      "GET",
      "/tasks?statusFunction=todo&pageSize=100",
    );
    expect(items.map(({ number }) => number)).toEqual([
      42, 58, 60, 62, 65, 66, 63,
    ]);
  });

  it("junta as condições com E ou com OU (VIS-12)", () => {
    const count = (match: string) =>
      call<Page<TaskListItem>>(
        "GET",
        `/tasks?condition=points:gt:5&condition=type:eq:bug&match=${match}`,
      ).pagination.totalItems;
    const bugs = call<Page<TaskListItem>>("GET", "/tasks?type=bug").pagination;
    const big = call<Page<TaskListItem>>("GET", "/tasks?condition=points:gt:5");
    expect(count("all")).toBe(0);
    expect(count("any")).toBe(bugs.totalItems + big.pagination.totalItems);
  });

  it("recusa filtro que não existe", () => {
    expect(codeOf(() => call("GET", "/tasks?condition=senha:eq:1"))).toBe(
      "INVALID_QUERY",
    );
    expect(codeOf(() => call("GET", "/tasks?pageSize=7"))).toBe(
      "INVALID_QUERY",
    );
  });

  it("compara o tempo com a média do mesmo SP (TEL-60)", () => {
    const { items } = call<Page<TimeRow>>("GET", "/time/tasks?pageSize=100");
    const thirteen = items.filter(({ points }) => points === 13);
    expect(thirteen.map((row) => row.versusAveragePercent).sort()).toEqual([
      -15, 15,
    ]);
  });
});

describe("ranking e foguinho", () => {
  it("soma os pontos do mês e desempata por quem chegou antes (RNK-09)", () => {
    const { entries } = call<Ranking>("GET", "/ranking?from=2026-12-01");
    expect(
      entries.map(({ person, points }) => [person.name, points]),
    ).toEqual([
      ["Dev 1", 14],
      ["Dev 2", 13],
      ["Admin 1", 7],
      ["Dev 3", 5],
    ]);
  });

  it("não apaga o fogo no dia de hoje, nem em folga (RNK-11 e RNK-15)", () => {
    const streaks = () =>
      Object.fromEntries(
        call<Ranking>("GET", "/ranking").entries.map(({ person, streak }) => [
          person.name,
          streak,
        ]),
      );
    // Dev 1 entregou na segunda e na terça, e hoje ainda não acabou.
    expect(streaks()["Dev 1"]).toBe(2);
    // Dev 3 está de férias na segunda e na terça e entregou hoje.
    expect(streaks()["Dev 3"]).toBe(1);
    now += 24 * HOUR;
    expect(streaks()["Dev 1"]).toBe(0);
  });

  it("recalcula tudo com a meta nova (RNK-13)", () => {
    call("PUT", "/settings/streak", {
      tasks: 1,
      period: "week",
      countingDays: ["mon", "tue", "wed", "thu", "fri"],
    });
    const { entries } = call<Ranking>("GET", "/ranking");
    expect(
      entries.find(({ person }) => person.name === "Dev 3")?.streak,
    ).toBe(1);
    expect(
      entries.find(({ person }) => person.name === "Admin 1")?.streak,
    ).toBe(2);
  });
});

describe("dashboard", () => {
  it("o do admin mostra o time, sem tarefa pessoal (TEL-81 e TEL-82)", () => {
    const data = call<AdminDashboard>("GET", "/dashboard");
    expect(data.scope).toBe("team");
    expect(data.awaitingApproval).toBe(2);
    expect(data.projects.map(({ project }) => project.name)).not.toContain(
      "Meu portfólio",
    );
    expect(data.deliveriesByWeek).toHaveLength(8);
  });

  it("o do dev mostra só o dele, com as recusadas (TEL-84)", () => {
    loginAs("dev1");
    const data = call<DevDashboard>("GET", "/dashboard");
    expect(data.scope).toBe("own");
    expect(data.rankingPosition).toBe(1);
    expect(data.attention[0]).toMatchObject({
      reason: "rejected",
      task: { number: 59 },
    });
    expect(
      data.nextTasks.every(({ assignee }) => assignee.name === "Dev 1"),
    ).toBe(true);
  });
});

describe("time", () => {
  it("exige quem recebe as tarefas de quem sai (PES-19)", () => {
    const path = `/team/members/${PEOPLE_IDS.dev1}/removal`;
    expect(codeOf(() => call("POST", path, { reassignTo: null }))).toBe(
      "REASSIGN_REQUIRED",
    );
    call("POST", path, { reassignTo: PEOPLE_IDS.dev2 });
    expect(call<Task>("GET", "/tasks/42").assignee.name).toBe("Dev 2");
    // Os pontos antigos continuam com quem fez (ACE-12).
    expect(call<Task>("GET", "/tasks/54").assignee.name).toBe("Dev 1");
  });

  it("não deixa o time sem admin (PES-14)", () => {
    expect(
      codeOf(() =>
        call("PATCH", `/team/members/${PEOPLE_IDS.admin}`, { level: "dev" }),
      ),
    ).toBe("LAST_ADMIN");
  });
});
