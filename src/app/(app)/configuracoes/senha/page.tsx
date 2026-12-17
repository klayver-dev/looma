import type { Metadata } from "next";

import { PasswordForm } from "@/components/settings/password-form";
import { SettingsPage } from "@/components/settings/settings-page";

export const metadata: Metadata = { title: "Senha" };

export default function PasswordPage() {
  return (
    <SettingsPage title="Senha" description="Troque a senha da sua conta.">
      <PasswordForm />
    </SettingsPage>
  );
}
