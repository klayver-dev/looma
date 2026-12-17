import type { Metadata } from "next";

import { DeliveriesScreen } from "@/components/deliveries/deliveries-screen";
import { PageBody, PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = { title: "PRs" };

export default function PullRequestsPage() {
  return (
    <>
      <PageHeader title="PRs" />
      <PageBody>
        <DeliveriesScreen />
      </PageBody>
    </>
  );
}
