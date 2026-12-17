import type { MetadataRoute } from "next";

import appInfo from "@/lib/pwa/app-info.json";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: appInfo.name,
    short_name: appInfo.name,
    description: appInfo.description,
    lang: "pt-BR",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: appInfo.backgroundColor,
    theme_color: appInfo.themeColor,
    icons: [192, 512].flatMap((size) => [
      {
        src: `/icons/icon-${size}.png`,
        sizes: `${size}x${size}`,
        type: "image/png",
        purpose: "any" as const,
      },
      {
        src: `/icons/maskable-${size}.png`,
        sizes: `${size}x${size}`,
        type: "image/png",
        purpose: "maskable" as const,
      },
    ]),
  };
}
