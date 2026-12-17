"use client";

import { FilterSelect } from "@/components/common/filter-select";
import { TaskSearch } from "@/components/tasks/task-search";
import { Button } from "@/components/ui/button";
import { useClients } from "@/hooks/clients/use-clients-queries";
import { useLayers } from "@/hooks/layers/use-layers-queries";
import { useProjects } from "@/hooks/projects/use-projects-queries";
import type { TaskFilterValues } from "@/hooks/tasks/use-task-filters";
import { PRIORITY_OPTIONS, TASK_TYPE_OPTIONS } from "@/utils/task-labels";

interface TaskFiltersBarProps {
  values: TaskFilterValues;
  onChange: (changes: Partial<TaskFilterValues>) => void;
  onClear: () => void;
}

/** Busca e filtros da tela Tarefas. Eles se somam (TEL-26). */
export function TaskFiltersBar({
  values,
  onChange,
  onClear,
}: TaskFiltersBarProps) {
  const clients = useClients();
  const projects = useProjects();
  const layers = useLayers();

  const projectsOfClient = projects.data?.items.filter(
    ({ client }) => !values.cliente || client?.id === values.cliente,
  );
  const canClear =
    values.busca !== "" ||
    values.cliente !== "" ||
    values.projeto !== "" ||
    values.tipo !== "" ||
    values.prioridade !== "" ||
    values.camada !== "" ||
    values.status !== "";

  return (
    <div className="mt-3.5 mb-5 flex flex-wrap gap-2">
      <TaskSearch
        className="flex-[1_1_220px]"
        value={values.busca}
        onChange={(busca) => onChange({ busca })}
      />
      <FilterSelect
        label="Cliente"
        value={values.cliente}
        options={(clients.data?.items ?? []).map(({ id, name }) => ({
          value: id,
          label: name,
        }))}
        onChange={(cliente) => {
          const project = projects.data?.items.find(
            ({ id }) => id === values.projeto,
          );
          const keeps = !cliente || project?.client?.id === cliente;
          onChange({ cliente, projeto: keeps ? values.projeto : "" });
        }}
      />
      <FilterSelect
        label="Projeto"
        value={values.projeto}
        options={(projectsOfClient ?? []).map(({ id, name }) => ({
          value: id,
          label: name,
        }))}
        onChange={(projeto) => onChange({ projeto })}
      />
      <FilterSelect
        label="Tipo"
        value={values.tipo}
        options={TASK_TYPE_OPTIONS}
        onChange={(tipo) => onChange({ tipo })}
      />
      <FilterSelect
        label="Prioridade"
        noneLabel="Todas"
        value={values.prioridade}
        options={PRIORITY_OPTIONS}
        onChange={(prioridade) => onChange({ prioridade })}
      />
      <FilterSelect
        label="Camada"
        noneLabel="Todas"
        value={values.camada}
        options={(layers.data ?? []).map(({ code }) => ({
          value: code,
          label: code,
        }))}
        onChange={(camada) => onChange({ camada })}
      />
      {canClear && (
        <Button variant="outline" onClick={onClear}>
          Limpar
        </Button>
      )}
    </div>
  );
}
