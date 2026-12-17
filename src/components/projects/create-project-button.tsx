"use client";

import { PlusIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ProjectForm } from "@/components/projects/project-form";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { ROUTES } from "@/lib/routes";

export function CreateProjectButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <PlusIcon />
        Criar projeto
      </Button>
      <Modal open={open} onClose={close} size="md" title="Criar projeto">
        <ProjectForm
          onClose={close}
          onSaved={({ id }) => router.push(ROUTES.project(id))}
        />
      </Modal>
    </>
  );
}
