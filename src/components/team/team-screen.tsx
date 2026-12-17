"use client";

import { LayoutGridIcon, TableIcon } from "lucide-react";

import { CandidatesSection } from "@/components/team/candidates-section";
import { MemberCards } from "@/components/team/member-cards";
import { MemberTable } from "@/components/team/member-table";
import { Segmented } from "@/components/ui/segmented";
import { Select } from "@/components/ui/select";
import { useUrlState } from "@/hooks/use-url-state";

const VIEWS = [
  { value: "cartoes", label: "Cartões", icon: LayoutGridIcon },
  { value: "tabela", label: "Tabela", icon: TableIcon },
] as const;

const SORTS = [
  { value: "name", label: "Nome" },
  { value: "-points", label: "Mais pontos" },
  { value: "-completedTasks", label: "Mais tarefas feitas" },
  { value: "lastDeliveryAt", label: "Mais tempo sem entregar" },
] as const;

/** Pessoas do time e quem ainda espera um convite. */
export function TeamScreen() {
  const [params, update] = useUrlState();
  const isTable = params.get("ver") === "tabela";
  const sort =
    SORTS.find(({ value }) => value === params.get("ordem"))?.value ?? "name";

  return (
    <>
      <div className="mb-[18px] flex flex-wrap items-center justify-between gap-3">
        {isTable ? (
          <span />
        ) : (
          <div className="flex items-center gap-2 text-ink-soft">
            Ordenar por
            <Select
              aria-label="Ordenar por"
              className="w-auto"
              value={sort}
              options={SORTS}
              onChange={(ordem) =>
                update({ ordem: ordem === "name" ? null : ordem })
              }
            />
          </div>
        )}
        <Segmented
          label="Como ver o time"
          value={isTable ? "tabela" : "cartoes"}
          options={VIEWS}
          onChange={(ver) =>
            update({ ver: ver === "tabela" ? ver : null, ordem: null })
          }
          compact
        />
      </div>
      {isTable ? <MemberTable /> : <MemberCards sort={sort} />}
      <CandidatesSection asList={isTable} />
    </>
  );
}
