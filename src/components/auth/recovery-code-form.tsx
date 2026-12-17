"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import { Button } from "@/components/ui/button";
import { authControlStyles } from "@/components/ui/control-styles";
import { Field } from "@/components/ui/field";
import { FormError } from "@/components/ui/form-error";
import { Input } from "@/components/ui/input";
import {
  useSendRecoveryCode,
  useVerifyRecoveryCode,
} from "@/hooks/session/use-recovery-mutations";
import { showApiError } from "@/lib/form-errors";
import { cn } from "@/lib/utils";
import { recoveryCodeSchema } from "@/schemas/account-schema";
import { errorMessage, hasErrorCode } from "@/services/api/api-error";
import type { RecoveryInput } from "@/types/api";

interface RecoveryCodeFormProps {
  request: RecoveryInput;
  onVerified: (resetToken: string) => void;
  onBack: () => void;
}

export function RecoveryCodeForm({
  request,
  onVerified,
  onBack,
}: RecoveryCodeFormProps) {
  const sendCode = useSendRecoveryCode();
  const verifyCode = useVerifyRecoveryCode();
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof recoveryCodeSchema>>({
    resolver: zodResolver(recoveryCodeSchema),
    defaultValues: { code: "" },
  });

  const submit = handleSubmit(({ code }) =>
    verifyCode.mutate(
      { email: request.email, code },
      {
        onSuccess: ({ resetToken }) => onVerified(resetToken),
        onError: (error) => {
          // Depois de 5 erros a API passa a recusar até o código certo (ACE-28),
          // então a saída sempre aparece junto do erro.
          if (hasErrorCode(error, "INVALID_CODE"))
            setError("code", {
              message: `${errorMessage(error)} Se errar 5 vezes, peça outro.`,
            });
          else showApiError(error, setError, ["code"]);
        },
      },
    ),
  );

  const resend = () =>
    sendCode.mutate(request, {
      onSuccess: () => {
        reset();
        toast("Enviamos outro código.");
      },
      onError: (error) => showApiError(error, setError, []),
    });

  return (
    <>
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <Field label="Código" error={errors.code?.message}>
          {(control) => (
            <Input
              {...control}
              {...register("code")}
              inputMode="numeric"
              maxLength={6}
              autoComplete="one-time-code"
              placeholder="000000"
              className={cn(
                authControlStyles,
                "h-[58px] text-center text-2xl tracking-[0.35em] tabular-nums md:text-2xl",
              )}
            />
          )}
        </Field>
        <FormError>{errors.root?.message}</FormError>
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={verifyCode.isPending}
        >
          {verifyCode.isPending ? "Conferindo..." : "Continuar"}
        </Button>
      </form>
      <p className="mt-5 text-center text-sm text-ink-soft">
        Não chegou?{" "}
        <Button
          variant="link"
          size="text"
          disabled={sendCode.isPending}
          onClick={resend}
        >
          Enviar de novo
        </Button>
      </p>
      <p className="mt-5 text-center text-sm text-ink-soft">
        Quer outra opção?{" "}
        <Button variant="link" size="text" onClick={onBack}>
          Voltar
        </Button>
      </p>
    </>
  );
}
