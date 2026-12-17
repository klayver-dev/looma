import type { Metadata } from "next";

import { IntegrationsList } from "@/components/settings/integrations-list";
import { SettingsPage } from "@/components/settings/settings-page";

export const metadata: Metadata = { title: "Integrações" };

export default function IntegrationsPage() {
  return (
    <SettingsPage
      title="Integrações"
      description="Conecte o Looma a outras ferramentas. Ainda não estão disponíveis."
    >
      <IntegrationsList />
    </SettingsPage>
  );
}
