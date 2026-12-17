const OWN_FILE = /^(?:https?:\/\/[^/]+)?\/v1\/files\/([\w-]+)$/;

/**
 * ID de um arquivo guardado na própria API. Endereço de outro site devolve
 * `null`, para a tela nunca carregar imagem de fora.
 */
export function storedFileId(url: string): string | null {
  return OWN_FILE.exec(url)?.[1] ?? null;
}
