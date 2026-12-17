"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { MailIcon, MessageCircleIcon } from "lucide-react";
import { Controller, useForm } from "react-hook-form";

import { AuthSwitch } from "@/components/auth/auth-switch";
import { Button } from "@/components/ui/button";
import { authControlStyles } from "@/components/ui/control-styles";
import { Field } from "@/components/ui/field";
import { FormError } from "@/components/ui/form-error";
import { Input } from "@/components/ui/input";
import { OptionCards } from "@/components/ui/option-cards";
import { useSendRecoveryCode } from "@/hooks/session/use-recovery-mutations";
import { showApiError } from "@/lib/form-errors";
import { ROUTES } from "@/lib/routes";
import { recoverySchema } from "@/schemas/account-schema";
import type { RecoveryInput } from "@/types/api";

const CHANNELS = [
  { value: "email", label: "E-mail", icon: MailIcon },
  { value: "whatsapp", label: "WhatsApp", icon: MessageCircleIcon },
] as const;

interface RecoveryRequestFormProps {
  initial: RecoveryInput;
  onSent: (request: RecoveryInput) => void;
}

export function RecoveryRequestForm({
  initial,
  onSent,
}: RecoveryRequestFormProps) {
  const sendCode = useSendRecoveryCode();
  const {
    register,
    control: formControl,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RecoveryInput>({
    resolver: zodResolver(recoverySchema),
    defaultValues: initial,
  });

  const submit = handleSubmit((input) =>
    sendCode.mutate(input, {
      onSuccess: () => onSent(input),
      onError: (error) => showApiError(error, setError, ["email"]),
    }),
  );

  return (
    <>
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <Field label="E-mail da sua conta" error={errors.email?.message}>
          {(control) => (
            <Input
              {...control}
              {...register("email")}
              type="email"
              autoComplete="username"
              placeholder="voce@email.com"
              className={authControlStyles}
            />
          )}
        </Field>
        <Controller
          control={formControl}
          name="channel"
          render={({ field }) => (
            <OptionCards
              label="Receber o código por"
              value={field.value}
              options={CHANNELS}
              onChange={field.onChange}
            />
          )}
        />
        <FormError>{errors.root?.message}</FormError>
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={sendCode.isPending}
        >
          {sendCode.isPending ? "Enviando..." : "Enviar código"}
        </Button>
      </form>
      <AuthSwitch
        question="Lembrou a senha?"
        href={ROUTES.login}
        label="Entrar"
      />
    </>
  );
}
