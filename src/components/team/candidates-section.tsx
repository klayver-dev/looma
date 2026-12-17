"use client";

import { LoadError } from "@/components/common/load-error";
import { PersonAvatar } from "@/components/common/person-avatar";
import { TEAM_CARD_STYLES } from "@/components/team/member-card";
import { TEAM_GRID, TeamSection } from "@/components/team/team-section";
import { Chip } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { useCandidates } from "@/hooks/team/use-team-queries";
import { cn } from "@/lib/utils";

/** Quem se cadastrou e ainda está sem time (ACE-05). */
export function CandidatesSection({ asList }: { asList: boolean }) {
  const { data, error, refetch } = useCandidates();

  return (
    <TeamSection
      title="Cadastrados sem time"
      count={data?.pagination.totalItems}
    >
      {error && !data ? (
        <LoadError error={error} onRetry={() => void refetch()} />
      ) : !data ? (
        <Skeleton className="h-24 rounded-2xl" />
      ) : !data.items.length ? (
        <EmptyState>Ninguém esperando convite.</EmptyState>
      ) : (
        <div
          className={
            asList
              ? "overflow-hidden rounded-xl border border-line bg-panel"
              : TEAM_GRID
          }
        >
          {data.items.map((candidate) => (
            <div
              key={candidate.id}
              className={
                asList
                  ? "flex items-center gap-3 border-t border-line px-3.5 py-2.5 first:border-t-0"
                  : TEAM_CARD_STYLES
              }
            >
              <span
                className={cn(
                  "flex min-w-0 items-center",
                  asList ? "flex-1 gap-3" : "gap-3.5",
                )}
              >
                <PersonAvatar
                  person={candidate}
                  muted
                  className={asList ? undefined : "size-14 text-[17px]"}
                />
                <span className="min-w-0 wrap-anywhere">
                  <strong className="block font-semibold">
                    {candidate.name}
                  </strong>
                  <span className="text-ink-soft">{candidate.email}</span>
                </span>
              </span>
              {candidate.pendingInvitationId && (
                <Chip color="blue">Convite enviado</Chip>
              )}
            </div>
          ))}
        </div>
      )}
    </TeamSection>
  );
}
