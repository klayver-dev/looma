"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormError } from "@/components/ui/form-error";
import { Input } from "@/components/ui/input";
import { Modal, ModalActions, ModalBody } from "@/components/ui/modal";
import { useUpdateTaskTime } from "@/hooks/tasks/use-task-mutations";
import { timeSchema } from "@/schemas/task-schema";
import { errorMessage } from "@/services/api/api-error";
import type { Task } from "@/types/api";

/** Só o admin altera o tempo, e só com ele parado (TMP-11 e TMP-18). */
export function EditTimeButton({ task }: { task: Task }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  if (!task.allowedActions.includes("edit_time")) return null;

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        Alterar
      </Button>
      <Modal open={open} onClose={close} title="Alterar tempo">
        <ModalBody>
          <TimeForm task={task} onClose={close} />
        </ModalBody>
      </Modal>
    </>
  );
}

function TimeForm({ task, onClose }: { task: Task; onClose: () => void }) {
  const update = useUpdateTaskTime(task.number);
  const hours = Math.round(((task.timeSpentSeconds ?? 0) / 3600) * 100) / 100;
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<
    z.input<typeof timeSchema>,
    unknown,
    z.output<typeof timeSchema>
  >({
    resolver: zodResolver(timeSchema),
    defaultValues: { hours: String(hours).replace(".", ",") },
  });

  const submit = handleSubmit(({ hours: seconds }) =>
    update.mutate(seconds, {
      onSuccess: () => {
        onClose();
        toast("Tempo alterado.");
      },
      onError: (error) => setError("root", { message: errorMessage(error) }),
    }),
  );

  return (
    <form noValidate onSubmit={submit}>
      <Field
        label="Tempo gasto, em horas"
        hint="A mudança fica no histórico."
        error={errors.hours?.message}
      >
        {(control) => (
          <Input
            {...control}
            {...register("hours")}
            inputMode="decimal"
            autoComplete="off"
            placeholder="Ex.: 3,5"
          />
        )}
      </Field>
      <FormError>{errors.root?.message}</FormError>
      <ModalActions>
        <Button variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" disabled={update.isPending}>
          {update.isPending ? "Salvando..." : "Salvar"}
        </Button>
      </ModalActions>
    </form>
  );
}
