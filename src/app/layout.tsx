import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { PwaNotices } from "@/components/common/pwa-notices";
import appInfo from "@/lib/pwa/app-info.json";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <PwaNotices />
      </body>
    </html>
  );
}
