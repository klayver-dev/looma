"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { ReactNode } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import type { z } from "zod";

import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-error";
import { Input } from "@/components/ui/input";
import { ModalActions } from "@/components/ui/modal";
import { pullRequestLinksSchema } from "@/schemas/task-schema";
import { errorMessage } from "@/services/api/api-error";

const MAX_LINKS = 10;

interface PullRequestFormProps {
  urls: readonly string[];
  onSubmit: (urls: string[]) => Promise<unknown>;
  onCancel: () => void;
  cancelLabel: string;
  /** Botão que envia. */
  action: (isSubmitting: boolean) => ReactNode;
}

/** Campos dos links das PRs. Todos são opcionais (PRL-02 e PRL-10). */
export function PullRequestForm({
  urls,
  onSubmit,
  onCancel,
  cancelLabel,
  action,
}: PullRequestFormProps) {
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof pullRequestLinksSchema>>({
    resolver: zodResolver(pullRequestLinksSchema),
    defaultValues: {
      links: urls.length ? urls.map((url) => ({ url })) : [{ url: "" }],
    },
  });
  const { fields, append } = useFieldArray({ control, name: "links" });

  const submit = handleSubmit(async ({ links }) => {
    const filled = links.map(({ url }) => url).filter(Boolean);
    try {
      await onSubmit([...new Set(filled)]);
    } catch (cause) {
      setError("root", { message: errorMessage(cause) });
    }
  });

  return (
    <form noValidate onSubmit={submit}>
      <fieldset className="flex flex-col items-start gap-2">
        <legend className="mb-[5px] text-[13px] font-medium">
          Link da PR (opcional)
        </legend>
        {fields.map(({ id }, index) => {
          const message = errors.links?.[index]?.url?.message;
          return (
            <div key={id} className="w-full">
              <Input
                {...register(`links.${index}.url`)}
                type="url"
                aria-label={index ? "Link de outra PR" : "Link da PR"}
                aria-invalid={message ? true : undefined}
                aria-describedby={message ? `${id}-erro` : undefined}
                placeholder="https://github.com/..."
              />
              {message && (
                <p
                  id={`${id}-erro`}
                  role="alert"
                  className="mt-1 text-xs text-red"
                >
                  {message}
                </p>
              )}
            </div>
          );
        })}
        {fields.length < MAX_LINKS && (
          <Button variant="outline" size="sm" onClick={() => append({ url: "" })}>
            Adicionar outra PR
          </Button>
        )}
      </fieldset>
      <div className="mt-3 empty:hidden">
        <FormError>{errors.root?.message}</FormError>
      </div>
      <ModalActions>
        <Button variant="outline" onClick={onCancel}>
          {cancelLabel}
        </Button>
        {action(isSubmitting)}
      </ModalActions>
    </form>
  );
}
