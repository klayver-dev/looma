"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import type { z } from "zod";

import { AuthSwitch } from "@/components/auth/auth-switch";
import { GoogleButton, OrDivider } from "@/components/auth/google-button";
import { PasswordRules } from "@/components/auth/password-rules";
import { Button } from "@/components/ui/button";
import { authControlStyles } from "@/components/ui/control-styles";
import { Field } from "@/components/ui/field";
import { FormError } from "@/components/ui/form-error";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { useLeaveAuth } from "@/hooks/session/use-leave-auth";
import { useRegister } from "@/hooks/session/use-session-mutations";
import { showApiError } from "@/lib/form-errors";
import { ROUTES } from "@/lib/routes";
import { registerSchema } from "@/schemas/account-schema";
import { errorMessage, hasErrorCode } from "@/services/api/api-error";
import { formatPhone } from "@/utils/phone";

export function RegisterForm() {
  useLeaveAuth();
  const createAccount = useRegister();
  const {
    register,
    control: formControl,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<
    z.input<typeof registerSchema>,
    unknown,
    z.output<typeof registerSchema>
  >({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", whatsapp: "", password: "" },
  });
  const password = useWatch({ control: formControl, name: "password" });

  const submit = handleSubmit((input) =>
    createAccount.mutate(input, {
      onError: (error) => {
        if (hasErrorCode(error, "EMAIL_IN_USE"))
          setError(
            "email",
            { message: errorMessage(error) },
            { shouldFocus: true },
          );
        else
          showApiError(error, setError, [
            "name",
            "email",
            "whatsapp",
            "password",
          ]);
      },
    }),
  );

  return (
    <>
      <GoogleButton>Cadastrar com Google</GoogleButton>
      <OrDivider />
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <Field label="Nome" error={errors.name?.message}>
          {(control) => (
            <Input
              {...control}
              {...register("name")}
              autoComplete="name"
              placeholder="Seu nome"
              className={authControlStyles}
            />
          )}
        </Field>
        <Field label="E-mail" error={errors.email?.message}>
          {(control) => (
            <Input
              {...control}
              {...register("email")}
              type="email"
              autoComplete="email"
              placeholder="voce@email.com"
              className={authControlStyles}
            />
          )}
        </Field>
        <Field label="WhatsApp (opcional)" error={errors.whatsapp?.message}>
          {(control) => (
            <Controller
              control={formControl}
              name="whatsapp"
              render={({ field }) => (
                <Input
                  {...control}
                  {...field}
                  value={field.value ?? ""}
                  onChange={(event) =>
                    field.onChange(formatPhone(event.target.value))
                  }
                  type="tel"
                  autoComplete="tel-national"
                  placeholder="(11) 90000-0000"
                  className={authControlStyles}
                />
              )}
            />
          )}
        </Field>
        <Field label="Senha" error={errors.password?.message}>
          {(control) => (
            <PasswordInput
              {...control}
              {...register("password")}
              autoComplete="new-password"
              placeholder="Crie uma senha"
              className={authControlStyles}
            />
          )}
        </Field>
        <div className="-mt-1.5">
          <PasswordRules password={password} />
        </div>
        <FormError>{errors.root?.message}</FormError>
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={createAccount.isPending}
        >
          {createAccount.isPending ? "Criando..." : "Criar conta"}
        </Button>
      </form>
      <AuthSwitch
        question="Já tem conta?"
        href={ROUTES.login}
        label="Entrar"
      />
    </>
  );
}
