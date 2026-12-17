import type { Metadata } from "next";

import { PageBody, PageHeader } from "@/components/layout/page-header";
import { RankingScreen } from "@/components/ranking/ranking-screen";

export const metadata: Metadata = { title: "Ranking" };

export default function RankingPage() {
  return (
    <>
      <PageHeader title="Ranking" />
      <PageBody>
        <RankingScreen />
      </PageBody>
    </>
  );
}
