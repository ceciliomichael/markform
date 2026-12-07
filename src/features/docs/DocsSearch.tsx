"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { LuArrowUpRight, LuSearch } from "react-icons/lu";
import { Dialog } from "@/components/ui/components/dialog/Dialog";
import { Input } from "@/components/ui/components/input/Input";
import styles from "./DocsShell.module.css";
import { type DocsSearchEntry, docsHref } from "./topics";

function search(entries: DocsSearchEntry[], query: string) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return entries.slice(0, 8);
  return entries
    .map((entry) => {
      const title = entry.title.toLowerCase();
      const summary = (
        entry.group +
        " " +
        entry.description +
        " " +
        (entry.keywords ?? "")
      ).toLowerCase();
      const body = entry.text.toLowerCase();
      const score = terms.reduce(
        (sum, term) =>
          sum +
          (title.includes(term)
            ? 10
            : summary.includes(term)
              ? 5
              : body.includes(term)
                ? 1
                : 0),
        0,
      );
      return {
        entry,
        score,
        match: terms.every(
          (term) =>
            title.includes(term) ||
            summary.includes(term) ||
            body.includes(term),
        ),
      };
    })
    .filter((result) => result.match)
    .sort((a, b) => b.score - a.score)
    .slice(0, 20)
    .map((result) => result.entry);
}

export function DocsSearch({
  entries,
  open,
  onOpenChange,
}: {
  entries: DocsSearchEntry[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const selected = useRef<HTMLAnchorElement>(null);
  const router = useRouter();
  const results = useMemo(() => search(entries, query), [entries, query]);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => input.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]);

  function close() {
    setQuery("");
    setActive(0);
    onOpenChange(false);
  }

  return (
    <Dialog
      title="Search documentation"
      open={open}
      onOpenChange={(next) => (next ? onOpenChange(true) : close())}
      size="lg"
    >
      <div className={styles.searchDialog}>
        <Input
          ref={input}
          aria-label="Search documentation"
          placeholder="Search diagrams, charts, syntax..."
          leadingIcon={<LuSearch />}
          value={query}
          onValueChange={(value) => {
            setQuery(value);
            setActive(0);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              if (!results.length) return;
              event.preventDefault();
              const delta = event.key === "ArrowDown" ? 1 : -1;
              setActive(
                (previous) =>
                  (previous + delta + results.length) % results.length,
              );
              requestAnimationFrame(() =>
                selected.current?.scrollIntoView({ block: "nearest" }),
              );
            } else if (event.key === "Enter" && results[active]) {
              event.preventDefault();
              router.push(docsHref(results[active].id));
              close();
            }
          }}
        />
        <p className={styles.searchCount} aria-live="polite">
          {query.trim()
            ? results.length +
              (results.length === 1 ? " matching topic" : " matching topics")
            : "Suggested topics"}
        </p>
        <div className={styles.searchResults}>
          {results.map((result, i) => (
            <Link
              key={result.id}
              href={docsHref(result.id)}
              ref={i === active ? selected : undefined}
              data-active={i === active}
              onClick={close}
            >
              <span>
                <small>{result.group}</small>
                <strong>{result.title}</strong>
                <small>{result.description}</small>
              </span>
              <LuArrowUpRight aria-hidden="true" />
            </Link>
          ))}
          {!results.length && (
            <p className={styles.empty}>
              No matching topics. Try a diagram name or a syntax keyword.
            </p>
          )}
        </div>
        <div className={styles.searchHint}>
          <kbd>↑</kbd>
          <kbd>↓</kbd> Navigate <kbd>Enter</kbd> Open <kbd>Esc</kbd> Close
        </div>
      </div>
    </Dialog>
  );
}
