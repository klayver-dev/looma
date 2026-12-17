import type { Metadata } from "next";

import { PageBody, PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/ui/panel";

export const metadata: Metadata = { title: "Ranking" };

export default function RankingPage() {
  return (
    <>
      <PageHeader title="Ranking" />
      <PageBody>
        <EmptyState>Esta tela está a caminho.</EmptyState>
      </PageBody>
    </>
  );
}
