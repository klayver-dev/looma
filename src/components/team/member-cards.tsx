"use client";

import { LoadError } from "@/components/common/load-error";
import { MemberCard } from "@/components/team/member-card";
import { TEAM_GRID, TeamSection } from "@/components/team/team-section";
import { Skeleton } from "@/components/ui/skeleton";
import { useMemberStats } from "@/hooks/team/use-team-queries";
import { cn } from "@/lib/utils";
import type { Level } from "@/types/api";

const GROUPS: { level: Level; title: string }[] = [
  { level: "admin", title: "Admins" },
  { level: "dev", title: "Devs" },
];

/** Pessoas em cartões, separadas por nível (TEL-41). */
export function MemberCards({ sort }: { sort: string }) {
  const { data, error, refetch, isPlaceholderData } = useMemberStats({
    sort: [sort],
    pageSize: 100,
  });

  if (error && !data)
    return <LoadError error={error} onRetry={() => void refetch()} />;
  if (!data)
    return (
      <div role="status" aria-label="Carregando o time" className={TEAM_GRID}>
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-[218px] rounded-2xl" />
        ))}
      </div>
    );

  return (
    <div
      aria-busy={isPlaceholderData}
      className={cn("transition-opacity", isPlaceholderData && "opacity-50")}
    >
      {GROUPS.map(({ level, title }) => {
        const members = data.items.filter((member) => member.level === level);
        if (!members.length) return null;
        return (
          <TeamSection key={level} title={title} count={members.length}>
            <div className={TEAM_GRID}>
              {members.map((member) => (
                <MemberCard key={member.person.id} member={member} />
              ))}
            </div>
          </TeamSection>
        );
      })}
    </div>
  );
}
