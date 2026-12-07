"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LuChevronDown } from "react-icons/lu";
import { Button } from "@/components/ui/components/button/Button";
import styles from "./DocsShell.module.css";
import { type DocsGroup, docsGroups, docsHref, docsTopics } from "./topics";

export function DocsSidebar({
  active,
  onNavigate,
}: {
  active: string;
  onNavigate?: () => void;
}) {
  const [collapsed, setCollapsed] = useState<
    Partial<Record<DocsGroup, boolean>>
  >({});
  const activeLink = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!activeLink.current) return;
    const link = activeLink.current;
    const sidebar = link.closest<HTMLElement>("[data-docs-sidebar]");
    if (!sidebar) return;
    const bounds = sidebar.getBoundingClientRect();
    const rect = link.getBoundingClientRect();
    if (rect.top < bounds.top) sidebar.scrollTop += rect.top - bounds.top - 12;
    else if (rect.bottom > bounds.bottom)
      sidebar.scrollTop += rect.bottom - bounds.bottom + 12;
  }, []);

  return (
    <nav className={styles.navigation} aria-label="Documentation topics">
      {docsGroups.map((group) => {
        const topics = docsTopics.filter((topic) => topic.group === group);
        const open = collapsed[group] === undefined ? true : !collapsed[group];
        return (
          <div className={styles.navGroup} key={group}>
            <Button
              variant="ghost"
              size="sm"
              className={styles.groupButton}
              aria-expanded={open}
              onClick={() =>
                setCollapsed((current) => ({ ...current, [group]: open }))
              }
              trailingIcon={
                <LuChevronDown
                  className={open ? styles.chevronOpen : styles.chevronClosed}
                />
              }
            >
              {group}
            </Button>
            <div className={styles.groupLinks} hidden={!open}>
              {topics.map((topic) => (
                <Link
                  key={topic.id}
                  ref={topic.id === active ? activeLink : undefined}
                  href={docsHref(topic.id)}
                  aria-current={topic.id === active ? "page" : undefined}
                  onClick={onNavigate}
                >
                  {topic.title}
                </Link>
              ))}
            </div>
          </div>
        );
      })}
    </nav>
  );
}
