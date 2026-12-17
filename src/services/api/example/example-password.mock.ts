/**
 * Marca curta de uma senha, só para comparar nos dados de exemplo.
 * Não é proteção de verdade: serve para nunca guardar no navegador o que a
 * pessoa digitou. A API de verdade usa Argon2id.
 */
export function passwordMark(password: string): string {
  let hash = 0x811c9dc5;
  for (const char of password)
    hash = Math.imul(hash ^ char.codePointAt(0)!, 0x01000193) >>> 0;
  return hash.toString(16);
}
