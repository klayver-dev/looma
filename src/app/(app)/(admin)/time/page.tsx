import type { Metadata } from "next";

import { PageBody, PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/ui/panel";

export const metadata: Metadata = { title: "Time" };

export default function TeamPage() {
  return (
    <>
      <PageHeader title="Time" />
      <PageBody>
        <EmptyState>Esta tela está a caminho.</EmptyState>
      </PageBody>
    </>
  );
}
