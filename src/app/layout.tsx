import type { Metadata, Viewport } from "next";
import "../components/ui/styles/globals.css";
import "./globals.css";
import { OverlayScrollbars } from "@/components/ui/components/overlay-scrollbars/OverlayScrollbars";
import { PwaSetup } from "@/features/pwa/PwaSetup";
import { FocusMode } from "./FocusMode";

export const viewport: Viewport = {
  themeColor: "#171717",
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "Markform | Write ideas. Render clarity.",
  icons: {
    icon: { url: "/favicon.svg", type: "image/svg+xml" },
    apple: {
      url: "/icons/apple-touch-icon.png",
      sizes: "180x180",
      type: "image/png",
    },
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Markform", statusBarStyle: "default" },
  description:
    "An AI-ready workspace for diagrams, charts, and Markdown. Powered by Softsurface UI.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <FocusMode />
        <OverlayScrollbars />
        <PwaSetup />
        {children}
      </body>
    </html>
  );
}
