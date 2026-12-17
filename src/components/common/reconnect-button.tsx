"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

// A tela offline aparece no endereço que a pessoa tentou abrir, então basta
// recarregar. Em `/offline`, aberto direto, não há para onde voltar.
function retry() {
  if (window.location.pathname === "/offline") window.location.replace("/");
  else window.location.reload();
}

export function ReconnectButton() {
  useEffect(() => {
    window.addEventListener("online", retry);
    return () => window.removeEventListener("online", retry);
  }, []);

  return (
    <Button className="h-11 px-5" onClick={retry}>
      Tentar de novo
    </Button>
  );
}
