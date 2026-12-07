"use client";

import { useEffect, useState } from "react";
import styles from "./DocsArticle.module.css";

export function DocsContents({
  sections,
}: {
  sections: { id: string; title: string }[];
}) {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    function sync() {
      let current = sections[0]?.id;
      for (const section of sections) {
        const element = document.getElementById(section.id);
        if (element && element.getBoundingClientRect().top <= 160)
          current = section.id;
      }
      const last = sections.at(-1);
      if (
        last &&
        window.scrollY > 0 &&
        window.scrollY + window.innerHeight >=
          document.documentElement.scrollHeight - 3
      )
        current = last.id;
      setActive(current);
    }
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [sections]);

  return (
    <aside className={styles.contents}>
      <details open>
        <summary>On this page</summary>
        <nav aria-label="On this page">
          {sections.map((section) => (
            <a
              key={section.id}
              href={"#" + section.id}
              aria-current={active === section.id ? "location" : undefined}
            >
              {section.title}
            </a>
          ))}
        </nav>
      </details>
      <div className={styles.referenceLinks}>
        <a href="/llms-full.txt">AI generation guide</a>
        <a href="/llms.txt">llms.txt</a>
      </div>
    </aside>
  );
}
