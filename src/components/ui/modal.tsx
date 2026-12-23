"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { XIcon } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const SIZES = {
  sm: "max-w-[520px]",
  md: "max-w-[700px]",
  lg: "max-w-[940px]",
};

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  /** Fica ao lado do X. */
  actions?: ReactNode;
  size?: keyof typeof SIZES;
  children: ReactNode;
}

/** Modal padrão: fecha no X, no Esc e ao clicar fora, e devolve o foco. */
export function Modal({
  open,
  onClose,
  title,
  actions,
  size = "sm",
  children,
}: ModalProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogPortal>
        <DialogOverlay className="bg-black/60" />
        <DialogPrimitive.Popup
          className={cn(
            "fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-24px)] w-[calc(100vw-24px)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto overscroll-contain rounded-2xl border border-line bg-panel text-sm text-ink shadow-lg duration-100 outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 motion-reduce:animate-none",
            SIZES[size],
          )}
        >
          <header className="flex items-start justify-between gap-3.5 px-[22px] pt-5 pb-3.5">
            <DialogTitle className="pt-1 text-lg leading-[1.35] font-semibold wrap-anywhere">
              {title}
            </DialogTitle>
            <div className="flex shrink-0 items-center gap-1">
              {actions}
              <DialogPrimitive.Close
                render={
                  <Button variant="ghost" size="icon-sm" aria-label="Fechar" />
                }
              >
                <XIcon />
              </DialogPrimitive.Close>
            </div>
          </header>
          {children}
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  );
}

/** Corpo do modal, com a margem padrão. */
export function ModalBody({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={cn("px-[22px] pb-[22px]", className)}>{children}</div>;
}

/** Botões do fim do modal. */
export function ModalActions({ children }: { children: ReactNode }) {
  return (
    <div className="mt-[18px] flex flex-wrap justify-end gap-2.5">
      {children}
    </div>
  );
}

interface ConfirmModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** O que vai acontecer se a pessoa confirmar. */
  children: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  /** Se falhar, o modal continua aberto e mostra a mensagem do erro. */
  onConfirm: () => Promise<unknown> | void;
}

/** Pede confirmação antes de uma ação importante. */
export function ConfirmModal({
  open,
  onClose,
  title,
  children,
  confirmLabel,
  cancelLabel = "Cancelar",
  destructive = false,
  onConfirm,
}: ConfirmModalProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function close() {
    setError(null);
    onClose();
  }

  async function confirm() {
    setPending(true);
    setError(null);
    try {
      await onConfirm();
      close();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Não deu certo. Tente de novo.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <Modal open={open} onClose={close} title={title}>
      <ModalBody>
        <DialogDescription className="text-ink" render={<div />}>
          {children}
        </DialogDescription>
        {error && (
          <p role="alert" className="mt-3 text-red">
            {error}
          </p>
        )}
        <ModalActions>
          <Button variant="outline" onClick={close} disabled={pending}>
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? "destructive" : "default"}
            onClick={() => void confirm()}
            disabled={pending}
          >
            {confirmLabel}
          </Button>
        </ModalActions>
      </ModalBody>
    </Modal>
  );
}
