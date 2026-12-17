"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import { PasswordRules } from "@/components/auth/password-rules";
import { Button } from "@/components/ui/button";
import { authControlStyles } from "@/components/ui/control-styles";
import { Field } from "@/components/ui/field";
import { FormError } from "@/components/ui/form-error";
import { PasswordInput } from "@/components/ui/password-input";
import { useResetPassword } from "@/hooks/session/use-recovery-mutations";
import { showApiError } from "@/lib/form-errors";
import { newPasswordSchema } from "@/schemas/account-schema";
import { hasErrorCode } from "@/services/api/api-error";

interface RecoveryPasswordFormProps {
  resetToken: string;
  onSaved: () => void;
  onExpired: () => void;
}

export function RecoveryPasswordForm({
  resetToken,
  onSaved,
  onExpired,
}: RecoveryPasswordFormProps) {
  const resetPassword = useResetPassword();
  const {
    register,
    control: formControl,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<z.infer<typeof newPasswordSchema>>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { newPassword: "", confirmation: "" },
  });
  const password = useWatch({ control: formControl, name: "newPassword" });

  const submit = handleSubmit(({ newPassword }) =>
    resetPassword.mutate(
      { resetToken, newPassword },
      {
        onSuccess: onSaved,
        onError: (error) => {
          if (hasErrorCode(error, "INVALID_CODE")) {
            toast("O código venceu. Peça outro.");
            onExpired();
          } else showApiError(error, setError, ["newPassword"]);
        },
      },
    ),
  );

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      <Field label="Nova senha" error={errors.newPassword?.message}>
        {(control) => (
          <PasswordInput
            {...control}
            {...register("newPassword")}
            autoComplete="new-password"
            placeholder="Crie uma senha"
            className={authControlStyles}
          />
        )}
      </Field>
      <div className="-mt-1.5">
        <PasswordRules password={password} />
      </div>
      <Field label="Repita a nova senha" error={errors.confirmation?.message}>
        {(control) => (
          <PasswordInput
            {...control}
            {...register("confirmation")}
            autoComplete="new-password"
            placeholder="Digite de novo"
            className={authControlStyles}
          />
        )}
      </Field>
      <FormError>{errors.root?.message}</FormError>
      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={resetPassword.isPending}
      >
        {resetPassword.isPending ? "Salvando..." : "Salvar senha"}
      </Button>
    </form>
  );
}
