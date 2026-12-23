// Gerado por `npm run api:types` a partir de `docs/api/openapi.json`. Não edite à mão.

export type ApiErrorBody = {
  error: {
    code: ErrorCode;
    /** Texto em português, pronto para exibir. Não use para decidir comportamento. */
    message: string;
    /** Vazio quando o erro não é de validação. */
    fields: {
      /** Caminho do campo, como `name`. */
      field: string;
      /** Código estável da falha, como `TOO_SHORT`. */
      code: string;
      message: string;
    }[];
    /** Identificador da requisição, para procurar no log. */
    requestId: string;
  };
};

export type Pagination = {
  /** Começa em 1. */
  page: number;
  pageSize: 10 | 25 | 50 | 100;
  totalItems: number;
  /** Zero quando a lista está vazia. */
  totalPages: number;
};

/** PES-13 */
export type Level = "admin" | "dev";

/** Feature, Melhoria, Bug e Ajuste. */
export type TaskType = "feature" | "improvement" | "bug" | "adjustment";

/** Alta, Média e Baixa. */
export type Priority = "high" | "medium" | "low";

/** Escala de SP (PTS-01). */
export type Points = 1 | 2 | 3 | 5 | 8 | 13;

/** Função fixa do status (FLX-15): Aguardando aprovação, Recusado, A fazer, Iniciado, Concluído e Cancelado. Regras usam a função, nunca o nome. */
export type StatusFunction =
  | "pending_approval"
  | "rejected"
  | "todo"
  | "in_progress"
  | "done"
  | "canceled";

/** As dez cores do protótipo. */
export type Color =
  | "gray"
  | "blue"
  | "cyan"
  | "green"
  | "yellow"
  | "orange"
  | "red"
  | "pink"
  | "purple"
  | "brown";

/** Mínimo de 6 caracteres, com letra maiúscula, número e símbolo (ACE-22). O máximo evita abuso no cálculo do hash. */
export type Password = string;

/** DDD e número, só dígitos. */
export type Whatsapp = string;

/** Sem prefixo, começa com maiúscula e não termina com ponto (TAR-01 a TAR-06). */
export type TaskName = string;

/** Markdown com os rótulos do tipo preenchidos (TAR-08, TAR-10). Em Ajuste, o texto é livre e pode ficar vazio (TAR-25). Sem HTML. Imagens usam o endereço devolvido por `POST /files/images`. */
export type Description = string;

/** Pode ser vazio (PRL-02) e ter mais de um (PRL-10). */
export type PullRequestUrls = string[];

/** Pessoa em versão curta. Não traz e-mail nem WhatsApp. */
export type PersonRef = {
  id: string;
  name: string;
  /** `null` mostra as iniciais (TEL-73). */
  avatarUrl: string | null;
};

export type Me = {
  id: string;
  name: string;
  email: string;
  whatsapp: Whatsapp | null;
  avatarUrl: string | null;
  /** `false` para quem só entra com o Google (CFG-05). */
  hasPassword: boolean;
  /** `null` para quem está sem time (ACE-03). */
  membership: {
    teamName: string;
    level: Level;
  } | null;
  preferences: Preferences;
};

/** CFG-08. Vale só para a própria pessoa. */
export type Preferences = {
  /** Padrão `dark` (CFG-07). */
  theme: "light" | "dark" | "system";
  menuCollapsed: boolean;
  tasksView: "list" | "kanban" | "cards";
  tableDensity: "default" | "compact";
};

export type ProfileInput = {
  name?: string;
  whatsapp?: Whatsapp | null;
};

export type RegisterInput = {
  name: string;
  email: string;
  password: Password;
  whatsapp?: Whatsapp | null;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type PasswordChangeInput = {
  /** Obrigatória quando `hasPassword` é `true`. */
  currentPassword?: string;
  newPassword: Password;
};

export type RecoveryInput = {
  email: string;
  channel: "email" | "whatsapp";
};

export type RecoveryVerifyInput = {
  email: string;
  code: string;
};

export type RecoveryToken = {
  /** Uso único e validade curta. Serve só para criar a nova senha. */
  resetToken: string;
  expiresAt: string;
};

export type RecoveryResetInput = {
  resetToken: string;
  newPassword: Password;
};

export type MyInvitation = {
  id: string;
  teamName: string;
  invitedAt: string;
};

export type Member = {
  id: string;
  name: string;
  avatarUrl: string | null;
  level: Level;
  /** `false` para quem saiu do time. */
  active: boolean;
};

/** TEL-48 */
export type MemberStats = {
  person: PersonRef;
  email: string;
  level: Level;
  /** Desde a primeira tarefa. */
  completedTasks: number;
  /** Desde a primeira tarefa. */
  points: number;
  pendingTasks: number;
  /** Tempo médio por tarefa. Em segundos. */
  averageSeconds: number | null;
  /** Tempo por ponto. Em segundos. */
  secondsPerPoint: number | null;
  lastDeliveryAt: string | null;
  /** Andamento do mês (TEL-49). Inteiro, arredondado para baixo. */
  monthProgress: number;
  currentTasks: TaskRef[];
};

/** TEL-50 a TEL-54. Só tarefas concluídas de projetos de cliente. */
export type MemberAnalysis = {
  person: PersonRef;
  level: Level;
  period: Period;
  completedTasks: number;
  points: number;
  bugsSolved: number;
  pendingTasks: number;
  /** Andamento do mês. Inteiro, arredondado para baixo. */
  monthProgress: number;
  /** Posição no mês atual. */
  rankingPosition: number | null;
  /** Média da pessoa. Em segundos. */
  averageSeconds: number | null;
  /** Média do time. Em segundos. */
  teamAverageSeconds: number | null;
  /** Por ponto, da pessoa. Em segundos. */
  secondsPerPoint: number | null;
  /** Por ponto, do time. Em segundos. */
  teamSecondsPerPoint: number | null;
  fastest: TaskTime | null;
  slowest: TaskTime | null;
  pointsByMonth: {
    month: string;
    points: number;
  }[];
  tasksByType: {
    type: TaskType;
    count: number;
  }[];
  tasksByProject: {
    project: ProjectRef;
    count: number;
  }[];
};

export type MemberUpdateInput = {
  level: Level;
};

export type MemberRemovalPreview = {
  /** Tarefas de cliente em A fazer, Iniciada, Aguardando aprovação ou Recusada que precisam de novo responsável. */
  pendingTasks: number;
  /** As primeiras 50. */
  items: TaskRef[];
};

export type MemberRemovalInput = {
  /** Pessoa ativa que recebe as tarefas. `null` só quando não há tarefa pendente. */
  reassignTo: string | null;
};

export type Candidate = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  registeredAt: string;
  loginMethods: ("password" | "google")[];
  /** `false` para quem já esteve em um time (ACE-19). */
  canDelete: boolean;
  pendingInvitationId: string | null;
};

export type InvitationInput = {
  email: string;
};

export type Invitation = {
  id: string;
  candidate: {
    id: string;
    name: string;
    email: string;
  };
  invitedAt: string;
  invitedBy: PersonRef;
};

export type Client = {
  id: string;
  name: string;
  status: "active" | "archived";
};

export type ClientInput = {
  name: string;
};

export type ClientUpdateInput = {
  name?: string;
  status?: "active" | "archived";
};

export type ProjectRef = {
  id: string;
  name: string;
  logoUrl: string | null;
  /** Mostra a tag Pessoal (PRJ-11). */
  personal: boolean;
};

/** `client` vem preenchido em projeto de cliente; `owner`, em projeto pessoal. */
export type Project = {
  id: string;
  name: string;
  description: string | null;
  logoUrl: string | null;
  personal: boolean;
  client: Client | null;
  owner: PersonRef | null;
  status: "active" | "archived";
  currentVersion: number;
};

export type ProjectInput = {
  name: string;
  personal: boolean;
  /** Obrigatório em projeto de cliente e `null` em pessoal (PRJ-02). */
  clientId: string | null;
  description?: string | null;
};

export type ProjectUpdateInput = {
  name?: string;
  clientId?: string;
  description?: string | null;
  status?: "active" | "archived";
};

/** TEL-43 */
export type ProjectStats = {
  project: Project;
  version: number;
  versionReleased: boolean;
  totalTasks: number;
  deliveredTasks: number;
  pendingTasks: number;
  /** Entrega da versão atual (PRJ-18). Inteiro, arredondado para baixo. */
  deliveredPercent: number;
  people: PersonRef[];
};

/** TEL-44 */
export type ProjectAnalysis = {
  project: Project;
  /** Versão filtrada. `null` para todas. */
  version: number | null;
  totalTasks: number;
  deliveredTasks: number;
  pendingTasks: number;
  /** PRJ-18. Inteiro, arredondado para baixo. */
  deliveredPercent: number;
  tasksByStatus: {
    status: Status;
    count: number;
  }[];
  /** Quem tem tarefa no projeto (PRJ-19). */
  people: {
    person: PersonRef;
    deliveredTasks: number;
    pendingTasks: number;
  }[];
};

export type Version = {
  number: number;
  changes: VersionChanges | null;
  /** Data do lançamento. */
  releasedAt: string | null;
  totalTasks: number;
  deliveredTasks: number;
  pendingTasks: number;
  /** Entrega da versão. Inteiro, arredondado para baixo. */
  deliveredPercent: number;
};

/** Só visual, só funções, ou visual e funções (PRJ-14). `null` na v1. */
export type VersionChanges = "visual" | "features" | "visual_and_features";

/** O número é o próximo da sequência (PRJ-13). */
export type VersionInput = {
  changes: VersionChanges;
};

export type Layer = {
  /** Vira o prefixo, como `[APP]`. */
  code: string;
};

export type Status = {
  id: string;
  name: string;
  color: Color;
  function: StatusFunction;
  /** `true` nos seis iniciais, que não podem ser apagados. */
  fixed: boolean;
};

export type StatusInput = {
  name: string;
  color: Color;
  /** FLX-16 */
  function: "todo" | "in_progress";
};

export type StatusUpdateInput = {
  name?: string;
  color?: Color;
};

export type TaskRef = {
  /** ID sequencial, como 42 (TAR-22). */
  number: number;
  name: string;
  layer: string | null;
};

export type TaskTime = {
  task: TaskRef;
  /** Tempo gasto. Em segundos. */
  seconds: number;
};

export type TaskListItem = {
  /** ID sequencial (TAR-22). */
  number: number;
  name: TaskName;
  /** Código da camada. */
  layer: string | null;
  type: TaskType;
  priority: Priority;
  points: Points | null;
  status: Status;
  project: ProjectRef;
  version: number;
  assignee: PersonRef;
  createdAt: string;
  completedAt: string | null;
  /** `null` quando a pessoa não pode ver o tempo (TMP-13) ou a tarefa não foi iniciada. Em segundos. */
  timeSpentSeconds: number | null;
  /** Início da contagem atual. `null` se parada ou se a pessoa não pode ver o tempo. */
  startedAt: string | null;
  /** O que quem pediu pode fazer agora (TEL-11). O servidor confere de novo em cada ação. */
  allowedActions: TaskAction[];
};

export type TaskAction =
  | "edit"
  | "delete"
  | "approve"
  | "reject"
  | "resubmit"
  | "start"
  | "finish"
  | "change_status"
  | "cancel"
  | "reopen"
  | "transfer"
  | "copy_branch"
  | "edit_pull_requests"
  | "edit_time";

export type Task = TaskListItem & {
  description: Description;
  creator: PersonRef;
  /** Motivo da recusa (APR-05). */
  rejectionReason: string | null;
  /** `null` enquanto não é aprovada (APR-04) ou se a pessoa não pode pegar a branch (BRA-10). */
  branch: {
    name: string;
    /** `git checkout -b` e o nome (BRA-13). */
    command: string;
    /** `true` depois da primeira cópia: o nome não muda mais (BRA-08). */
    saved: boolean;
  } | null;
  pullRequestUrls: PullRequestUrls;
  /** Tempo de quem passou a tarefa adiante (TMP-09). `null` para quem não é admin. */
  previousTimes:
    | {
        person: PersonRef;
        /** Tempo guardado. Em segundos. */
        seconds: number;
      }[]
    | null;
};

/** `points` é obrigatório em projeto de cliente e deve ficar de fora em pessoal (PTS-01). */
export type TaskInput = {
  name: TaskName;
  /** Código de `GET /layers`. */
  layer?: string | null;
  type: TaskType;
  description: Description;
  projectId: string;
  /** Sem valor, usa a mais recente (PRJ-15). */
  version?: number;
  points?: Points | null;
  priority?: Priority;
  /** Sem valor, é quem cria (PES-07). */
  assigneeId?: string;
};

/** Responsável, status, tempo e PRs têm endpoints próprios. Depois de criada, só o admin muda `points` (PTS-10). */
export type TaskUpdateInput = {
  name?: TaskName;
  layer?: string | null;
  type?: TaskType;
  description?: Description;
  projectId?: string;
  version?: number;
  points?: Points;
  priority?: Priority;
};

export type RejectInput = {
  reason: string;
};

export type StatusChangeInput = {
  statusId: string;
};

export type TransferInput = {
  assigneeId: string;
};

export type FinishInput = {
  pullRequestUrls: PullRequestUrls;
};

/** Alimenta o modal de finalização (TEL-21, TEL-22). */
export type FinishResult = {
  task: Task;
  /** Tempo gasto. `null` se a pessoa não pode ver. Em segundos. */
  timeSpentSeconds: number | null;
  /** `null` em tarefa pessoal. */
  pointsEarned: number | null;
};

export type PullRequestsInput = {
  pullRequestUrls: PullRequestUrls;
};

export type TimeInput = {
  /** Novo tempo total. Em segundos. */
  seconds: number;
};

/** FLX-06, APR-09, PES-17, PTS-11 e TMP-14. Evento de tempo só aparece para quem pode ver o tempo. */
export type HistoryEvent = {
  id: string;
  at: string;
  by: PersonRef;
  kind:
    | "created"
    | "edited"
    | "approved"
    | "rejected"
    | "resubmitted"
    | "status_changed"
    | "transferred"
    | "points_changed"
    | "time_changed"
    | "pull_requests_changed";
  /** Valor antigo, em texto. */
  from: string | null;
  /** Valor novo, em texto. */
  to: string | null;
  /** Motivo da recusa, quando houver. */
  note: string | null;
};

export type StatusCount = {
  status: Status;
  count: number;
};

export type NextNumber = {
  /** Número provável. Só é garantido depois de criar (BRA-15). */
  number: number;
};

export type UploadedFile = {
  id: string;
  /** Endereço da própria API. Exige sessão e acesso ao conteúdo. */
  url: string;
};

/** TEL-27, TEL-69 */
export type Delivery = {
  task: TaskRef;
  project: ProjectRef;
  type: TaskType;
  points: Points | null;
  finishedBy: PersonRef;
  finishedAt: string;
  pullRequestUrls: PullRequestUrls;
};

export type DeliveryDay = {
  day: string;
  count: number;
};

export type Period = {
  /** `null` para desde o início. */
  from: string | null;
  /** Último dia, incluído. */
  to: string;
};

export type RankingEntry = {
  /** Empate divide a posição (RNK-03). */
  position: number;
  person: PersonRef;
  points: number;
  completedTasks: number;
  /** Dias ou semanas seguidos com a meta feita (RNK-07). */
  streak: number;
};

export type Ranking = {
  period: Period;
  /** Já na ordem de exibição (RNK-09). Traz o time todo, sem paginação, porque o tamanho é o do time. */
  entries: RankingEntry[];
  /** Dados de quem está logado (TEL-66). */
  me: {
    streakGoal: StreakGoal;
    /** Pontos que faltam para o 1º lugar. */
    pointsToFirst: number;
    /** De segunda a domingo. */
    week: StreakDay[];
  };
};

export type StreakDay = {
  day: string;
  deliveries: number;
  /** `false` em folga ou dia que não conta. */
  counts: boolean;
  goalMet: boolean;
};

export type PointsSummary = {
  period: Period;
  /** Pontos entregues no período. */
  delivered: number;
  /** Pontos pendentes agora. */
  pending: number;
  /** Média das últimas 4 semanas completas. */
  velocity: number;
  deliveredByType: {
    type: TaskType;
    points: number;
  }[];
};

/** TEL-57 a TEL-61. Tempos paralelos se sobrepõem, então a soma não representa horas trabalhadas. */
export type TimeSummary = {
  period: Period;
  completedTasks: number;
  /** Tempo médio por tarefa. Em segundos. */
  averageSeconds: number | null;
  /** Tempo por ponto. Em segundos. */
  secondsPerPoint: number | null;
  /** Média da semana. Em segundos. */
  weekAverageSeconds: number | null;
  /** Média do mês. Em segundos. */
  monthAverageSeconds: number | null;
  /** `null` para dev (TEL-61). */
  byPerson:
    | {
        /** ID ou código do grupo. */
        id: string;
        /** Nome para exibição. */
        label: string;
        completedTasks: number;
        /** Média. Em segundos. */
        averageSeconds: number;
      }[]
    | null;
  byPoints: {
    /** ID ou código do grupo. */
    id: string;
    /** Nome para exibição. */
    label: string;
    completedTasks: number;
    /** Média. Em segundos. */
    averageSeconds: number;
  }[];
  byType: {
    /** ID ou código do grupo. */
    id: string;
    /** Nome para exibição. */
    label: string;
    completedTasks: number;
    /** Média. Em segundos. */
    averageSeconds: number;
  }[];
  byProject: {
    /** ID ou código do grupo. */
    id: string;
    /** Nome para exibição. */
    label: string;
    completedTasks: number;
    /** Média. Em segundos. */
    averageSeconds: number;
  }[];
  secondsPerPointByMonth: {
    month: string;
    /** Por ponto. Em segundos. */
    seconds: number | null;
  }[];
  slowest: TaskTime[];
  fastest: TaskTime[];
  running: RunningTask[];
};

export type RunningTask = {
  task: TaskRef;
  assignee: PersonRef;
  points: Points | null;
  startedAt: string;
  /** Tempo até agora. Em segundos. */
  seconds: number;
  /** Passou da média do mesmo SP (TEL-60). */
  overAverage: boolean;
};

export type TimeRow = {
  task: TaskRef;
  assignee: PersonRef;
  project: ProjectRef;
  type: TaskType;
  points: Points;
  completedAt: string;
  /** Tempo gasto. Em segundos. */
  seconds: number;
  /** Por ponto. Em segundos. */
  secondsPerPoint: number;
  /** Diferença para a média do mesmo SP. `null` sem base para comparar. */
  versusAveragePercent: number | null;
};

/** TEL-80, TEL-84 */
export type AttentionItem = {
  reason:
    | "awaiting_approval"
    | "rejected"
    | "high_priority_bug"
    | "over_average_time";
  task: TaskRef;
  assignee: PersonRef;
};

export type Comparison = {
  /** Mês atual até agora. */
  current: number;
  /** Mês passado, até o mesmo dia. */
  previous: number;
};

export type DashboardCommon = {
  deliveries: Comparison;
  points: Comparison;
  inProgress: number;
  todo: number;
  attention: AttentionItem[];
  /** Últimas 8 semanas. */
  deliveriesByWeek: {
    /** Segunda-feira. */
    weekStart: string;
    count: number;
  }[];
};

export type AdminDashboard = DashboardCommon & {
  scope: "team";
  awaitingApproval: number;
  teamNow: {
    person: PersonRef;
    currentTasks: TaskRef[];
    todo: number;
    monthPoints: number;
  }[];
  projects: {
    project: ProjectRef;
    /** Entrega. Inteiro, arredondado para baixo. */
    deliveredPercent: number;
    pendingTasks: number;
  }[];
};

export type DevDashboard = DashboardCommon & {
  scope: "own";
  /** `null` sem pontos no mês. */
  rankingPosition: number | null;
  rankingSize: number;
  /** Até 5. */
  nextTasks: TaskListItem[];
  streak: number;
  streakGoal: StreakGoal;
  streakGoalMetNow: boolean;
};

export type AppNotification = {
  id: string;
  kind:
    | "task_assigned"
    | "task_approved"
    | "task_rejected"
    | "task_awaiting_approval"
    | "invitation_accepted"
    | "invitation_declined";
  /** Pronta para exibir. */
  message: string;
  task: TaskRef | null;
  person: PersonRef | null;
  createdAt: string;
  seen: boolean;
};

export type SeenInput = {
  /** Marca como vistos os avisos criados até este momento. Evita marcar um que chegou depois de a lista abrir. */
  until: string;
};

export type UnseenCount = {
  count: number;
};

/** RNK-10 */
export type StreakSettings = {
  /** Tarefas para bater a meta. */
  tasks: number;
  period: "day" | "week";
  /** Padrão de segunda a sexta (RNK-12). */
  countingDays: ("mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun")[];
};

/** Meta atual, para exibir a explicação do foguinho a todos (RNK-11). Só o admin muda. */
export type StreakGoal = {
  tasks: number;
  period: "day" | "week";
};

/** `person` em `null` é feriado do time todo; preenchido, férias da pessoa. */
export type DayOff = {
  id: string;
  person: PersonRef | null;
  reason: string;
  from: string;
  /** Último dia, incluído. */
  to: string;
};

export type DayOffInput = {
  personId: string | null;
  reason: string;
  from: string;
  to: string;
};

/** Código estável. O frontend decide por ele. */
export type ErrorCode =
  | "MALFORMED_REQUEST"
  | "INVALID_QUERY"
  | "UNAUTHENTICATED"
  | "INVALID_CREDENTIALS"
  | "FORBIDDEN"
  | "INVALID_ORIGIN"
  | "NO_TEAM"
  | "NOT_FOUND"
  | "EMAIL_IN_USE"
  | "NAME_IN_USE"
  | "LAST_ADMIN"
  | "REASSIGN_REQUIRED"
  | "ALREADY_MEMBER"
  | "INVITATION_EXISTS"
  | "INVITATION_CLOSED"
  | "HAS_HISTORY"
  | "ARCHIVED"
  | "ALREADY_RELEASED"
  | "INVALID_TRANSITION"
  | "TASK_DONE"
  | "PERSONAL_TASK"
  | "INACTIVE_PERSON"
  | "FIXED_STATUS"
  | "EMAIL_NOT_REGISTERED"
  | "FILE_TOO_LARGE"
  | "UNSUPPORTED_FILE"
  | "VALIDATION_ERROR"
  | "INVALID_CURRENT_PASSWORD"
  | "INVALID_CODE"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";

/** Chave pessoal para o Claude usar o Looma. O valor dela nunca volta. */
export type AccessKey = {
  id: string;
  /** Como a pessoa chamou a chave. */
  name: string;
  createdAt: string;
  /** `null` quando nunca foi usada. */
  lastUsedAt: string | null;
};

export type AccessKeyInput = {
  name: string;
};

/** Resposta da criação, a única que mostra a chave. */
export type NewAccessKey = {
  id: string;
  /** Como a pessoa chamou a chave. */
  name: string;
  createdAt: string;
  /** `null` quando nunca foi usada. */
  lastUsedAt: string | null;
  /** Mostrar uma vez e não guardar. */
  token: string;
};
