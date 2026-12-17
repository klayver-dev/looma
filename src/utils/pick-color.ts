/** Escolhe sempre a mesma cor para o mesmo texto. */
export function pickColor(key: string, colors: readonly string[]): string {
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return colors[hash % colors.length];
}
