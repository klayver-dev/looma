import type { Metadata } from "next";

import { PageBody, PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/ui/panel";

export const metadata: Metadata = { title: "PRs" };

export default function PullRequestsPage() {
  return (
    <>
      <PageHeader title="PRs" />
      <PageBody>
        <EmptyState>Esta tela está a caminho.</EmptyState>
      </PageBody>
    </>
  );
}
