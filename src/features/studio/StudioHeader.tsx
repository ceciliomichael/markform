"use client";

import {
  LuBookOpen,
  LuDownload,
  LuFilePlus2,
  LuFolderOpen,
  LuGithub,
  LuLayoutGrid,
  LuMenu,
  LuMonitorDown,
  LuMoon,
  LuSparkles,
  LuSun,
  LuWorkflow,
} from "react-icons/lu";
import { RepositoryLink } from "@/components/RepositoryLink";
import { Button, IconButton } from "@/components/ui/components/button/Button";
import { DropdownMenu } from "@/components/ui/components/dropdown-menu/DropdownMenu";
import { Tooltip } from "@/components/ui/components/tooltip/Tooltip";
import { useInstallApp } from "@/features/pwa/useInstallApp";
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
  const dark = theme === "dark";
  const themeLabel = dark ? "Use light theme" : "Use dark theme";
  const { canInstall, install } = useInstallApp();
  const fileItems = [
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
    ...(canInstall
      ? [
          {
            id: "install",
            label: "Install Markform",
            icon: <LuMonitorDown />,
            separatorBefore: true,
            onSelect: install,
          },
        ]
      : []),
  ];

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
      <div className={styles.documentActions}>
        <DropdownMenu
          label="File"
          triggerProps={{ variant: "ghost", size: "sm" }}
          items={fileItems}
        />
        <Button size="sm" variant="ghost" onClick={onExamples}>
          Examples
        </Button>
        <Button
          size="sm"
          variant="ghost"
          aria-label="AI instructions"
          onClick={onInstructions}
        >
          AI guide
        </Button>
      </div>
      <div className={styles.utilityActions}>
        <Tooltip content="Documentation" side="bottom">
          <a
            className={styles.utilityLink}
            href="/docs"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Documentation (opens in a new tab)"
          >
            <LuBookOpen aria-hidden="true" />
          </a>
        </Tooltip>
        <Tooltip content={themeLabel} side="bottom">
          <IconButton
            size="sm"
            variant="ghost"
            label={themeLabel}
            onClick={() => onThemeChange(dark ? "light" : "dark")}
          >
            {dark ? <LuSun /> : <LuMoon />}
          </IconButton>
        </Tooltip>
        <RepositoryLink />
      </div>
      <div className={styles.mobileActions}>
        <Tooltip content={themeLabel} side="bottom">
          <IconButton
            size="lg"
            variant="ghost"
            label={themeLabel}
            onClick={() => onThemeChange(dark ? "light" : "dark")}
          >
            {dark ? <LuSun /> : <LuMoon />}
          </IconButton>
        </Tooltip>
        <DropdownMenu
          label="Open workspace menu"
          iconOnly
          align="end"
          triggerContent={<LuMenu />}
          triggerProps={{ variant: "ghost", size: "lg" }}
          items={[
            ...fileItems,
            {
              id: "examples",
              label: "Examples",
              icon: <LuLayoutGrid />,
              separatorBefore: true,
              onSelect: onExamples,
            },
            {
              id: "ai",
              label: "AI guide",
              icon: <LuSparkles />,
              onSelect: onInstructions,
            },
            {
              id: "docs",
              label: "Documentation",
              icon: <LuBookOpen />,
              separatorBefore: true,
              href: "/docs",
              renderLink: (props) => (
                <a {...props} target="_blank" rel="noopener noreferrer" />
              ),
            },
            {
              id: "github",
              label: "GitHub repository",
              icon: <LuGithub />,
              href: "https://github.com/ceciliomichael/markform",
              renderLink: (props) => (
                <a {...props} target="_blank" rel="noopener noreferrer" />
              ),
            },
          ]}
        />
      </div>
    </header>
  );
}
