"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import type { z } from "zod";

import { AuthSwitch } from "@/components/auth/auth-switch";
import { GoogleOption } from "@/components/auth/google-button";
import { Button } from "@/components/ui/button";
import { authControlStyles } from "@/components/ui/control-styles";
import { Field } from "@/components/ui/field";
import { FormError } from "@/components/ui/form-error";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { useLeaveAuth } from "@/hooks/session/use-leave-auth";
import { useLogin } from "@/hooks/session/use-session-mutations";
import { showApiError } from "@/lib/form-errors";
import { FEATURES } from "@/lib/features";
import { ROUTES } from "@/lib/routes";
import { loginSchema } from "@/schemas/account-schema";

export function LoginForm() {
  useLeaveAuth();
  const googleFailed = useSearchParams().get("loginError") === "google";
  const login = useLogin();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitted },
  } = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const submit = handleSubmit((input) =>
    login.mutate(input, {
      onError: (error) => showApiError(error, setError, ["email", "password"]),
    }),
  );

  return (
    <>
      <GoogleOption>Entrar com Google</GoogleOption>
      {googleFailed && !isSubmitted && (
        <div className="mb-4">
          <FormError>
            Não deu para entrar com o Google. Tente de novo.
          </FormError>
        </div>
      )}
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <Field label="E-mail" error={errors.email?.message}>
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
        <Field label="Senha" error={errors.password?.message}>
          {(control) => (
            <PasswordInput
              {...control}
              {...register("password")}
              autoComplete="current-password"
              placeholder="Digite sua senha"
              className={authControlStyles}
            />
          )}
        </Field>
        {FEATURES.passwordRecovery && (
          <Link
            href={ROUTES.recovery}
            className="-mt-1.5 ml-auto rounded-sm text-[13px] text-ink-soft underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-brand-light"
          >
            Esqueci minha senha
          </Link>
        )}
        <FormError>{errors.root?.message}</FormError>
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={login.isPending}
        >
          {login.isPending ? "Entrando..." : "Entrar"}
        </Button>
      </form>
      <AuthSwitch
        question="Não tem conta?"
        href={ROUTES.register}
        label="Cadastre-se"
      />
    </>
  );
}
