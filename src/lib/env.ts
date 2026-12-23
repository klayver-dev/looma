/**
 * Endereço da API, com a versão, como `https://api.exemplo.com/v1`. Sem ele,
 * a API é procurada no mesmo endereço do site.
 */
export const API_URL = process.env.NEXT_PUBLIC_API_URL || "/v1";

/** Endereço da API para o servidor do site. O navegador nunca usa. */
export const API_INTERNAL_URL =
  process.env.API_INTERNAL_URL || "http://localhost:4000";
