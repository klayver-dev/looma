"use client";

import { useEffect, useEffectEvent, useRef } from "react";

import { Button } from "@/components/ui/button";

interface LoadMoreProps {
  isLoading: boolean;
  onLoad: () => void;
}

/** Carrega mais quando aparece na tela. O botão serve para o teclado. */
export function LoadMore({ isLoading, onLoad }: LoadMoreProps) {
  const ref = useRef<HTMLDivElement>(null);
  const load = useEffectEvent(() => {
    if (!isLoading) onLoad();
  });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) load();
      },
      { rootMargin: "300px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
    // Observa de novo a cada carga: se ainda estiver na tela, busca a próxima.
  }, [isLoading]);

  return (
    <div ref={ref} className="mt-4 flex justify-center">
      <Button
        variant="outline"
        size="sm"
        disabled={isLoading}
        onClick={onLoad}
      >
        {isLoading ? "Carregando..." : "Carregar mais"}
      </Button>
    </div>
  );
}
