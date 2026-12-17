"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { useMe } from "@/hooks/session/use-session-queries";
import { ROUTES, safeReturnPath } from "@/lib/routes";

/**
 * Tira das telas de acesso quem já entrou: para a página que a pessoa queria
 * abrir ou, sem time, para a espera.
 */
export function useLeaveAuth() {
  const router = useRouter();
  const returnPath = safeReturnPath(useSearchParams().get("voltar"));
  const { data: me } = useMe();

  useEffect(() => {
    if (me) router.replace(me.membership ? returnPath : ROUTES.noTeam);
  }, [me, returnPath, router]);
}
