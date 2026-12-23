import { ROUTES, safeReturnPath } from "@/lib/routes";

/** O que a API respondeu sobre a sessão. */
export type SessionState = "signed-out" | "no-team" | "member";

const AUTH_PATHS: readonly string[] = [
  ROUTES.login,
  ROUTES.register,
  ROUTES.recovery,
];

/**
 * Para onde levar quem abriu um endereço que não é para ela, ou `null` se pode
 * ficar. Quem entrou não vê login nem cadastro, e quem não entrou só vê isso
 * (ACE-29).
 */
export function authRedirect(
  state: SessionState,
  pathname: string,
  search: string,
): string | null {
  const onAuthPath = AUTH_PATHS.includes(pathname);

  if (state === "signed-out") {
    if (onAuthPath) return null;
    // O Google devolve a falha no endereço inicial, e quem mostra é a entrada.
    if (new URLSearchParams(search).has("loginError"))
      return `${ROUTES.login}${search}`;
    const path = `${pathname}${search}`;
    return path === ROUTES.dashboard || pathname === ROUTES.noTeam
      ? ROUTES.login
      : `${ROUTES.login}?voltar=${encodeURIComponent(path)}`;
  }
  if (state === "no-team")
    return pathname === ROUTES.noTeam ? null : ROUTES.noTeam;
  if (onAuthPath)
    return safeReturnPath(new URLSearchParams(search).get("voltar"));
  return pathname === ROUTES.noTeam ? ROUTES.dashboard : null;
}
