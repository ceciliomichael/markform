"use client";

import {
  LuBookOpen,
  LuBot,
  LuChevronDown,
  LuDownload,
  LuFilePlus2,
  LuFolderOpen,
  LuMoon,
  LuSun,
  LuWorkflow,
} from "react-icons/lu";
import { Button, IconButton } from "@/components/ui/components/button/Button";
import { DropdownMenu } from "@/components/ui/components/dropdown-menu/DropdownMenu";
import type { StudioTheme } from "./documentStorage";
import styles from "./StudioHeader.module.css";

interface StudioHeaderProps {
  theme: StudioTheme;
  onThemeChange: (theme: StudioTheme) => void;
  onNew: () => void;
  onImport: () => void;
  onDownload: () => void;
  onExamples: () => void;
  onInstructions: () => void;
}

export function StudioHeader({
  theme,
  onThemeChange,
  onNew,
  onImport,
  onDownload,
  onExamples,
  onInstructions,
}: StudioHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <span className={styles.mark}>
          <LuWorkflow aria-hidden="true" />
        </span>
        <div className={styles.brandText}>
          <strong>markform.</strong>
          <span>Powered by Softsurface UI</span>
        </div>
      </div>
      <div className={styles.actions}>
        <DropdownMenu
          label="File"
          triggerProps={{ variant: "ghost", size: "sm" }}
          triggerContent={
            <>
              <span>File</span>
              <LuChevronDown />
            </>
          }
          items={[
            {
              id: "new",
              label: "New document",
              icon: <LuFilePlus2 />,
              onSelect: onNew,
            },
            {
              id: "import",
              label: "Import Markdown",
              icon: <LuFolderOpen />,
              onSelect: onImport,
            },
            {
              id: "download",
              label: "Download Markdown",
              icon: <LuDownload />,
              onSelect: onDownload,
            },
          ]}
        />
        <Button size="sm" variant="ghost" onClick={onExamples}>
          Examples
        </Button>
        <Button
          size="sm"
          variant="ghost"
          leadingIcon={<LuBookOpen />}
          onClick={() => window.open("/docs", "_blank", "noopener,noreferrer")}
        >
          Docs
        </Button>
        <IconButton
          size="sm"
          variant="ghost"
          label={theme === "dark" ? "Use light theme" : "Use dark theme"}
          onClick={() => onThemeChange(theme === "dark" ? "light" : "dark")}
        >
          {theme === "dark" ? <LuSun /> : <LuMoon />}
        </IconButton>
        <Button
          size="sm"
          variant="primary"
          leadingIcon={<LuBot />}
          onClick={onInstructions}
        >
          AI instructions
        </Button>
      </div>
    </header>
  );
}
