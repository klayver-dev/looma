"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormError } from "@/components/ui/form-error";
import { Modal, ModalActions, ModalBody } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { useRejectTask } from "@/hooks/tasks/use-task-mutations";
import { showApiError } from "@/lib/form-errors";
import { rejectSchema } from "@/schemas/task-schema";

interface RejectTaskModalProps {
  number: number;
  open: boolean;
  onClose: () => void;
}

/** Pede o motivo da recusa, que quem criou vai ver (APR-05). */
export function RejectTaskModal({
  number,
  open,
  onClose,
}: RejectTaskModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Recusar tarefa">
      <ModalBody>
        <RejectForm number={number} onClose={onClose} />
      </ModalBody>
    </Modal>
  );
}

function RejectForm({
  number,
  onClose,
}: Omit<RejectTaskModalProps, "open">) {
  const reject = useRejectTask(number);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<z.infer<typeof rejectSchema>>({
    resolver: zodResolver(rejectSchema),
    defaultValues: { reason: "" },
  });

  const submit = handleSubmit(({ reason }) =>
    reject.mutate(reason, {
      onSuccess: () => {
        onClose();
        toast("Tarefa recusada.");
      },
      onError: (error) => showApiError(error, setError, ["reason"]),
    }),
  );

  return (
    <form noValidate onSubmit={submit}>
      <Field
        label="Motivo"
        hint="Quem criou vai ver este texto."
        error={errors.reason?.message}
      >
        {(control) => (
          <Textarea
            {...control}
            {...register("reason")}
            placeholder="O que precisa mudar?"
            className="min-h-[90px]"
          />
        )}
      </Field>
      <FormError>{errors.root?.message}</FormError>
      <ModalActions>
        <Button variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" disabled={reject.isPending}>
          {reject.isPending ? "Recusando..." : "Recusar"}
        </Button>
      </ModalActions>
    </form>
  );
}
