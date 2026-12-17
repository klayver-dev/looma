import { EXAMPLE_PASSWORD } from "@/lib/example-accounts";
import type {
  Points,
  Preferences,
  Priority,
  StatusFunction,
  TaskType,
} from "@/types/api";
import { addDays, daysBetween, startOfDay, toDay } from "@/utils/dates";

import {
  DB_VERSION,
  type DbPerson,
  type DbTask,
  type ExampleDb,
} from "./example-db.mock";
import { passwordMark } from "./example-password.mock";

// Os dados são os do Figma, que se passam em 16/12/2026 às 17h20. Eles são
// deslocados para a data de hoje, para os períodos sempre terem o que mostrar.
const FIGMA_DAY = "2026-12-16";
const FIGMA_TIME_MS = (17 * 60 + 20) * 60 * 1000;

const id = (group: number, index: number) =>
  `0000000${group}-0000-4000-8000-${String(index).padStart(12, "0")}`;

export const PEOPLE_IDS = {
  admin: id(1, 1),
  dev1: id(1, 2),
  dev2: id(1, 3),
  dev3: id(1, 4),
  marina: id(1, 5),
  rafael: id(1, 6),
  joao: id(1, 7),
  joana: id(1, 8),
};

export const PROJECT_IDS = {
  store: id(3, 1),
  panel: id(3, 2),
  deliveries: id(3, 3),
  portfolio: id(3, 4),
};

const STATUS_IDS: Record<StatusFunction, string> = {
  pending_approval: id(4, 1),
  rejected: id(4, 2),
  todo: id(4, 3),
  in_progress: id(4, 4),
  done: id(4, 5),
  canceled: id(4, 6),
};

export const DEFAULT_PREFERENCES: Preferences = {
  theme: "dark",
  menuCollapsed: false,
  tasksView: "list",
  tableDensity: "default",
};

const FEATURE_TEXT = `Contexto: hoje o usuário digita a senha toda vez que abre o app.

O que fazer: permitir entrar com biometria depois do primeiro acesso.

- Pedir a digital ou o rosto
- Manter a senha como segunda opção

Como validar: entrar com senha, fechar o app, abrir de novo e entrar com a digital.`;

const BUG_TEXT = `Contexto: na versão 2.0.0, ao trocar o endereço e tocar em Salvar, aparece erro e o endereço antigo continua.

O que fazer: corrigir o salvamento e mostrar uma confirmação.

Como validar: trocar o endereço, salvar, sair da tela e voltar. O endereço novo precisa aparecer.`;

/** Desenho simples no lugar da foto. */
function examplePhoto(
  background: string,
  skin: string,
  hair: string,
  clothes: string,
  longHair: boolean,
) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="${background}"/>${longHair ? `<path d="M20 62V34a20 20 0 0 1 40 0v28z" fill="${hair}"/>` : ""}<path d="M10 80c0-15 13-22 30-22s30 7 30 22z" fill="${clothes}"/><path d="M33 48h14v13a7 7 0 0 1-14 0z" fill="${skin}"/><ellipse cx="40" cy="37" rx="14.5" ry="17" fill="${skin}"/><path d="${longHair ? "M24 38c0-16 8-21 16-21s16 5 16 21c-4-7-9-11-14-12-5 5-12 7-18 12z" : "M24 35c-2-15 7-20 17-20 11 0 17 7 15 20-2-5-4-8-7-9-7 2-15 2-20 0-3 2-4 5-5 9z"}" fill="${hair}"/><circle cx="34.5" cy="38" r="1.7" fill="#2a211d"/><circle cx="45.5" cy="38" r="1.7" fill="#2a211d"/><path d="M35 45.5q5 4 10 0" fill="none" stroke="#2a211d" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

type PersonKey = keyof typeof PEOPLE_IDS;
type ProjectKey = keyof typeof PROJECT_IDS;

interface SeedOptions {
  creator?: PersonKey;
  /** Tempo já gasto, em horas. */
  hours?: number;
  /** Dia e hora em que terminou, na data do Figma. */
  done?: string;
  started?: string;
  pullRequests?: string[];
  reason?: string;
}

type SeedTask = [
  number: number,
  layer: string | null,
  name: string,
  project: ProjectKey,
  type: TaskType,
  priority: Priority,
  points: Points | null,
  assignee: PersonKey,
  status: StatusFunction,
  options?: SeedOptions,
];

const pr = (repository: string, number: number) =>
  `https://github.com/exemplo/${repository}/pull/${number}`;

// prettier-ignore
const TASKS: SeedTask[] = [
  [57, "WEB", "Corrigir erro ao salvar endereço no cadastro", "store", "bug", "high", 2, "dev1", "in_progress", { started: "2026-12-16T14:05" }],
  [42, "APP", "Criar tela de login com biometria", "deliveries", "feature", "high", 5, "dev1", "todo"],
  [58, "APP", "Mapa não carrega quando o GPS está desligado", "deliveries", "bug", "medium", 3, "dev1", "todo"],
  [60, "WEB", "Melhorar o carregamento da lista de produtos", "store", "improvement", "medium", 3, "dev1", "todo"],
  [61, "BO", "Criar filtro de pedidos por data", "panel", "feature", "high", 5, "dev2", "in_progress", { started: "2026-12-15T09:00" }],
  [62, "API", "Enviar e-mail quando o pedido for entregue", "store", "feature", "medium", 5, "dev2", "todo"],
  [63, null, "Trocar o texto do botão de envio", "panel", "adjustment", "low", 1, "dev3", "todo"],
  [64, "API", "Criar integração com a transportadora", "store", "feature", "high", 8, "admin", "in_progress", { started: "2026-12-16T10:30" }],
  [65, "WEB", "Revisar as permissões do painel de vendas", "panel", "improvement", "medium", 3, "admin", "todo"],
  [66, "WEB", "Publicar a nova página de projetos", "portfolio", "feature", "medium", null, "admin", "todo"],
  [67, "APP", "Mostrar a foto do entregador no pedido", "deliveries", "feature", "medium", 3, "dev1", "pending_approval", { creator: "dev1" }],
  [68, "BO", "Exportar a lista de clientes em planilha", "panel", "feature", "low", 5, "dev3", "pending_approval", { creator: "dev2" }],
  [59, "WEB", "Trocar todas as cores da loja virtual", "store", "adjustment", "low", 2, "dev1", "rejected", { creator: "dev1", reason: "O cliente ainda não aprovou as cores novas." }],
  [55, "BO", "Refatorar a tela de cadastro de mensagem", "panel", "improvement", "medium", 5, "dev2", "done", { hours: 7.5, done: "2026-12-16T17:17", pullRequests: [pr("painel-back", 118), pr("painel-front", 96)] }],
  [56, null, "Criar protótipo visual da área de relatórios", "panel", "feature", "medium", 3, "dev3", "done", { hours: 5, done: "2026-12-16T15:40" }],
  [70, "WEB", "Corrigir o texto do menu do painel", "panel", "adjustment", "low", 1, "admin", "done", { hours: 0.6, done: "2026-12-15T16:40" }],
  [69, "API", "Aumentar o limite de itens por página", "panel", "adjustment", "low", 1, "admin", "done", { hours: 1.1, done: "2026-12-14T10:30" }],
  [54, "APP", "Alterar o ícone do aplicativo de entregas", "deliveries", "adjustment", "low", 1, "dev1", "done", { hours: 0.75, done: "2026-12-15T11:20", pullRequests: [pr("entregas-app", 74)] }],
  [53, "API", "Corrigir cálculo do frete para o interior", "store", "bug", "high", 5, "dev1", "done", { hours: 9.2, done: "2026-12-14T16:05", pullRequests: [pr("loja-api", 203)] }],
  [51, "WEB", "Criar página de acompanhamento do pedido", "store", "feature", "medium", 8, "dev2", "done", { hours: 31, done: "2026-12-10T18:00", pullRequests: [pr("loja-web", 187)] }],
  [50, "APP", "Permitir cancelar a entrega antes da coleta", "deliveries", "feature", "high", 8, "dev1", "done", { hours: 26, done: "2026-12-09T17:30", pullRequests: [pr("entregas-app", 71)] }],
  [49, "API", "Guardar o histórico de alterações do pedido", "store", "feature", "medium", 5, "admin", "done", { hours: 11, done: "2026-12-08T19:00", pullRequests: [pr("loja-api", 198)] }],
  [47, "BO", "Ordenar a lista de pedidos por valor", "panel", "improvement", "low", 2, "dev3", "done", { hours: 3.5, done: "2026-12-03T12:00", pullRequests: [pr("painel-front", 90)] }],
  [44, "WEB", "Criar a busca por nome do produto", "store", "feature", "high", 8, "dev3", "done", { hours: 28, done: "2026-11-20T16:00", pullRequests: [pr("loja-web", 171)] }],
  [46, "WEB", "Criar versão antiga do carrinho lateral", "store", "feature", "low", 3, "dev2", "canceled"],
  [20, "BO", "Criar a lista de pedidos do painel", "panel", "feature", "high", 8, "dev1", "done", { hours: 34, done: "2026-09-12T15:30" }],
  [21, "API", "Criar o cadastro de clientes da loja", "store", "feature", "high", 8, "dev2", "done", { hours: 41, done: "2026-09-18T15:30" }],
  [22, "WEB", "Ajustar o rodapé da página inicial", "store", "adjustment", "low", 1, "dev3", "done", { hours: 6, done: "2026-09-24T15:30" }],
  [24, "APP", "Mostrar a rota da entrega no mapa", "deliveries", "feature", "high", 13, "dev1", "done", { hours: 52, done: "2026-10-06T15:30" }],
  [25, "WEB", "Criar o carrinho de compras da loja", "store", "feature", "high", 13, "dev2", "done", { hours: 70, done: "2026-10-15T15:30" }],
  [26, "BO", "Corrigir a ordem das mensagens", "panel", "bug", "medium", 2, "dev3", "done", { hours: 19, done: "2026-10-20T15:30" }],
  [27, "API", "Calcular o frete pelo endereço", "store", "feature", "medium", 5, "admin", "done", { hours: 14, done: "2026-10-22T15:30" }],
  [30, "APP", "Avisar o entregador de pedido novo", "deliveries", "feature", "medium", 5, "dev1", "done", { hours: 11, done: "2026-11-04T15:30" }],
  [31, "WEB", "Corrigir o total do carrinho", "store", "bug", "high", 3, "dev1", "done", { hours: 2.5, done: "2026-11-09T15:30" }],
  [32, "BO", "Melhorar os filtros de clientes", "panel", "improvement", "medium", 3, "dev2", "done", { hours: 16, done: "2026-11-13T15:30" }],
  [33, "API", "Guardar as fotos dos produtos", "store", "feature", "medium", 5, "dev2", "done", { hours: 22, done: "2026-11-25T15:30" }],
  [34, "WEB", "Criar a página de perguntas da loja", "store", "feature", "low", 3, "admin", "done", { hours: 7, done: "2026-11-26T15:30" }],
];

export function createSeed(now: number): ExampleDb {
  const today = toDay(now);
  // Antes das 17h20, "hoje" do Figma ainda não aconteceu: usa o dia anterior.
  const base =
    now - startOfDay(today) >= FIGMA_TIME_MS ? today : addDays(today, -1);
  const shift = daysBetween(FIGMA_DAY, base);

  const day = (figmaDay: string) => addDays(figmaDay, shift);
  const at = (figmaTime: string) => {
    const [date, time] = figmaTime.split("T");
    const [hours, minutes] = time.split(":").map(Number);
    return new Date(
      startOfDay(day(date)) + (hours * 60 + minutes) * 60_000,
    ).toISOString();
  };

  const member = (
    key: PersonKey,
    name: string,
    level: DbPerson["level"],
    avatarUrl: string | null = null,
  ): DbPerson => ({
    id: PEOPLE_IDS[key],
    name,
    email: `${key}@exemplo.com`,
    whatsapp: null,
    avatarUrl,
    passwordMark: passwordMark(EXAMPLE_PASSWORD),
    usesGoogle: false,
    registeredAt: at("2026-09-01T09:00"),
    level,
    wasMember: true,
    preferences: { ...DEFAULT_PREFERENCES },
  });
  const candidate = (
    key: PersonKey,
    name: string,
    registered: string,
    usesGoogle: boolean,
  ): DbPerson => ({
    ...member(key, name, null),
    registeredAt: at(registered),
    usesGoogle,
    passwordMark: usesGoogle ? null : passwordMark(EXAMPLE_PASSWORD),
    wasMember: false,
  });

  const toTask = ([
    number,
    layer,
    name,
    project,
    type,
    priority,
    points,
    assignee,
    status,
    options = {},
  ]: SeedTask): DbTask => {
    const spentSeconds = (options.hours ?? 0) * 3600;
    const completedAt = options.done ? at(options.done) : null;
    const startedAt = options.started ? at(options.started) : null;
    const creatorId = PEOPLE_IDS[options.creator ?? "admin"];
    // As de número maior foram criadas mais tarde, sempre antes de começar.
    const created = Math.min(
      Date.parse(at("2026-12-01T09:00")) + (number - 42) * 13 * 3_600_000,
      completedAt
        ? Date.parse(completedAt) - spentSeconds * 1000 - 86_400_000
        : Infinity,
      startedAt ? Date.parse(startedAt) - 3_600_000 : Infinity,
    );
    const createdAt = new Date(created).toISOString();
    const event = (
      kind: DbTask["history"][number]["kind"],
      when: string,
      byId: string,
      to: string | null = null,
      note: string | null = null,
    ) => ({
      id: `${number}-${kind}-${to ?? ""}`,
      at: when,
      byId,
      kind,
      from: null,
      to,
      note,
    });

    const history = [event("created", createdAt, creatorId)];
    if (startedAt)
      history.unshift(
        event("status_changed", startedAt, PEOPLE_IDS[assignee], "Iniciada"),
      );
    if (completedAt)
      history.unshift(
        event("status_changed", completedAt, PEOPLE_IDS[assignee], "Concluída"),
      );
    if (status === "canceled")
      history.unshift(
        event("status_changed", createdAt, PEOPLE_IDS.admin, "Cancelada"),
      );
    if (options.reason)
      history.unshift(
        event("rejected", createdAt, PEOPLE_IDS.admin, null, options.reason),
      );

    return {
      number,
      name,
      layer,
      type,
      priority,
      points,
      projectId: PROJECT_IDS[project],
      version: project === "store" && number > 53 ? 2 : 1,
      assigneeId: PEOPLE_IDS[assignee],
      creatorId,
      statusId: STATUS_IDS[status],
      createdAt,
      completedAt,
      spentSeconds,
      startedAt,
      description: type === "bug" ? BUG_TEXT : FEATURE_TEXT,
      rejectionReason: options.reason ?? null,
      branchName: null,
      pullRequestUrls: options.pullRequests ?? [],
      previousTimes: [],
      history,
    };
  };

  const notification = (
    index: number,
    to: PersonKey,
    kind: ExampleDb["notifications"][number]["kind"],
    message: string,
    taskNumber: number,
    when: string,
  ) => ({
    id: id(5, index),
    toId: PEOPLE_IDS[to],
    kind,
    message,
    taskNumber,
    personId: null,
    createdAt: at(when),
    seen: false,
  });

  return {
    version: DB_VERSION,
    sessionId: PEOPLE_IDS.admin,
    people: [
      member("admin", "Admin 1", "admin"),
      member(
        "dev1",
        "Dev 1",
        "dev",
        examplePhoto("#6f9bd8", "#c98f68", "#2b1d16", "#24324a", false),
      ),
      member("dev2", "Dev 2", "dev"),
      member(
        "dev3",
        "Dev 3",
        "dev",
        examplePhoto("#c58fd0", "#f0c5a4", "#6b3a22", "#5a3566", true),
      ),
      candidate("marina", "Marina", "2026-12-15T10:00", true),
      candidate("rafael", "Rafael", "2026-12-12T10:00", false),
      candidate("joao", "João", "2026-12-11T10:00", true),
      candidate("joana", "Joana", "2026-12-10T10:00", false),
    ],
    invitations: [
      {
        id: id(6, 1),
        personId: PEOPLE_IDS.joana,
        invitedAt: at("2026-12-16T09:00"),
        invitedById: PEOPLE_IDS.admin,
      },
    ],
    clients: [
      { id: id(2, 1), name: "Cliente A", archived: false },
      { id: id(2, 2), name: "Cliente B", archived: false },
    ],
    projects: [
      {
        id: PROJECT_IDS.store,
        name: "Loja virtual",
        description:
          "Venda de produtos pelo site, com carrinho, frete e acompanhamento.",
        logoUrl: null,
        clientId: id(2, 1),
        ownerId: null,
        archived: false,
        versions: [
          { number: 1, changes: null, releasedAt: at("2026-12-14T15:00") },
          { number: 2, changes: "visual", releasedAt: null },
        ],
      },
      {
        id: PROJECT_IDS.panel,
        name: "Painel interno",
        description: "Pedidos, clientes e mensagens para a equipe.",
        logoUrl: null,
        clientId: id(2, 1),
        ownerId: null,
        archived: false,
        versions: [{ number: 1, changes: null, releasedAt: null }],
      },
      {
        id: PROJECT_IDS.deliveries,
        name: "App de entregas",
        description: "Aplicativo dos entregadores.",
        logoUrl: null,
        clientId: id(2, 2),
        ownerId: null,
        archived: false,
        versions: [{ number: 1, changes: null, releasedAt: null }],
      },
      {
        id: PROJECT_IDS.portfolio,
        name: "Meu portfólio",
        description: "Site com os meus projetos.",
        logoUrl: null,
        clientId: null,
        ownerId: PEOPLE_IDS.admin,
        archived: false,
        versions: [{ number: 1, changes: null, releasedAt: null }],
      },
    ],
    layers: ["APP", "WEB", "BO", "API", "V2"],
    statuses: [
      {
        id: STATUS_IDS.pending_approval,
        name: "Aguardando aprovação",
        color: "yellow",
        function: "pending_approval",
        fixed: true,
      },
      {
        id: STATUS_IDS.rejected,
        name: "Recusada",
        color: "red",
        function: "rejected",
        fixed: true,
      },
      {
        id: STATUS_IDS.todo,
        name: "A fazer",
        color: "gray",
        function: "todo",
        fixed: true,
      },
      {
        id: STATUS_IDS.in_progress,
        name: "Iniciada",
        color: "blue",
        function: "in_progress",
        fixed: true,
      },
      {
        id: STATUS_IDS.done,
        name: "Concluída",
        color: "green",
        function: "done",
        fixed: true,
      },
      {
        id: STATUS_IDS.canceled,
        name: "Cancelada",
        color: "brown",
        function: "canceled",
        fixed: true,
      },
    ],
    tasks: TASKS.map(toTask),
    nextNumber: Math.max(...TASKS.map(([number]) => number)) + 1,
    notifications: [
      notification(
        1,
        "admin",
        "task_awaiting_approval",
        "Dev 1 criou uma tarefa e espera sua aprovação.",
        67,
        "2026-12-16T11:00",
      ),
      notification(
        2,
        "admin",
        "task_awaiting_approval",
        "Dev 2 criou uma tarefa e espera sua aprovação.",
        68,
        "2026-12-16T13:00",
      ),
      notification(
        3,
        "dev1",
        "task_assigned",
        "Você recebeu uma tarefa nova.",
        42,
        "2026-12-15T09:00",
      ),
      notification(
        4,
        "dev1",
        "task_rejected",
        "Sua tarefa foi recusada.",
        59,
        "2026-12-16T09:30",
      ),
    ],
    streak: {
      tasks: 1,
      period: "day",
      countingDays: ["mon", "tue", "wed", "thu", "fri"],
    },
    daysOff: [
      {
        id: id(7, 1),
        personId: PEOPLE_IDS.dev3,
        reason: "Férias",
        from: day("2026-12-14"),
        to: day("2026-12-15"),
      },
      {
        id: id(7, 2),
        personId: null,
        reason: "Natal",
        from: `${today.slice(0, 4)}-12-25`,
        to: `${today.slice(0, 4)}-12-25`,
      },
      {
        id: id(7, 3),
        personId: null,
        reason: "Ano-novo",
        from: `${Number(today.slice(0, 4)) + 1}-01-01`,
        to: `${Number(today.slice(0, 4)) + 1}-01-01`,
      },
    ],
    files: {},
  };
}
