"use client";

import { memo } from "react";
import { LuFileText } from "react-icons/lu";
import { DiagramGallery } from "@/components/ui/components/diagram/Diagram";
import { Markdown } from "@/components/ui/components/markdown/Markdown";
import styles from "./MarkdownPreview.module.css";

export const MarkdownPreview = memo(function MarkdownPreview({
  content,
}: {
  content: string;
}) {
  return (
    <div className={styles.viewport}>
      {content.trim() ? (
        <div className={styles.document}>
          <DiagramGallery>
            <Markdown
              content={content}
              idPrefix="studio-preview"
              preserveWhitespace
            />
          </DiagramGallery>
        </div>
      ) : (
        <div className={styles.empty}>
          <LuFileText size={28} aria-hidden="true" />
          <strong>Your preview appears here</strong>
          <span>
            Write Markdown or choose a diagram example to get started.
          </span>
        </div>
      )}
    </div>
  );
});
