"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { AuthLayout } from "@/components/auth/auth-layout";
import { RecoveryCodeForm } from "@/components/auth/recovery-code-form";
import { RecoveryPasswordForm } from "@/components/auth/recovery-password-form";
import { RecoveryRequestForm } from "@/components/auth/recovery-request-form";
import { ROUTES } from "@/lib/routes";
import type { RecoveryInput } from "@/types/api";

/**
 * Os três passos da recuperação (ACE-21). O e-mail e a chave ficam só na
 * memória: sair da página recomeça do primeiro passo.
 */
export function RecoveryFlow() {
  const router = useRouter();
  const [request, setRequest] = useState<RecoveryInput>({
    email: "",
    channel: "email",
  });
  const [step, setStep] = useState<"request" | "code" | "password">("request");
  const [resetToken, setResetToken] = useState("");

  if (step === "request")
    return (
      <AuthLayout
        title="Esqueci minha senha"
        description="Enviamos um código para você criar outra."
      >
        <RecoveryRequestForm
          initial={request}
          onSent={(sent) => {
            setRequest(sent);
            setStep("code");
          }}
        />
      </AuthLayout>
    );

  if (step === "code")
    return (
      <AuthLayout
        title="Digite o código"
        description={`Se a conta existir, o código de 6 números chega no seu ${
          request.channel === "email" ? "e-mail" : "WhatsApp"
        }.`}
      >
        <RecoveryCodeForm
          request={request}
          onBack={() => setStep("request")}
          onVerified={(token) => {
            setResetToken(token);
            setStep("password");
          }}
        />
      </AuthLayout>
    );

  return (
    <AuthLayout
      title="Crie sua senha nova"
      description="Depois é só entrar com ela."
    >
      <RecoveryPasswordForm
        resetToken={resetToken}
        onExpired={() => setStep("request")}
        onSaved={() => {
          toast("Senha criada. Agora é só entrar.");
          router.replace(ROUTES.login);
        }}
      />
    </AuthLayout>
  );
}
