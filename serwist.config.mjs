// Monta o service worker depois do `next build`. O plugin do Serwist para o
// next.config não funciona com Turbopack, por isso o build roda em duas etapas.
import { serwist } from "@serwist/next/config";

export default serwist.withNextConfig(({ distDir }) => ({
  swSrc: "src/lib/pwa/service-worker.ts",
  swDest: "public/sw.js",
  // As páginas ficam de fora: com cacheComponents o HTML gerado no build é só
  // parte da tela, e as demais terão dados de quem está logado.
  precachePrerendered: false,
  globPatterns: [
    `${distDir}/static/**/*.{js,css,woff2}`,
    `${distDir}/server/app/offline.html`,
    "public/icons/icon-192.png",
  ],
  esbuildOptions: { minify: true },
}));
