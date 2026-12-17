"use client";

import { useRouter } from "next/navigation";

import { PersonAvatar } from "@/components/common/person-avatar";
import { Dot } from "@/components/ui/chip";
import { ListItem } from "@/components/ui/list-item";
import { TitledPanel } from "@/components/ui/panel";
import { ROUTES } from "@/lib/routes";
import type { AdminDashboard } from "@/types/api";

/** O que cada pessoa está fazendo e os pontos dela no mês. */
export function TeamNowPanel({ team }: { team: AdminDashboard["teamNow"] }) {
  const router = useRouter();
  const ranked = [...team].sort((a, b) => b.monthPoints - a.monthPoints);

  return (
    <TitledPanel title="Time agora">
      {ranked.map(({ person, currentTasks, todo, monthPoints }) => (
        <ListItem
          key={person.id}
          leading={<PersonAvatar person={person} />}
          title={person.name}
          detail={
            <span className="flex items-center gap-1.5">
              {currentTasks.length ? (
                <>
                  <Dot color="blue" />
                  <span className="truncate">{currentTasks[0].name}</span>
                  {currentTasks.length > 1 && (
                    <span className="shrink-0">
                      e mais {currentTasks.length - 1}
                    </span>
                  )}
                </>
              ) : (
                `Nada iniciado, ${todo} a fazer`
              )}
            </span>
          }
          trailing={
            <b className="font-semibold whitespace-nowrap tabular-nums">
              {monthPoints} pts
            </b>
          }
          onClick={() => router.push(ROUTES.member(person.id))}
        />
      ))}
    </TitledPanel>
  );
}
