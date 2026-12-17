/** Endereços das telas, num lugar só. */
export const ROUTES = {
  dashboard: "/",
  tasks: "/tarefas",
  pullRequests: "/prs",
  ranking: "/ranking",
  time: "/tempo",
  team: "/time",
  member: (personId: string) => `/time/${personId}`,
  projects: "/projetos",
  project: (projectId: string) => `/projetos/${projectId}`,
  settings: "/configuracoes",
  settingsPassword: "/configuracoes/senha",
  settingsAppearance: "/configuracoes/aparencia",
  settingsInstall: "/configuracoes/instalar",
  settingsStreak: "/configuracoes/foguinho",
  settingsStatuses: "/configuracoes/status",
  settingsIntegrations: "/configuracoes/integracoes",
  login: "/entrar",
  register: "/criar-conta",
  recovery: "/recuperar-senha",
  noTeam: "/sem-time",
} as const;

/**
 * Para onde ir depois de entrar. Só aceita endereço do próprio Looma, para um
 * link não levar a pessoa a outro site.
 */
export function safeReturnPath(path: string | null): string {
  const isInternal = path !== null && /^\/(?![/\\])/.test(path);
  return isInternal ? path : ROUTES.dashboard;
}
