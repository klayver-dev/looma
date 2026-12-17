import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // As telas só aparecem depois de conferir a sessão na API, no navegador.
    // O aviso automático do Next não tem como ver o que vem depois disso.
    instantInsights: { validationLevel: "manual-warning" },
  },
  reactCompiler: true,
  async headers() {
    return [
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
