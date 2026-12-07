import Link from "next/link";
import {
  LuArrowLeft,
  LuArrowRight,
  LuArrowUpRight,
  LuBookOpen,
  LuBot,
  LuChartNoAxesColumn,
  LuWorkflow,
} from "react-icons/lu";
import { Diagram } from "@/components/ui/components/diagram/Diagram";
import { CodeBlock } from "@/components/ui/components/markdown/code/CodeBlock";
import { Markdown } from "@/components/ui/components/markdown/Markdown";
import type { DocsPageData } from "./content";
import styles from "./DocsArticle.module.css";
import { DocsContents } from "./DocsContents";
import { docsHref, docsTopics } from "./topics";

const highlights = [
  {
    id: "quick-start",
    title: "Get started",
    description: "Build and preview your first diagram.",
    icon: LuBookOpen,
  },
  {
    id: "ai-workflow",
    title: "Create with AI",
    description: "Generate compatible Markdown with any agent.",
    icon: LuBot,
  },
  {
    id: "flowchart",
    title: "Explore diagrams",
    description: "Workflows, UML, systems and data models.",
    icon: LuWorkflow,
  },
  {
    id: "xy",
    title: "Explore charts",
    description: "Create data visualizations with configurable colors.",
    icon: LuChartNoAxesColumn,
  },
];

export function DocsArticle({ page }: { page: DocsPageData }) {
  const { topic, sections } = page;
  const index = docsTopics.findIndex((item) => item.id === topic.id);
  const previous = docsTopics[index - 1];
  const next = docsTopics[index + 1];
  return (
    <article className={styles.page}>
      <header className={styles.pageHeader}>
        <div className={styles.breadcrumb}>
          <Link href="/docs">Docs</Link>
          <span aria-hidden="true">/</span>
          <span>{topic.group}</span>
        </div>
        <h1>{topic.title}</h1>
        <p className={styles.lead}>{topic.description}</p>
        {topic.id === "introduction" && (
          <div className={styles.heroActions}>
            <Link href="/" className={styles.openEditor}>
              Open Markform <LuArrowUpRight />
            </Link>
            <Link href="/docs/quick-start" className={styles.secondaryLink}>
              Quick start <LuArrowRight />
            </Link>
          </div>
        )}
      </header>
      <div className={styles.referenceLayout}>
        <div className={styles.articleBody}>
          {topic.id === "introduction" && (
            <div className={styles.highlights}>
              {highlights.map(({ id, title, description, icon: Icon }) => (
                <Link key={id} href={docsHref(id)} className={styles.highlight}>
                  <Icon aria-hidden="true" size={20} />
                  <strong>{title}</strong>
                  <span>{description}</span>
                  <LuArrowUpRight
                    className={styles.cardArrow}
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          )}
          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className={styles.section}
              aria-labelledby={section.id + "-heading"}
            >
              <h2 id={section.id + "-heading"}>{section.title}</h2>
              {section.markdown && (
                <Markdown
                  content={section.markdown}
                  idPrefix={"docs-" + topic.id + "-" + section.id}
                />
              )}
              {section.example && (
                <Diagram
                  source={section.example}
                  title={topic.group === "Charts" ? topic.title : "Example"}
                />
              )}
              {section.code && (
                <CodeBlock
                  code={section.code}
                  language={topic.id === "ai-workflow" ? "text" : "markdown"}
                  lineNumbers
                />
              )}
            </section>
          ))}
          <nav
            className={styles.pagination}
            aria-label="Adjacent documentation pages"
          >
            {previous ? (
              <Link href={docsHref(previous.id)}>
                <LuArrowLeft />
                <span>
                  <small>Previous</small>
                  <strong>{previous.title}</strong>
                </span>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={docsHref(next.id)}>
                <span>
                  <small>Next</small>
                  <strong>{next.title}</strong>
                </span>
                <LuArrowRight />
              </Link>
            )}
          </nav>
        </div>
        <DocsContents
          key={topic.id}
          sections={sections.map(({ id, title }) => ({ id, title }))}
        />
      </div>
      <footer className={styles.footer}>
        <span>Markform documentation</span>
        <span>Powered by Softsurface UI</span>
      </footer>
    </article>
  );
}
