import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter } from "next/font/google";

import { InlineScript } from "@/components/common/inline-script";
import { PwaNotices } from "@/components/common/pwa-notices";
import { Toaster } from "@/components/ui/toaster";
import appInfo from "@/lib/pwa/app-info.json";
import { QueryProvider } from "@/lib/query/query-provider";
import { themeScript } from "@/lib/theme/theme";

import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: appInfo.name, template: `%s | ${appInfo.name}` },
  description: appInfo.description,
  applicationName: appInfo.name,
  appleWebApp: {
    title: appInfo.name,
    statusBarStyle: "default",
    startupImage: appInfo.startupScreens.map(({ width, height, ratio }) => ({
      url: `/icons/startup/${width}x${height}@${ratio}.png`,
      media: `(device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: portrait)`,
    })),
  },
  // O iOS só usa as telas de abertura com o nome antigo desta meta tag.
  other: { "apple-mobile-web-app-capable": "yes" },
};

export const viewport: Viewport = {
  themeColor: appInfo.themeColor,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${geistMono.variable} dark h-full antialiased`}
      // O script do tema pode tirar a classe antes de o React assumir.
      suppressHydrationWarning
    >
      <head>
        <InlineScript html={themeScript} />
      </head>
      <body className="min-h-full flex flex-col">
        <QueryProvider>{children}</QueryProvider>
        <PwaNotices />
        <Toaster />
      </body>
    </html>
  );
}
