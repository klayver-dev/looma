import type { FieldValues, Path, UseFormSetError } from "react-hook-form";

import { ApiError, errorMessage } from "@/services/api/api-error";

/**
 * Leva o erro da API para os campos do formulário. O que não é de um campo fica
 * em `root`, que aparece perto do botão.
 */
export function showApiError<T extends FieldValues>(
  cause: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
) {
  const known = (cause instanceof ApiError ? cause.fields : []).filter(
    ({ field }) => (fields as readonly string[]).includes(field),
  );
  if (known.length === 0) {
    setError("root", { message: errorMessage(cause) });
    return;
  }
  for (const [index, { field, message }] of known.entries())
    setError(field as Path<T>, { message }, { shouldFocus: index === 0 });
}
