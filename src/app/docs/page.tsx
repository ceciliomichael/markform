import { loadDocs } from "@/features/docs/content";
import { DocsArticle } from "@/features/docs/DocsArticle";

export const metadata = {
  title: "Documentation | Markform",
  description: "Learn to create diagrams, charts and Markdown with Markform.",
};

export default async function DocsPage() {
  const pages = await loadDocs();
  return <DocsArticle page={pages[0]} />;
}
