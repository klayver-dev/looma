import type { Metadata } from "next";

import { MemberScreen } from "@/components/team/member-screen";

export const metadata: Metadata = { title: "Análise da pessoa" };

export default async function MemberPage({
  params,
}: PageProps<"/time/[personId]">) {
  const { personId } = await params;
  // Outra pessoa monta a tela de novo.
  return <MemberScreen key={personId} personId={personId} />;
}
