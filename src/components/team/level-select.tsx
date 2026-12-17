"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Help } from "@/components/ui/help";
import { ConfirmModal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { useSession } from "@/contexts/session-context";
import { useChangeLevel } from "@/hooks/team/use-team-mutations";
import { errorMessage } from "@/services/api/api-error";
import type { Level, PersonRef } from "@/types/api";
import { LEVEL_LABELS, LEVEL_OPTIONS } from "@/utils/level-labels";

interface LevelSelectProps {
  person: PersonRef;
  level: Level;
  /** Precisa existir pelo menos um admin (PES-14). */
  isLastAdmin: boolean;
}

export function LevelSelect({ person, level, isLastAdmin }: LevelSelectProps) {
  const { me } = useSession();
  const [confirming, setConfirming] = useState(false);
  const changeLevel = useChangeLevel();

  const save = async (next: Level) => {
    await changeLevel.mutateAsync({ personId: person.id, level: next });
    toast(`${person.name} agora é ${LEVEL_LABELS[next]}.`);
  };

  return (
    <div className="flex items-center gap-2 text-ink-soft">
      Nível
      {isLastAdmin ? (
        <>
          <strong className="font-semibold text-ink">
            {LEVEL_LABELS[level]}
          </strong>
          <Help about="Nível">
            É o único admin. Para mudar, deixe outra pessoa como admin antes.
          </Help>
        </>
      ) : (
        <Select
          aria-label={`Nível de ${person.name}`}
          className="w-auto"
          value={level}
          options={LEVEL_OPTIONS}
          disabled={changeLevel.isPending}
          onChange={(next) => {
            if (next === level) return;
            if (person.id === me.id) return setConfirming(true);
            save(next).catch((error: unknown) =>
              toast.error(errorMessage(error)),
            );
          }}
        />
      )}
      <ConfirmModal
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Deixar de ser admin?"
        confirmLabel="Virar dev"
        onConfirm={() => save("dev")}
      >
        Você perde o acesso às telas de admin. Só outro admin pode devolver.
      </ConfirmModal>
    </div>
  );
}
