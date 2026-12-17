import type { Metadata } from "next";

import { PageBody } from "@/components/layout/page-header";
import { TimeHeader, TimeScreen } from "@/components/time/time-screen";

export const metadata: Metadata = { title: "Tempo" };

export default function TimePage() {
  return (
    <>
      <TimeHeader />
      <PageBody>
        <TimeScreen />
      </PageBody>
    </>
  );
}
