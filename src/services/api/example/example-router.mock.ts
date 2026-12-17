import type { ApiErrorBody, ErrorCode } from "@/types/api";

import type { DbPerson, ExampleDb } from "./example-db.mock";

/** O mesmo que o contrato responde em cada código. */
const FAILURES: Record<ErrorCode, [status: number, message: string]> = {
  MALFORMED_REQUEST: [400, "A requisição veio em um formato inválido."],
  INVALID_QUERY: [400, "Filtro, ordem ou página inválidos."],
  UNAUTHENTICATED: [401, "Entre de novo para continuar."],
  INVALID_CREDENTIALS: [401, "E-mail ou senha incorretos."],
  FORBIDDEN: [403, "Você não pode fazer isso."],
  INVALID_ORIGIN: [403, "Requisição de origem não permitida."],
  NO_TEAM: [403, "Você ainda não está em um time."],
  NOT_FOUND: [404, "Não encontramos o que você procura."],
  EMAIL_IN_USE: [409, "Já existe uma conta com esse e-mail."],
  NAME_IN_USE: [409, "Já existe um item com esse nome."],
  LAST_ADMIN: [409, "O time precisa ter pelo menos um admin."],
  REASSIGN_REQUIRED: [409, "Escolha quem recebe as tarefas pendentes."],
  ALREADY_MEMBER: [409, "Essa pessoa já está no time."],
  INVITATION_EXISTS: [409, "Essa pessoa já recebeu o convite."],
  INVITATION_CLOSED: [409, "Esse convite não vale mais."],
  HAS_HISTORY: [409, "Não dá para apagar: há histórico ligado a este item."],
  ARCHIVED: [409, "Esse projeto ou cliente está arquivado."],
  ALREADY_RELEASED: [409, "Essa versão já foi lançada."],
  INVALID_TRANSITION: [409, "Essa ação não vale no status atual da tarefa."],
  TASK_DONE: [409, "A tarefa já foi concluída."],
  PERSONAL_TASK: [409, "Isso não vale para tarefa pessoal."],
  INACTIVE_PERSON: [409, "Essa pessoa não está no time."],
  FIXED_STATUS: [409, "Os status iniciais não podem ser apagados."],
  EMAIL_NOT_REGISTERED: [
    409,
    "Essa pessoa ainda não tem cadastro. Peça para ela se cadastrar antes.",
  ],
  FILE_TOO_LARGE: [413, "O arquivo passa do tamanho permitido."],
  UNSUPPORTED_FILE: [415, "O arquivo precisa ser PNG, JPG ou WebP."],
  VALIDATION_ERROR: [422, "Confira os campos destacados."],
  INVALID_CURRENT_PASSWORD: [422, "A senha atual está incorreta."],
  INVALID_CODE: [422, "Código incorreto ou vencido."],
  RATE_LIMITED: [429, "Muitas tentativas. Espere um pouco e tente de novo."],
  INTERNAL_ERROR: [500, "Algo deu errado. Tente de novo."],
};

type Field = ApiErrorBody["error"]["fields"][number];

export class ExampleFailure extends Error {
  readonly status: number;
  readonly body: ApiErrorBody;

  constructor(code: ErrorCode, message?: string, fields: Field[] = []) {
    const [status, standard] = FAILURES[code];
    super(message ?? standard);
    this.status = status;
    this.body = {
      error: {
        code,
        message: message ?? standard,
        fields,
        requestId: "req_exemplo",
      },
    };
  }
}

/** Interrompe a requisição com um erro do contrato. */
export function fail(code: ErrorCode, message?: string): never {
  throw new ExampleFailure(code, message);
}

export function failField(field: string, code: string, message: string): never {
  throw new ExampleFailure("VALIDATION_ERROR", undefined, [
    { field, code, message },
  ]);
}

export interface ExampleRequest {
  db: ExampleDb;
  now: number;
  params: Record<string, string>;
  query: URLSearchParams;
  body: unknown;
  /** Quem está logado. Só é usado em rotas que exigem login. */
  me: DbPerson;
}

export interface ExampleReply {
  status: number;
  data?: unknown;
}

type Access = "public" | "user" | "member" | "admin";
type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface ExampleRoute {
  method: Method;
  path: string;
  access: Access;
  handler: (request: ExampleRequest) => ExampleReply;
}

export function route(
  method: Method,
  path: string,
  access: Access,
  handler: ExampleRoute["handler"],
): ExampleRoute {
  return { method, path, access, handler };
}

export const ok = (data: unknown): ExampleReply => ({ status: 200, data });
export const created = (data: unknown): ExampleReply => ({ status: 201, data });
export const noContent = (): ExampleReply => ({ status: 204 });

function matchPath(pattern: string, path: string) {
  const expected = pattern.split("/");
  const received = path.split("/");
  if (expected.length !== received.length) return null;

  const params: Record<string, string> = {};
  for (const [index, part] of expected.entries()) {
    if (part.startsWith(":"))
      params[part.slice(1)] = decodeURIComponent(received[index]);
    else if (part !== received[index]) return null;
  }
  return params;
}

export function handle(
  routes: readonly ExampleRoute[],
  request: Pick<ExampleRequest, "db" | "now" | "query" | "body"> & {
    method: string;
    path: string;
  },
): ExampleReply {
  const { method, path, ...rest } = request;

  for (const candidate of routes) {
    if (candidate.method !== method) continue;
    const params = matchPath(candidate.path, path);
    if (!params) continue;

    const me = rest.db.people.find(({ id }) => id === rest.db.sessionId);
    if (candidate.access !== "public") {
      if (!me) fail("UNAUTHENTICATED");
      if (candidate.access !== "user" && !me.level) fail("NO_TEAM");
      if (candidate.access === "admin" && me.level !== "admin")
        fail("FORBIDDEN");
    }
    return candidate.handler({ ...rest, params, me: me as DbPerson });
  }
  fail("NOT_FOUND", `O exemplo ainda não responde ${method} ${path}.`);
}
