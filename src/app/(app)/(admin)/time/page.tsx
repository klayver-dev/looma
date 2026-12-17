import type { Metadata } from "next";

import { PageBody, PageHeader } from "@/components/layout/page-header";
import { TeamScreen } from "@/components/team/team-screen";

export const metadata: Metadata = { title: "Time" };

export default function TeamPage() {
  return (
    <>
      <PageHeader title="Time" />
      <PageBody>
        <TeamScreen />
      </PageBody>
    </>
  );
}
