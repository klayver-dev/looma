"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Flame } from "@/components/common/flame";
import { LoadError } from "@/components/common/load-error";
import {
  SettingsActions,
  SettingsRow,
} from "@/components/settings/settings-row";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useSaveStreakSettings } from "@/hooks/settings/use-settings-mutations";
import { useStreakSettings } from "@/hooks/settings/use-settings-queries";
import { streakSchema } from "@/schemas/settings-schema";
import { errorMessage } from "@/services/api/api-error";
import type { StreakSettings } from "@/types/api";
import { plural } from "@/utils/text";
import {
  streakSettingsText,
  WEEK_DAY_OPTIONS,
  type WeekDay,
} from "@/utils/week-days";

const MAX_OPTION = 10;

const PERIOD_OPTIONS = [
  { value: "day", label: "dia" },
  { value: "week", label: "semana" },
] as const;

const sameDays = (a: readonly WeekDay[], b: readonly WeekDay[]) =>
  a.length === b.length && a.every((day) => b.includes(day));

/** Meta do foguinho, que vale para todo o time (RNK-10 e CFG-12). */
export function StreakForm() {
  const { data, error, refetch } = useStreakSettings();
  if (data) return <StreakFields saved={data} />;
  if (error)
    return (
      <div className="pt-5">
        <LoadError error={error} onRetry={() => void refetch()} />
      </div>
    );
  return <Skeleton className="mt-5 h-[270px]" />;
}

function StreakFields({ saved }: { saved: StreakSettings }) {
  const save = useSaveStreakSettings();
  // Vazio enquanto nada mudou, para acompanhar o que vem da API.
  const [draft, setDraft] = useState<StreakSettings | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const goal = draft ?? saved;
  const changed =
    goal.tasks !== saved.tasks ||
    goal.period !== saved.period ||
    !sameDays(goal.countingDays, saved.countingDays);

  const change = (part: Partial<StreakSettings>) => {
    setProblem(null);
    setDraft({ ...goal, ...part });
  };
  const toggleDay = (day: WeekDay) =>
    change({
      countingDays: WEEK_DAY_OPTIONS.map(({ value }) => value).filter(
        (value) => goal.countingDays.includes(value) !== (value === day),
      ),
    });
  const submit = () => {
    const result = streakSchema.safeParse(goal);
    if (!result.success) return setProblem(result.error.issues[0].message);
    save.mutate(result.data, {
      onSuccess: () => {
        setDraft(null);
        toast("Meta do foguinho salva.");
      },
      onError: (cause) => setProblem(errorMessage(cause)),
    });
  };

  const amounts = Array.from(
    { length: Math.max(MAX_OPTION, saved.tasks) },
    (_, index) => ({
      value: String(index + 1),
      label: plural(index + 1, "tarefa", "tarefas"),
    }),
  );

  return (
    <>
      <SettingsRow
        label="Meta"
        description="Quantas tarefas a pessoa precisa finalizar."
      >
        <div className="flex items-center gap-2.5 [&>button]:w-[180px] [&>button]:min-w-0 [&>button]:shrink">
          <Select
            aria-label="Quantidade de tarefas"
            value={String(goal.tasks)}
            options={amounts}
            onChange={(tasks) => change({ tasks: Number(tasks) })}
          />
          <span>por</span>
          <Select
            aria-label="Período"
            value={goal.period}
            options={PERIOD_OPTIONS}
            // Na meta por semana os dias somem, então voltam aos guardados.
            onChange={(period) =>
              change({ period, countingDays: saved.countingDays })
            }
          />
        </div>
      </SettingsRow>
      {goal.period === "day" && (
        <SettingsRow
          label="Dias que contam"
          description="Nos outros dias, o fogo não apaga nem aumenta."
        >
          <div className="flex gap-2 @max-[640px]:grid @max-[640px]:grid-cols-7 @max-[640px]:gap-[5px]">
            {WEEK_DAY_OPTIONS.map(({ value, label, name }) => (
              <button
                key={value}
                type="button"
                aria-label={name}
                aria-pressed={goal.countingDays.includes(value)}
                onClick={() => toggleDay(value)}
                className="min-h-10 cursor-pointer rounded-[10px] border border-line bg-panel text-ink-soft outline-none hover:border-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-light aria-pressed:border-brand aria-pressed:bg-[color-mix(in_srgb,var(--brand)_15%,var(--panel))] aria-pressed:font-semibold aria-pressed:text-ink @min-[640px]:min-w-[50px]"
              >
                {label}
              </button>
            ))}
          </div>
        </SettingsRow>
      )}
      <div className="mt-5 flex items-center gap-3 rounded-xl bg-panel-2 px-4 py-[13px]">
        <Flame />
        <p aria-live="polite">
          O fogo fica aceso para quem finalizar{" "}
          <b className="font-semibold">{streakSettingsText(goal)}</b>. Quem não
          bater a meta volta para zero.
        </p>
      </div>
      <SettingsActions error={problem}>
        <Button
          variant="outline"
          disabled={!changed || save.isPending}
          onClick={() => {
            setDraft(null);
            setProblem(null);
          }}
        >
          Cancelar
        </Button>
        <Button disabled={!changed || save.isPending} onClick={submit}>
          {save.isPending ? "Salvando..." : "Salvar alterações"}
        </Button>
      </SettingsActions>
    </>
  );
}
