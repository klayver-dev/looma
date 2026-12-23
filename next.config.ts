import type { NextConfig } from "next";

import { API_INTERNAL_URL } from "./src/lib/env";

const nextConfig: NextConfig = {
  // Só a imagem do Docker usa: leva apenas os arquivos que o site precisa.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // As telas só aparecem depois de conferir a sessão na API, no navegador.
    // O aviso automático do Next não tem como ver o que vem depois disso.
    instantInsights: { validationLevel: "manual-warning" },
  },
  reactCompiler: true,
  // Site e API no mesmo endereço: o cookie do login fica protegido e não precisa
  // de CORS.
  async rewrites() {
    return [
      { source: "/v1/:path*", destination: `${API_INTERNAL_URL}/v1/:path*` },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Sem isso, outro site poderia abrir o Looma em um quadro escondido e
          // fazer a pessoa clicar em ações sem perceber.
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          // Guardado em cache, ele prenderia as pessoas em uma versão antiga.
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
          {
            key: "Content-Security-Policy",
            value: "default-src 'self'; script-src 'self'",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
