import { expect, it } from "vitest";

import { authRedirect, type SessionState } from "@/lib/auth-redirect";

it.each<[SessionState, string, string, string | null]>([
  // Sem login, só entrada e cadastro.
  ["signed-out", "/", "", "/entrar"],
  [
    "signed-out",
    "/tarefas",
    "?type=bug",
    "/entrar?voltar=%2Ftarefas%3Ftype%3Dbug",
  ],
  [
    "signed-out",
    "/configuracoes/senha",
    "",
    "/entrar?voltar=%2Fconfiguracoes%2Fsenha",
  ],
  ["signed-out", "/sem-time", "", "/entrar"],
  ["signed-out", "/entrar", "", null],
  ["signed-out", "/criar-conta", "", null],
  ["signed-out", "/", "?loginError=google", "/entrar?loginError=google"],
  // Com login, nada de entrada nem cadastro.
  ["member", "/entrar", "", "/"],
  ["member", "/criar-conta", "", "/"],
  ["member", "/entrar", "?voltar=%2Ftarefas", "/tarefas"],
  ["member", "/entrar", "?voltar=https%3A%2F%2Fexemplo.com", "/"],
  ["member", "/sem-time", "", "/"],
  ["member", "/tarefas", "", null],
  // Sem time, só a espera.
  ["no-team", "/entrar", "", "/sem-time"],
  ["no-team", "/tarefas", "", "/sem-time"],
  ["no-team", "/sem-time", "", null],
])("%s em %s%s vai para %s", (state, pathname, search, target) => {
  expect(authRedirect(state, pathname, search)).toBe(target);
});
