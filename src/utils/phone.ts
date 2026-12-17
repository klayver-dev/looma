/** Escreve o telefone enquanto a pessoa digita: `(11) 90000-0000`. */
export function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length < 3) return digits;

  const area = digits.slice(0, 2);
  const number = digits.slice(2);
  // Celular tem 9 números; fixo, 8.
  const prefix = number.length > 8 ? 5 : 4;
  const rest = number.slice(prefix);
  return `(${area}) ${number.slice(0, prefix)}${rest && `-${rest}`}`;
}
