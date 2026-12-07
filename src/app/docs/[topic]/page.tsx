import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { loadDocs } from "@/features/docs/content";
import { DocsArticle } from "@/features/docs/DocsArticle";
import { docsTopics, findTopic } from "@/features/docs/topics";

type Props = { params: Promise<{ topic: string }> };

export function generateStaticParams() {
  return docsTopics
    .filter((topic) => topic.id !== "introduction")
    .map((topic) => ({ topic: topic.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { topic } = await params;
  const entry = findTopic(topic);
  if (!entry || topic === "introduction") return {};
  return { title: entry.title + " | Markform", description: entry.description };
}

export default function DocsTopicPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <output style={{ display: "block", padding: 32 }}>
          Loading documentation…
        </output>
      }
    >
      <TopicContent params={params} />
    </Suspense>
  );
}

async function TopicContent({ params }: Props) {
  const { topic } = await params;
  const pages = await loadDocs();
  const page = pages.find(
    (entry) => entry.topic.id === topic && topic !== "introduction",
  );
  if (!page) notFound();
  return <DocsArticle page={page} />;
}
