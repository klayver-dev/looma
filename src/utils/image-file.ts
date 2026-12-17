export const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];

/** Valor do atributo `accept` dos campos de imagem. */
export const IMAGE_ACCEPT = IMAGE_TYPES.join(",");

const MEGABYTE = 1024 * 1024;

/** Por que a foto ou logo não serve, ou `null` quando ela serve (PRJ-12). */
export function imageProblem(
  { type, size }: Pick<File, "type" | "size">,
  maxMegabytes = 2,
): string | null {
  if (!IMAGE_TYPES.includes(type)) return "Escolha uma imagem PNG, JPG ou WebP.";
  if (size > maxMegabytes * MEGABYTE)
    return `A imagem passa de ${maxMegabytes} MB.`;
  return null;
}
