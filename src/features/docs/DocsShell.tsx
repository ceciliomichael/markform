"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import {
  LuArrowUpRight,
  LuMenu,
  LuMoon,
  LuSearch,
  LuSun,
  LuWorkflow,
} from "react-icons/lu";
import { AppDialog } from "@/components/AppDialog";
import { RepositoryLink } from "@/components/RepositoryLink";
import { Button, IconButton } from "@/components/ui/components/button/Button";
import { Tooltip } from "@/components/ui/components/tooltip/Tooltip";
import {
  readDocument,
  type StudioTheme,
} from "@/features/studio/documentStorage";
import { DocsSearch } from "./DocsSearch";
import styles from "./DocsShell.module.css";
import { DocsSidebar } from "./DocsSidebar";
import type { DocsSearchEntry } from "./topics";

const THEME_KEY = "markform:docs-theme";

export function DocsShell({
  children,
  entries,
}: {
  children: ReactNode;
  entries: DocsSearchEntry[];
}) {
  const pathname = usePathname();
  const active = pathname.split("/")[2] || "introduction";
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<StudioTheme>("light");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(THEME_KEY);
      const next =
        stored === "light" || stored === "dark"
          ? stored
          : (readDocument()?.theme ?? "light");
      setTheme(next);
      document.documentElement.dataset.theme = next;
    } catch {}
    function shortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setMenuOpen(false);
        setSearchOpen(true);
      }
    }
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, []);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {}
  }

  return (
    <div className={styles.site}>
      <a href="#docs-main" className={styles.skip}>
        Skip to content
      </a>
      <header className={styles.header}>
        <div className={styles.brand}>
          <Tooltip
            content="Open navigation"
            side="bottom"
            className={styles.mobileMenu}
          >
            <IconButton
              variant="ghost"
              label="Open navigation"
              onClick={() => setMenuOpen(true)}
            >
              <LuMenu />
            </IconButton>
          </Tooltip>
          <Link href="/docs" className={styles.brandLink}>
            <span className={styles.mark}>
              <LuWorkflow aria-hidden="true" />
            </span>
            <strong>markform.</strong>
            <span className={styles.brandDivider} aria-hidden="true">
              /
            </span>
            <span className={styles.brandDocs}>Docs</span>
          </Link>
        </div>
        <nav className={styles.primaryNav} aria-label="Primary navigation">
          <Link href="/docs" aria-current="page">
            Documentation
          </Link>
          <Link href="/">
            Editor <LuArrowUpRight aria-hidden="true" />
          </Link>
        </nav>
        <div className={styles.actions}>
          <Button
            variant="secondary"
            className={styles.desktopSearch}
            leadingIcon={<LuSearch />}
            onClick={() => setSearchOpen(true)}
          >
            Search docs <kbd>Ctrl K</kbd>
          </Button>
          <Tooltip
            content="Search documentation"
            side="bottom"
            className={styles.mobileSearch}
          >
            <IconButton
              variant="ghost"
              label="Search documentation"
              onClick={() => setSearchOpen(true)}
            >
              <LuSearch />
            </IconButton>
          </Tooltip>
          <RepositoryLink />
          <Tooltip
            content={theme === "dark" ? "Use light theme" : "Use dark theme"}
            side="bottom"
          >
            <IconButton
              variant="ghost"
              label={theme === "dark" ? "Use light theme" : "Use dark theme"}
              onClick={toggleTheme}
            >
              {theme === "dark" ? <LuSun /> : <LuMoon />}
            </IconButton>
          </Tooltip>
        </div>
      </header>
      <div className={styles.layout}>
        <aside className={styles.sidebar} data-docs-sidebar="">
          <div className={styles.sidebarIntro}>
            <span>Documentation</span>
            <small>Powered by Softsurface UI</small>
          </div>
          <DocsSidebar key={active} active={active} />
        </aside>
        <main id="docs-main" tabIndex={-1} className={styles.main}>
          {children}
        </main>
      </div>
      <AppDialog
        title="Documentation"
        size="lg"
        open={menuOpen}
        onOpenChange={setMenuOpen}
      >
        <div className={styles.mobileNavigation}>
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className={styles.mobileEditor}
          >
            Open editor <LuArrowUpRight />
          </Link>
          <DocsSidebar active={active} onNavigate={() => setMenuOpen(false)} />
        </div>
      </AppDialog>
      <DocsSearch
        entries={entries}
        open={searchOpen}
        onOpenChange={setSearchOpen}
      />
    </div>
  );
}
