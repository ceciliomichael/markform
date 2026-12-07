import type { Metadata } from "next";
import "../components/ui/styles/globals.css";
import "./globals.css";
import { OverlayScrollbars } from "@/components/ui/components/overlay-scrollbars/OverlayScrollbars";
import { FocusMode } from "./FocusMode";

export const metadata: Metadata = {
  title: "Markform | Write ideas. Render clarity.",
  icons: {
    icon: { url: "/favicon.svg", type: "image/svg+xml" },
  },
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
        {children}
      </body>
    </html>
  );
}
