"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import { PasswordRules } from "@/components/auth/password-rules";
import {
  SettingsActions,
  SettingsField,
} from "@/components/settings/settings-row";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import { useSession } from "@/contexts/session-context";
import { useChangePassword } from "@/hooks/session/use-profile-mutations";
import { showApiError } from "@/lib/form-errors";
import { passwordChangeSchema } from "@/schemas/account-schema";
import { errorMessage, hasErrorCode } from "@/services/api/api-error";

const EMPTY = { currentPassword: "", newPassword: "", confirmation: "" };

/** Troca a senha, ou cria a primeira de quem entra com o Google (CFG-03). */
export function PasswordForm() {
  const { me } = useSession();
  const { hasPassword } = me;
  const change = useChangePassword();
  const schema = useMemo(
    () => passwordChangeSchema(hasPassword),
    [hasPassword],
  );
  const {
    register,
    control: form,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY,
  });
  const password = useWatch({ control: form, name: "newPassword" });

  const submit = handleSubmit(({ currentPassword, newPassword }) =>
    change.mutate(
      hasPassword ? { currentPassword, newPassword } : { newPassword },
      {
        onSuccess: () => {
          reset(EMPTY);
          toast(hasPassword ? "Senha atualizada." : "Senha criada.");
        },
        onError: (error) => {
          if (hasErrorCode(error, "INVALID_CURRENT_PASSWORD"))
            setError(
              "currentPassword",
              { message: errorMessage(error) },
              { shouldFocus: true },
            );
          else
            showApiError(error, setError, ["currentPassword", "newPassword"]);
        },
      },
    ),
  );

  return (
    <form noValidate onSubmit={submit}>
      {hasPassword ? (
        <SettingsField
          label="Senha atual"
          description="A senha que você usa hoje."
          error={errors.currentPassword?.message}
        >
          {(control) => (
            <PasswordInput
              {...control}
              {...register("currentPassword")}
              autoComplete="current-password"
              placeholder="Digite a senha de hoje"
            />
          )}
        </SettingsField>
      ) : (
        <p className="border-b border-line py-5">
          Você entra com a conta Google. Crie uma senha para entrar também com o
          e-mail.
        </p>
      )}
      <SettingsField
        label="Nova senha"
        description={
          hasPassword
            ? "Precisa ser diferente da atual."
            : "A senha para entrar com o e-mail."
        }
        error={errors.newPassword?.message}
      >
        {(control) => (
          <>
            <PasswordInput
              {...control}
              {...register("newPassword")}
              autoComplete="new-password"
              placeholder="Crie uma senha nova"
            />
            <div className="mt-2.5">
              <PasswordRules password={password} />
            </div>
          </>
        )}
      </SettingsField>
      <SettingsField
        label="Repita a nova senha"
        description="Para conferir se digitou certo."
        error={errors.confirmation?.message}
      >
        {(control) => (
          <PasswordInput
            {...control}
            {...register("confirmation")}
            autoComplete="new-password"
            placeholder="Digite de novo"
          />
        )}
      </SettingsField>
      <SettingsActions error={errors.root?.message}>
        <Button variant="outline" onClick={() => reset(EMPTY)}>
          Cancelar
        </Button>
        <Button type="submit" disabled={change.isPending}>
          {change.isPending
            ? "Salvando..."
            : hasPassword
              ? "Atualizar senha"
              : "Criar senha"}
        </Button>
      </SettingsActions>
    </form>
  );
}
