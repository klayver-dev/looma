"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import { DescriptionField } from "@/components/tasks/description-field";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormError } from "@/components/ui/form-error";
import { Help } from "@/components/ui/help";
import { Input } from "@/components/ui/input";
import { ModalActions, ModalBody } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { useSession } from "@/contexts/session-context";
import { useLayers } from "@/hooks/layers/use-layers-queries";
import { useProjects } from "@/hooks/projects/use-projects-queries";
import { useNeedsApproval } from "@/hooks/statuses/use-needs-approval";
import { useOpenTask } from "@/hooks/tasks/use-open-task";
import { useCreateTask, useUpdateTask } from "@/hooks/tasks/use-task-mutations";
import { useNextNumber } from "@/hooks/tasks/use-tasks-queries";
import { useMembers } from "@/hooks/team/use-team-queries";
import { showApiError } from "@/lib/form-errors";
import { cn } from "@/lib/utils";
import { POINTS, taskFormSchema } from "@/schemas/task-schema";
import type { Task } from "@/types/api";
import { branchCommand, branchName } from "@/utils/branch";
import { changeTemplate, descriptionTemplate } from "@/utils/task-description";
import {
  POINTS_HELP,
  POINTS_OPTIONS,
  PRIORITY_OPTIONS,
  TASK_TYPE_OPTIONS,
} from "@/utils/task-labels";

type Schema = ReturnType<typeof taskFormSchema>;

const NO_LAYER = "none";
const FIELDS = [
  "name",
  "layer",
  "type",
  "description",
  "projectId",
  "version",
  "points",
  "priority",
  "assigneeId",
] as const;

interface TaskFormProps {
  /** Com uma tarefa, o formulário edita. */
  task?: Task;
  /** Projeto já escolhido, como na página dele. */
  projectId?: string;
  onClose: () => void;
}

/** Formulário de criar e de editar tarefa. */
export function TaskForm({ task, projectId = "", onClose }: TaskFormProps) {
  const { me, isAdmin } = useSession();
  const projects = useProjects({ status: "active" });
  const layers = useLayers();
  const members = useMembers(true);
  const nextNumber = useNextNumber(!task);
  const create = useCreateTask();
  const update = useUpdateTask(task?.number ?? 0);
  const { setOpenTask } = useOpenTask();
  const waitsApproval = useNeedsApproval() && !isAdmin;
  const [uploading, setUploading] = useState(false);

  const items = projects.data?.items;
  const schema = useMemo(
    () =>
      taskFormSchema(
        (id) => !task && !items?.find((item) => item.id === id)?.personal,
      ),
    [items, task],
  );
  const {
    register,
    control: form,
    handleSubmit,
    setError,
    setValue,
    getValues,
    clearErrors,
    formState: { errors, dirtyFields },
  } = useForm<z.input<Schema>, unknown, z.output<Schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: task?.name ?? "",
      layer: task?.layer ?? null,
      type: task?.type ?? "feature",
      description: task?.description ?? descriptionTemplate("feature"),
      projectId: task?.project.id ?? projectId,
      version: task?.version,
      points: task?.points ?? null,
      priority: task?.priority ?? "medium",
      assigneeId: task?.assignee.id ?? me.id,
    },
  });
  // Com um projeto só, não há o que escolher.
  const onlyProject = items?.length === 1 ? items[0].id : null;
  useEffect(() => {
    if (onlyProject && !getValues("projectId"))
      setValue("projectId", onlyProject);
  }, [onlyProject, getValues, setValue]);

  const [name, layer, chosenId, version, points, type] = useWatch({
    control: form,
    name: ["name", "layer", "projectId", "version", "points", "type"],
  });

  const project = items?.find(({ id }) => id === chosenId);
  // Pessoal e de cliente têm regras diferentes, então a edição não mistura.
  const options = (items ?? [])
    .filter(({ personal }) => !task || personal === task.project.personal)
    .map(({ id, name: label }) => ({ value: id, label }));
  // O projeto arquivado sai da lista, mas continua sendo o da tarefa.
  if (task && !options.some(({ value }) => value === task.project.id))
    options.unshift({ value: task.project.id, label: task.project.name });

  const personal = project?.personal ?? task?.project.personal ?? false;
  const currentVersion = project?.currentVersion ?? task?.version ?? 1;
  const canChangePoints =
    !personal && (!task || (isAdmin && task.status.function !== "done"));

  const command = task?.branch?.saved
    ? task.branch.command
    : name.trim() &&
      branchCommand(
        branchName({
          layer: layer ?? null,
          name,
          number: task?.number ?? nextNumber.data?.number ?? 0,
        }),
      );

  const submit = handleSubmit((input) => {
    const onError = (error: unknown) => showApiError(error, setError, FIELDS);
    if (task) {
      // Só o que mudou, porque alguns campos têm permissão própria.
      const changes = Object.fromEntries(
        FIELDS.filter((field) => dirtyFields[field]).map((field) => [
          field,
          input[field],
        ]),
      );
      if (!Object.keys(changes).length) return onClose();
      update.mutate(changes, {
        onError,
        onSuccess: () => {
          onClose();
          toast("Tarefa salva.");
        },
      });
      return;
    }
    create.mutate(
      {
        ...input,
        points: personal ? undefined : input.points,
        assigneeId: personal ? undefined : input.assigneeId,
      },
      {
        onError,
        onSuccess: ({ number }) => {
          onClose();
          toast(
            waitsApproval
              ? `Tarefa #${number} enviada para aprovação.`
              : `Tarefa #${number} criada.`,
            { action: { label: "Abrir", onClick: () => setOpenTask(number) } },
          );
        },
      },
    );
  });
  const pending = create.isPending || update.isPending;
  const submitLabel = task
    ? "Salvar"
    : waitsApproval
      ? "Enviar para aprovação"
      : "Criar tarefa";

  return (
    <ModalBody>
      <form noValidate onSubmit={submit} className="flex flex-col gap-3.5">
        <Field
          label="Tarefa"
          hint="15 a 80 caracteres, começa com maiúscula e sem ponto final."
          error={errors.name?.message}
        >
          {(control) => (
            <Input
              {...control}
              {...register("name")}
              maxLength={80}
              placeholder="Nome da tarefa"
              autoComplete="off"
            />
          )}
        </Field>

        <div className="flex flex-col gap-[5px]">
          <span className="text-[13px] font-medium">Branch</span>
          <code
            className={cn(
              "block rounded-[10px] bg-panel-2 px-[13px] py-[11px] text-[13px] leading-normal wrap-anywhere",
              command ? "font-mono" : "font-sans text-ink-soft",
            )}
          >
            {command || "Escreva o nome da tarefa para ver a branch."}
          </code>
          <p className="text-xs text-ink-soft">
            {task?.branch?.saved
              ? "A branch já foi copiada, então o nome dela não muda mais."
              : "O número no fim é o ID da tarefa."}
          </p>
        </div>

        <div className="grid gap-x-3.5 gap-y-3.5 sm:grid-cols-2">
          <Controller
            control={form}
            name="projectId"
            render={({ field }) => (
              <Field label="Projeto" error={errors.projectId?.message}>
                {(control) => (
                  <Select
                    {...control}
                    value={field.value}
                    options={options}
                    onChange={(id) => {
                      field.onChange(id);
                      // PRJ-15: sem escolha, vale a versão mais recente.
                      setValue("version", undefined, { shouldDirty: true });
                    }}
                  />
                )}
              </Field>
            )}
          />
          {currentVersion > 1 && (
            <Controller
              control={form}
              name="version"
              render={({ field }) => (
                <Field label="Versão" error={errors.version?.message}>
                  {(control) => (
                    <Select
                      {...control}
                      value={String(version ?? currentVersion)}
                      options={Array.from(
                        { length: currentVersion },
                        (_, index) => {
                          const number = currentVersion - index;
                          return {
                            value: String(number),
                            label: `v${number}`,
                          };
                        },
                      )}
                      onChange={(next) => field.onChange(Number(next))}
                    />
                  )}
                </Field>
              )}
            />
          )}
          <Controller
            control={form}
            name="layer"
            render={({ field }) => (
              <Field label="Camada (opcional)" error={errors.layer?.message}>
                {(control) => (
                  <Select
                    {...control}
                    value={field.value ?? NO_LAYER}
                    options={[
                      { value: NO_LAYER, label: "Nenhuma" },
                      ...(layers.data ?? []).map(({ code }) => ({
                        value: code,
                        label: `[${code}]`,
                      })),
                    ]}
                    onChange={(next) =>
                      field.onChange(next === NO_LAYER ? null : next)
                    }
                  />
                )}
              </Field>
            )}
          />
          <Controller
            control={form}
            name="type"
            render={({ field }) => (
              <Field label="Tipo" error={errors.type?.message}>
                {(control) => (
                  <Select
                    {...control}
                    value={field.value}
                    options={TASK_TYPE_OPTIONS}
                    onChange={(next) => {
                      const { description } = getValues();
                      setValue(
                        "description",
                        changeTemplate(description, field.value, next),
                        { shouldDirty: true },
                      );
                      clearErrors("description");
                      field.onChange(next);
                    }}
                  />
                )}
              </Field>
            )}
          />
          <Controller
            control={form}
            name="priority"
            render={({ field }) => (
              <Field label="Prioridade" error={errors.priority?.message}>
                {(control) => (
                  <Select
                    {...control}
                    value={field.value ?? "medium"}
                    options={PRIORITY_OPTIONS}
                    onChange={field.onChange}
                  />
                )}
              </Field>
            )}
          />
          {!task && !personal && (
            <Controller
              control={form}
              name="assigneeId"
              render={({ field }) => (
                <Field label="Responsável" error={errors.assigneeId?.message}>
                  {(control) => (
                    <Select
                      {...control}
                      value={field.value ?? ""}
                      options={(members.data ?? []).map((person) => ({
                        value: person.id,
                        label: person.name,
                      }))}
                      onChange={field.onChange}
                    />
                  )}
                </Field>
              )}
            />
          )}
          {canChangePoints && (
            <Controller
              control={form}
              name="points"
              render={({ field }) => (
                <Field
                  label={
                    <span className="inline-flex items-center gap-1.5">
                      SP
                      <Help about="SP">{POINTS_HELP}</Help>
                    </span>
                  }
                  hint={
                    // PTS-08
                    points === 13
                      ? "É uma tarefa grande. Vale a pena dividir em outras menores."
                      : undefined
                  }
                  error={errors.points?.message}
                >
                  {(control) => (
                    <Select
                      {...control}
                      value={field.value ? String(field.value) : ""}
                      options={POINTS_OPTIONS}
                      placeholder="Selecione a estimativa"
                      onChange={(next) =>
                        field.onChange(
                          POINTS.find((item) => String(item) === next),
                        )
                      }
                    />
                  )}
                </Field>
              )}
            />
          )}
        </div>

        <Controller
          control={form}
          name="description"
          render={({ field }) => (
            <DescriptionField
              type={type}
              value={field.value}
              onChange={field.onChange}
              error={errors.description?.message}
              onUploading={setUploading}
            />
          )}
        />

        {waitsApproval && !task && (
          <p className="text-ink-soft">
            O admin precisa aprovar antes de a tarefa começar.
          </p>
        )}
        <FormError>{errors.root?.message}</FormError>
        <ModalActions>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={pending || uploading}>
            {pending ? "Salvando..." : submitLabel}
          </Button>
        </ModalActions>
      </form>
    </ModalBody>
  );
}
