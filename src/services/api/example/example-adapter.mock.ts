import {
  AxiosError,
  AxiosHeaders,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";

import { getDb, saveDb } from "./example-db.mock";
import { readUpload } from "./example-files.mock";
import { ExampleFailure, handle } from "./example-router.mock";
import { EXAMPLE_ROUTES } from "./example-routes.mock";

/** Tempo de espera parecido com o de uma API de verdade. */
const DELAY_MS = 220;

async function readBody(data: unknown): Promise<unknown> {
  if (data instanceof FormData) return readUpload(data);
  if (typeof data !== "string") return data;
  return data === "" ? undefined : JSON.parse(data);
}

function toQuery(params: unknown): URLSearchParams {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params ?? {}))
    for (const item of [value].flat())
      if (item !== undefined && item !== null) query.append(key, String(item));
  return query;
}

/** Arquivos e planilhas chegam como `Blob` quando a tela pede. */
async function toPayload(data: unknown, responseType?: string) {
  if (responseType === "blob" && typeof data === "string")
    return data.startsWith("data:")
      ? (await fetch(data)).blob()
      : new Blob([data], { type: "text/csv;charset=utf-8" });
  // Uma cópia, para a tela nunca mexer direto na base.
  return data === undefined ? "" : structuredClone(data);
}

/** Responde no lugar da API, com os dados guardados no navegador. */
export async function exampleAdapter(
  config: InternalAxiosRequestConfig,
): Promise<AxiosResponse> {
  const body = await readBody(config.data);
  await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
  if (config.signal?.aborted)
    throw new AxiosError("canceled", AxiosError.ERR_CANCELED, config);

  const reply = (status: number, data: unknown): AxiosResponse => ({
    data,
    status,
    statusText: "",
    headers: new AxiosHeaders(),
    config,
  });

  try {
    const { status, data } = handle(EXAMPLE_ROUTES, {
      method: (config.method ?? "get").toUpperCase(),
      path: config.url ?? "",
      db: getDb(),
      now: Date.now(),
      query: toQuery(config.params),
      body,
    });
    if (config.method !== "get") saveDb();
    return reply(status, await toPayload(data, config.responseType));
  } catch (cause) {
    if (!(cause instanceof ExampleFailure)) throw cause;
    throw new AxiosError(
      cause.message,
      AxiosError.ERR_BAD_REQUEST,
      config,
      undefined,
      reply(cause.status, cause.body),
    );
  }
}
