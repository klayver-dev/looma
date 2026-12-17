import type { Metadata } from "next";

import { PageBody, PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/ui/panel";

export const metadata: Metadata = { title: "Configurações" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Configurações" />
      <PageBody>
        <EmptyState>Esta tela está a caminho.</EmptyState>
      </PageBody>
    </>
  );
}
