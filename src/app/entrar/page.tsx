import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthLayout } from "@/components/auth/auth-layout";
import { LoginForm } from "@/components/auth/login-form";
import { FEATURES } from "@/lib/features";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <AuthLayout
      title="Entrar no Looma"
      description={
        FEATURES.googleLogin
          ? "Use sua conta Google ou seu e-mail."
          : "Use seu e-mail e sua senha."
      }
    >
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthLayout>
  );
}
