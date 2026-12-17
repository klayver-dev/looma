import type { Metadata } from "next";

import { AppearanceForm } from "@/components/settings/appearance-form";
import { SettingsPage } from "@/components/settings/settings-page";

export const metadata: Metadata = { title: "Aparência" };

export default function AppearancePage() {
  return (
    <SettingsPage
      title="Aparência"
      description="Mude como o Looma aparece para você."
    >
      <AppearanceForm />
    </SettingsPage>
  );
}
