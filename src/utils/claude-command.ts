/**
 * Comando que liga o Claude Code ao Looma. `apiUrl` pode ser só o caminho, e
 * então vale o endereço do próprio site.
 */
export function claudeCommand(
  token: string,
  apiUrl: string,
  origin: string,
): string {
  const { href } = new URL(`${apiUrl.replace(/\/$/, "")}/mcp`, origin);
  return `claude mcp add --transport http --scope user looma ${href} --header "Authorization: Bearer ${token}"`;
}
