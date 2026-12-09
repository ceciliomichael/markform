"use client";

import { LuExpand, LuMinimize, LuSearch } from "react-icons/lu";
import { IconButton } from "@/components/ui/components/button/Button";
import { CodeEditor } from "@/components/ui/components/code-editor/CodeEditor";
import { Tooltip } from "@/components/ui/components/tooltip/Tooltip";
import { CopyButton } from "./CopyButton";
import styles from "./MarkdownEditor.module.css";

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  mobile: boolean;
  expanded: boolean;
  onToggleExpanded: () => void;
}

export function MarkdownEditor({
  value,
  onChange,
  mobile,
  expanded,
  onToggleExpanded,
}: MarkdownEditorProps) {
  const expandLabel = expanded
    ? "Restore split view"
    : "Expand Markdown editor";

  return (
    <CodeEditor
      aria-label="Markdown source"
      className={styles.editor}
      filename="Markdown editor"
      language="markdown"
      value={value}
      onValueChange={onChange}
      height="100%"
      background="var(--ss-panel)"
      fontSize={mobile ? 16 : 13}
      lineHeight={mobile ? 25 : 23}
      padding={12}
      tabSize={4}
      wordWrap
      toolbar={({ ready, openSearch }) => (
        <div className={styles.actions}>
          <Tooltip content="Find and replace" side="top">
            <IconButton
              label="Find and replace"
              size="sm"
              variant="ghost"
              disabled={!ready}
              onClick={() => openSearch(true)}
            >
              <LuSearch />
            </IconButton>
          </Tooltip>
          <CopyButton text={value} iconOnly />
          {!mobile && (
            <Tooltip content={expandLabel} side="top">
              <IconButton
                variant="ghost"
                size="sm"
                label={expandLabel}
                onClick={onToggleExpanded}
              >
                {expanded ? <LuMinimize /> : <LuExpand />}
              </IconButton>
            </Tooltip>
          )}
        </div>
      )}
    />
  );
}
