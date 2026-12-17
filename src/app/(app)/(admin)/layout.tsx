import { AdminOnly } from "@/components/layout/admin-only";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminOnly>{children}</AdminOnly>;
}
