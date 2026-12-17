"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormError } from "@/components/ui/form-error";
import { Input } from "@/components/ui/input";
import { Modal, ModalActions, ModalBody } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { useCreateDayOff } from "@/hooks/settings/use-settings-mutations";
import { useMembers } from "@/hooks/team/use-team-queries";
import { showApiError } from "@/lib/form-errors";
import { dayOffSchema } from "@/schemas/settings-schema";

const WHOLE_TEAM = "time";

/** Cadastra um feriado do time ou as férias de uma pessoa (CFG-13). */
export function DayOffModal({ onClose }: { onClose: () => void }) {
  const { data: members = [] } = useMembers(true);
  const create = useCreateDayOff();
  const {
    register,
    control: form,
    handleSubmit,
    getValues,
    setValue,
    setError,
    formState: { errors },
  } = useForm<z.infer<typeof dayOffSchema>>({
    resolver: zodResolver(dayOffSchema),
    defaultValues: { personId: null, reason: "", from: "", to: "" },
  });
  const from = useWatch({ control: form, name: "from" });

  const submit = handleSubmit((input) =>
    create.mutate(input, {
      onSuccess: () => {
        onClose();
        toast(`${input.reason}: adicionado.`);
      },
      onError: (error) =>
        showApiError(error, setError, ["personId", "reason", "from", "to"]),
    }),
  );

  const people = [
    { value: WHOLE_TEAM, label: "Todo o time (feriado)" },
    ...members.map(({ id, name }) => ({ value: id, label: name })),
  ];

  return (
    <Modal open onClose={onClose} title="Adicionar folga">
      <ModalBody>
        <form noValidate onSubmit={submit} className="flex flex-col gap-4">
          <Field label="Para quem" error={errors.personId?.message}>
            {(control) => (
              <Controller
                control={form}
                name="personId"
                render={({ field }) => (
                  <Select
                    {...control}
                    value={field.value ?? WHOLE_TEAM}
                    options={people}
                    onChange={(value) =>
                      field.onChange(value === WHOLE_TEAM ? null : value)
                    }
                  />
                )}
              />
            )}
          </Field>
          <Field label="Motivo" error={errors.reason?.message}>
            {(control) => (
              <Input
                {...control}
                {...register("reason")}
                maxLength={40}
                autoComplete="off"
                placeholder="Ex.: Férias"
              />
            )}
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="De" error={errors.from?.message}>
              {(control) => (
                <Input
                  {...control}
                  {...register("from", {
                    // A maioria das folgas é de um dia só.
                    onBlur: () => {
                      if (!getValues("to")) setValue("to", getValues("from"));
                    },
                  })}
                  type="date"
                />
              )}
            </Field>
            <Field label="Até" error={errors.to?.message}>
              {(control) => (
                <Input
                  {...control}
                  {...register("to")}
                  type="date"
                  min={from || undefined}
                />
              )}
            </Field>
          </div>
          <FormError>{errors.root?.message}</FormError>
          <ModalActions>
            <Button variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? "Adicionando..." : "Adicionar"}
            </Button>
          </ModalActions>
        </form>
      </ModalBody>
    </Modal>
  );
}
