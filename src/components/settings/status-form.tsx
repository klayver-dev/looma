"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";

import { Button } from "@/components/ui/button";
import { DOT_STYLES } from "@/components/ui/chip";
import { Field } from "@/components/ui/field";
import { FormError } from "@/components/ui/form-error";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { showApiError } from "@/lib/form-errors";
import { COLORS, statusSchema } from "@/schemas/settings-schema";
import { errorMessage, hasErrorCode } from "@/services/api/api-error";
import type { Status, StatusInput } from "@/types/api";
import { COLOR_LABELS, statusText } from "@/utils/status-labels";

type StatusValues = z.infer<typeof statusSchema>;

interface StatusFormProps {
  /** Sem ele, o formulário cria um status novo. */
  status?: Status;
  statuses: readonly Status[];
  onSave: (input: StatusInput) => Promise<unknown>;
  onCancel: () => void;
  /** Ação do lado esquerdo, como Apagar. */
  extraAction?: ReactNode;
}

/** Nome e cor do status. A função só é escolhida ao criar (FLX-15 e FLX-16). */
export function StatusForm({
  status,
  statuses,
  onSave,
  onCancel,
  extraAction,
}: StatusFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<StatusValues>({
    resolver: zodResolver(statusSchema),
    defaultValues: {
      name: status?.name ?? "",
      color: status?.color ?? "purple",
      // Na edição o valor não é enviado; serve só para passar na validação.
      function: status?.function === "todo" ? "todo" : "in_progress",
    },
  });

  const submit = handleSubmit((input) =>
    onSave(input).catch((error: unknown) => {
      if (hasErrorCode(error, "NAME_IN_USE"))
        setError("name", { message: errorMessage(error) }, { shouldFocus: true });
      else showApiError(error, setError, ["name", "color", "function"]);
    }),
  );

  const countsAs = statuses.filter(
    (item) =>
      item.fixed &&
      (item.function === "todo" || item.function === "in_progress"),
  );

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      <Field label="Nome" error={errors.name?.message}>
        {(control) => (
          <Input
            {...control}
            {...register("name")}
            maxLength={30}
            autoComplete="off"
            placeholder="Ex.: Em revisão"
          />
        )}
      </Field>
      <fieldset className="min-w-0">
        <legend className="mb-2 text-[13px] font-medium">Cor</legend>
        <div className="flex flex-wrap gap-2.5">
          {COLORS.map((color) => (
            <label
              key={color}
              title={COLOR_LABELS[color]}
              className="relative size-[34px] cursor-pointer"
            >
              <input
                {...register("color")}
                type="radio"
                value={color}
                aria-label={COLOR_LABELS[color]}
                className="peer sr-only"
              />
              <span
                className={cn(
                  "block size-full rounded-full peer-checked:shadow-[0_0_0_3px_var(--panel),0_0_0_5px_var(--ink)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-[6px] peer-focus-visible:outline-brand-light",
                  DOT_STYLES[color],
                )}
              />
            </label>
          ))}
        </div>
      </fieldset>
      {status ? (
        <p className="text-ink-soft">
          {statusText(status, statuses)} Essa função não muda, só o nome e a
          cor.
        </p>
      ) : (
        <fieldset className="min-w-0">
          <legend className="mb-1.5 text-[13px] font-medium">
            A tarefa neste status conta como
          </legend>
          <div className="grid grid-cols-2 gap-2.5">
            {countsAs.map(({ id, name, function: value }) => (
              <label
                key={id}
                className="flex min-h-[46px] cursor-pointer items-center justify-between gap-2 rounded-[10px] border border-line px-3 has-checked:border-brand has-checked:font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-light"
              >
                <span className="min-w-0 wrap-anywhere">{name}</span>
                <input
                  {...register("function")}
                  type="radio"
                  value={value}
                  className="size-4 shrink-0 accent-brand outline-none"
                />
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <FormError>{errors.root?.message}</FormError>
      <div className="flex flex-wrap justify-end gap-2.5">
        {extraAction && <div className="mr-auto">{extraAction}</div>}
        <Button variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Salvando..." : status ? "Salvar" : "Criar status"}
        </Button>
      </div>
    </form>
  );
}
