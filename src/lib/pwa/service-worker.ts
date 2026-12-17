/// <reference lib="webworker" />
import {
  CacheableResponsePlugin,
  CacheFirst,
  ExpirationPlugin,
  NetworkOnly,
  Serwist,
  StaleWhileRevalidate,
  type PrecacheEntry,
} from "serwist";

declare const self: ServiceWorkerGlobalScope & {
  // Preenchido pelo Serwist com os arquivos do build.
  __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
};

const OFFLINE_URL = "/offline";
const DAY = 24 * 60 * 60;

const onlySuccess = () => new CacheableResponsePlugin({ statuses: [200] });

/** Imagens da pasta `public/`, iguais para todo mundo. */
function isPublicImage(url: URL) {
  const path =
    url.pathname === "/_next/image"
      ? (url.searchParams.get("url") ?? "")
      : url.pathname;

  return path.startsWith("/img/") || path.startsWith("/icons/");
}

// Só entra no cache o que é público e igual para todos. O que não aparece aqui
// vai direto para a rede: páginas, dados das telas (RSC) e respostas da API.
const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  precacheOptions: { cleanupOutdatedCaches: true },
  // A versão nova espera a pessoa aceitar. Ver `update-store.ts`.
  skipWaiting: false,
  clientsClaim: true,
  navigationPreload: true,
  disableDevLogs: true,
  runtimeCaching: [
    {
      matcher: ({ request, sameOrigin }) =>
        sameOrigin && request.mode === "navigate",
      handler: new NetworkOnly(),
    },
    {
      matcher: ({ sameOrigin, url }) =>
        sameOrigin && url.pathname.startsWith("/_next/static/"),
      handler: new CacheFirst({
        cacheName: "looma-static",
        plugins: [
          onlySuccess(),
          new ExpirationPlugin({ maxEntries: 100, maxAgeSeconds: 30 * DAY }),
        ],
      }),
    },
    {
      matcher: ({ sameOrigin, url }) => sameOrigin && isPublicImage(url),
      handler: new StaleWhileRevalidate({
        cacheName: "looma-images",
        plugins: [
          onlySuccess(),
          new ExpirationPlugin({ maxEntries: 60, maxAgeSeconds: 30 * DAY }),
        ],
      }),
    },
  ],
  fallbacks: {
    entries: [
      {
        url: OFFLINE_URL,
        matcher: ({ request }) => request.mode === "navigate",
      },
    ],
  },
});

serwist.addEventListeners();
