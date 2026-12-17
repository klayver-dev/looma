"use client";

/**
 * Script que roda na leitura do HTML, antes da primeira pintura.
 * No navegador ele vira texto, porque o React não executa script ao renderizar.
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
