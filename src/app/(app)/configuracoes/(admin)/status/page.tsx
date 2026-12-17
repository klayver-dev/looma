import type { Metadata } from "next";

import { SettingsPage } from "@/components/settings/settings-page";
import { StatusSection } from "@/components/settings/status-section";

export const metadata: Metadata = { title: "Status" };

export default function StatusSettingsPage() {
  return (
    <SettingsPage
      title="Status"
      description="Os nomes e as cores que aparecem nas tarefas."
    >
      <StatusSection />
    </SettingsPage>
  );
}
