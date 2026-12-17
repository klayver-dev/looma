import { isAxiosError } from "axios";

import type { ApiErrorBody, ErrorCode } from "@/types/api";

type ApiErrorCode = ErrorCode | "NETWORK_ERROR";

/** Erro da API no formato do contrato. A tela decide pelo `code`. */
export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly fields: ApiErrorBody["error"]["fields"];

  constructor(
    code: ApiErrorCode,
    message: string,
    fields: ApiErrorBody["error"]["fields"] = [],
  ) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.fields = fields;
  }
}

function isErrorBody(data: unknown): data is ApiErrorBody {
  return (
    typeof data === "object" &&
    data !== null &&
    "error" in data &&
    typeof data.error === "object" &&
    data.error !== null &&
    "code" in data.error
  );
}

export function toApiError(cause: unknown): unknown {
  if (!isAxiosError(cause)) return cause;

  const body: unknown = cause.response?.data;
  if (isErrorBody(body)) {
    const { code, message, fields } = body.error;
    return new ApiError(code, message, fields);
  }
  if (cause.response)
    return new ApiError("INTERNAL_ERROR", "Algo deu errado. Tente de novo.");
  return new ApiError(
    "NETWORK_ERROR",
    "Não deu para falar com o Looma. Confira a conexão e tente de novo.",
  );
}

export function hasErrorCode(cause: unknown, code: ApiErrorCode): boolean {
  return cause instanceof ApiError && cause.code === code;
}

/** Texto pronto para mostrar, seja qual for o erro. */
export function errorMessage(cause: unknown): string {
  return cause instanceof ApiError
    ? cause.message
    : "Algo deu errado. Tente de novo.";
}
