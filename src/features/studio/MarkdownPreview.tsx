"use client";

import {
  Children,
  cloneElement,
  isValidElement,
  memo,
  type ReactNode,
} from "react";
import { LuFileText } from "react-icons/lu";
import {
  Markdown,
  MarkdownParagraph,
} from "@/components/ui/components/markdown/Markdown";
import styles from "./MarkdownPreview.module.css";

function preserveTextLines(children: ReactNode): ReactNode {
  let afterHardBreak = false;
  return Children.map(children, (child) => {
    if (typeof child === "string") {
      // react-markdown emits a newline after an existing hard break.
      // Do not turn that newline into a second break.
      const text = afterHardBreak ? child.replace(/^\n/, "") : child;
      afterHardBreak = false;
      return Children.map(text.split("\n"), (line, index) => (
        <>
          {index > 0 && <br />}
          {line}
        </>
      ));
    }
    afterHardBreak = isValidElement(child) && child.type === "br";
    if (
      isValidElement<{ children?: ReactNode; node?: { tagName?: string } }>(
        child,
      )
    ) {
      const tag = child.props.node?.tagName ?? child.type;
      if (
        ["a", "strong", "em", "del", "sup", "sub"].some((name) => name === tag)
      ) {
        return cloneElement(child, {
          children: preserveTextLines(child.props.children),
        });
      }
    }
    return child;
  });
}

const previewComponents: NonNullable<
  React.ComponentProps<typeof Markdown>["components"]
> = {
  p: ({ node: _node, children, ...props }) => (
    <MarkdownParagraph {...props}>
      {preserveTextLines(children)}
    </MarkdownParagraph>
  ),
};

export const MarkdownPreview = memo(function MarkdownPreview({
  content,
}: {
  content: string;
}) {
  return (
    <div className={styles.viewport}>
      {content.trim() ? (
        <div className={styles.document}>
          <Markdown
            content={content}
            idPrefix="studio-preview"
            className={styles.markdown}
            components={previewComponents}
          />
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
