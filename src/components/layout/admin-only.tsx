"use client";

import Link from "next/link";

import { PageBody, PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/panel";
import { useSession } from "@/contexts/session-context";
import { ROUTES } from "@/lib/routes";

/** Telas só do admin. Para o dev, é como se não existissem (TEL-47 e TEL-55). */
export function AdminOnly({ children }: { children: React.ReactNode }) {
  const { isAdmin } = useSession();
  if (isAdmin) return children;

  return (
    <>
      <PageHeader title="Página não encontrada" />
      <PageBody>
        <EmptyState>
          <p>Esta página não existe ou você não tem acesso a ela.</p>
          <Link
            href={ROUTES.dashboard}
            className={buttonVariants({ variant: "outline", className: "mt-3" })}
          >
            Ir para o Dashboard
          </Link>
        </EmptyState>
      </PageBody>
    </>
  );
}
