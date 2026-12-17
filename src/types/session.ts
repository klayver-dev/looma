import type { Level, Me } from "@/types/api";

/** Pessoa logada que já está no time. */
export type MemberMe = Me & {
  membership: { teamName: string; level: Level };
};
