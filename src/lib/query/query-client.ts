import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";

import { sessionKeys } from "@/hooks/session/session-query-keys";
import { ApiError, hasErrorCode } from "@/services/api/api-error";

/** Só vale repetir quando a falha pode ser passageira. */
function shouldRetry(failures: number, error: Error) {
  const temporary =
    error instanceof ApiError &&
    (error.code === "NETWORK_ERROR" || error.code === "INTERNAL_ERROR");
  return temporary && failures < 2;
}

export function createQueryClient() {
  /** Sessão vencida ou pessoa tirada do time: a proteção das telas decide de novo. */
  const checkSession = (error: Error) => {
    if (hasErrorCode(error, "UNAUTHENTICATED") || hasErrorCode(error, "NO_TEAM"))
      void client.invalidateQueries({ queryKey: sessionKeys.me });
  };

  const client = new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (query.queryKey[0] !== sessionKeys.me[0]) checkSession(error);
      },
    }),
    mutationCache: new MutationCache({ onError: checkSession }),
    defaultOptions: {
      queries: { staleTime: 30_000, retry: shouldRetry },
    },
  });
  return client;
}
