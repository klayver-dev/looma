import type { Metadata } from "next";

import { InstallSection } from "@/components/settings/install-section";
import { SettingsPage } from "@/components/settings/settings-page";

export const metadata: Metadata = { title: "Instalar" };

export default function InstallPage() {
  return (
    <SettingsPage
      title="Instalar"
      description="Use o Looma como um aplicativo, no celular ou no computador."
    >
      <InstallSection />
    </SettingsPage>
  );
}
