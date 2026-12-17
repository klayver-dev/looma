"use client";

import { createContext, use } from "react";

import type { MemberMe } from "@/types/session";

const SessionContext = createContext<MemberMe | null>(null);

export function SessionProvider({
  me,
  children,
}: {
  me: MemberMe;
  children: React.ReactNode;
}) {
  return <SessionContext value={me}>{children}</SessionContext>;
}

/** Pessoa logada, dentro das telas do time. */
export function useSession() {
  const me = use(SessionContext);
  if (!me) throw new Error("useSession precisa das telas do time.");
  return { me, isAdmin: me.membership.level === "admin" };
}
