"use client";

import { type KeyboardEvent, useRef, useState } from "react";
import { LuSearch, LuX } from "react-icons/lu";
import { Button, IconButton } from "@/components/ui/components/button/Button";
import { Input, Textarea } from "@/components/ui/components/input/Input";
import styles from "./MarkdownEditor.module.css";

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export function MarkdownEditor({ value, onChange }: MarkdownEditorProps) {
  const field = useRef<HTMLTextAreaElement>(null);
  const searchField = useRef<HTMLInputElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [replacement, setReplacement] = useState("");
  const [feedback, setFeedback] = useState("");

  function openSearch() {
    setSearchOpen(true);
    setFeedback("");
    requestAnimationFrame(() => searchField.current?.focus());
  }

  function findNext() {
    const input = field.current;
    if (!input || !query) return;
    const start = value.indexOf(query, input.selectionEnd);
    const index = start < 0 ? value.indexOf(query) : start;
    if (index < 0) {
      setFeedback("No matches");
      return;
    }
    input.focus();
    input.setSelectionRange(index, index + query.length);
    setFeedback("Match selected");
  }

  function replaceAll() {
    if (!query) return;
    const parts = value.split(query);
    if (parts.length < 2) {
      setFeedback("No matches");
      return;
    }
    onChange(parts.join(replacement));
    setFeedback(`${parts.length - 1} replaced`);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "f") {
      event.preventDefault();
      openSearch();
      return;
    }
    if (
      event.key !== "Enter" ||
      event.shiftKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.nativeEvent.isComposing
    )
      return;
    const input = event.currentTarget;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const line = value.slice(
      value.lastIndexOf("\n", Math.max(0, start - 1)) + 1,
      start,
    );
    const indent = line.match(/^\s*/)?.[0] ?? "";
    if (!indent) return;
    event.preventDefault();
    const inserted = "\n" + indent;
    input.setRangeText(inserted, start, end, "end");
    onChange(input.value);
  }

  return (
    <div className={styles.root}>
      {searchOpen && (
        <div className={styles.search}>
          <Input
            ref={searchField}
            size="sm"
            aria-label="Find text"
            placeholder="Find"
            value={query}
            onValueChange={(next) => {
              setQuery(next);
              setFeedback("");
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") findNext();
            }}
          />
          <Input
            size="sm"
            aria-label="Replacement text"
            placeholder="Replace with"
            value={replacement}
            onValueChange={setReplacement}
          />
          <Button size="sm" onClick={findNext} disabled={!query}>
            Find next
          </Button>
          <Button size="sm" onClick={replaceAll} disabled={!query}>
            Replace all
          </Button>
          <IconButton
            label="Close search"
            size="sm"
            variant="ghost"
            onClick={() => {
              setSearchOpen(false);
              field.current?.focus();
            }}
          >
            <LuX />
          </IconButton>
          <span className={styles.feedback} aria-live="polite">
            {feedback}
          </span>
        </div>
      )}
      <div className={styles.surface}>
        <Textarea
          ref={field}
          aria-label="Markdown source"
          className={styles.editor}
          variant="default"
          lineNumbers
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          value={value}
          onValueChange={onChange}
          onKeyDown={handleKeyDown}
          placeholder="Write Markdown or paste a diagram from your AI agent..."
        />
      </div>
      <div className={styles.footer}>
        <span>
          {value.split("\n").length} lines · {value.length.toLocaleString()}{" "}
          characters
        </span>
        <IconButton
          label="Find and replace"
          title="Find and replace (Ctrl+F)"
          size="sm"
          variant="ghost"
          onClick={openSearch}
        >
          <LuSearch />
        </IconButton>
      </div>
    </div>
  );
}
