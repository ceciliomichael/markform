"use client";

import { useState } from "react";
import { LuSearch } from "react-icons/lu";
import { AppDialog } from "@/components/AppDialog";
import { Button } from "@/components/ui/components/button/Button";
import { Input } from "@/components/ui/components/input/Input";
import { docsTopics } from "../docs/topics";
import { type DiagramExample, exampleDocument, examples } from "./examples";
import styles from "./Studio.module.css";

interface ExamplesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInsert: (source: string) => void;
  onReplace: (source: string) => void;
}

export function ExamplesDialog({
  open,
  onOpenChange,
  onInsert,
  onReplace,
}: ExamplesDialogProps) {
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();
  const groups = (["Diagrams", "Charts"] as const).map((group) => ({
    group,
    examples: examples.filter((example) => {
      const family = docsTopics.find(
        (topic) => topic.id === example.id.split("-")[0],
      );
      return (
        family?.group === group &&
        [example.name, example.description, family.title, family.keywords]
          .join(" ")
          .toLowerCase()
          .includes(search)
      );
    }),
  }));
  function applyExample(example: DiagramExample, replace: boolean) {
    const source = exampleDocument(example);
    if (replace) onReplace(source);
    else onInsert(source);
    onOpenChange(false);
  }

  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Diagram and chart examples"
      description="Choose a working example. Insert it into your document or replace the current source."
      size="xl"
      className={styles.examplesDialog}
    >
      <div className={styles.exampleLibrary}>
        <div className={styles.exampleSearch}>
          <Input
            type="search"
            aria-label="Search examples"
            placeholder="Search diagrams and charts..."
            leadingIcon={<LuSearch />}
            value={query}
            onValueChange={setQuery}
          />
          <span className={styles.exampleCount} aria-live="polite">
            {groups.reduce((count, group) => count + group.examples.length, 0)}{" "}
            examples
          </span>
        </div>
        <section className={styles.exampleResults} aria-label="Example results">
          {groups.every(({ examples }) => examples.length === 0) && (
            <p>No matching examples.</p>
          )}
          {groups
            .filter(({ examples }) => examples.length > 0)
            .map(({ group, examples }) => (
              <section key={group} className={styles.exampleGroup}>
                <h3>
                  {group} ({examples.length})
                </h3>
                <div className={styles.exampleGrid}>
                  {examples.map((example) => (
                    <div className={styles.example} key={example.id}>
                      <strong>{example.name}</strong>
                      <span>{example.description}</span>
                      <div className={styles.exampleActions}>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => applyExample(example, false)}
                        >
                          Insert
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => applyExample(example, true)}
                        >
                          Replace
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
        </section>
      </div>
    </AppDialog>
  );
}
