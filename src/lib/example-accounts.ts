/**
 * Contas que existem só nos dados de exemplo, para ver o Looma como admin, como
 * dev ou sem time. Com o endereço da API configurado, nada disso aparece.
 */
export const EXAMPLE_PASSWORD = "Looma@1";

export const EXAMPLE_ACCOUNTS = [
  { label: "Admin 1", detail: "Admin", email: "admin@exemplo.com" },
  { label: "Dev 1", detail: "Dev", email: "dev1@exemplo.com" },
  { label: "Joana", detail: "Sem time", email: "joana@exemplo.com" },
] as const;
