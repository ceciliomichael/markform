import type { ReactNode } from "react";
import { loadDocsSearch } from "@/features/docs/content";
import { DocsShell } from "@/features/docs/DocsShell";

export default async function DocumentationLayout({
  children,
}: {
  children: ReactNode;
}) {
  const entries = await loadDocsSearch();
  return <DocsShell entries={entries}>{children}</DocsShell>;
}
