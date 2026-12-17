/** Endereço da API, com a versão, como `https://api.exemplo.com/v1`. */
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

/** Sem o endereço da API, o Looma usa os dados de exemplo. */
export const USES_EXAMPLE_DATA = API_URL === "";
