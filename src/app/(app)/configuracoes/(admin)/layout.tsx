import { AdminOnly } from "@/components/layout/admin-only";

/** Seções que só o admin vê (CFG-11 e CFG-12). */
export default function AdminSettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminOnly>{children}</AdminOnly>;
}
