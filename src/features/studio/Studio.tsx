"use client";

import {
  type ChangeEvent,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  LuCheck,
  LuCopy,
  LuExpand,
  LuMinimize,
  LuPanelLeft,
  LuPanelRight,
} from "react-icons/lu";
import { Button, IconButton } from "@/components/ui/components/button/Button";
import { Dialog } from "@/components/ui/components/dialog/Dialog";
import {
  Resizable,
  ResizableHandle,
  ResizablePanel,
} from "@/components/ui/components/resizable/Resizable";
import { Toast } from "@/components/ui/components/toast/Toast";
import { AgentInstructionsDialog } from "./AgentInstructionsDialog";
import { ExamplesDialog } from "./ExamplesDialog";
import { MarkdownEditor } from "./MarkdownEditor";
import { MarkdownPreview } from "./MarkdownPreview";
import styles from "./Studio.module.css";
import { StudioHeader } from "./StudioHeader";
import { useDocument } from "./useDocument";

type Panel = "editor" | "preview";
type Notice = { text: string; id: number };
type PendingDocument = { source: string; title: string; description: string };

const MOBILE_QUERY = "(max-width: 768px)";
function subscribeMobile(onChange: () => void) {
  const media = window.matchMedia(MOBILE_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}
function getMobileSnapshot() {
  return window.matchMedia(MOBILE_QUERY).matches;
}
function getServerMobileSnapshot() {
  return false;
}

export function Studio() {
  const {
    source,
    setSource,
    preview,
    theme,
    setTheme,
    ready,
    storageAvailable,
  } = useDocument();
  const isMobile = useSyncExternalStore(
    subscribeMobile,
    getMobileSnapshot,
    getServerMobileSnapshot,
  );
  const [panelSizes, setPanelSizes] = useState([45, 55]);
  const [examplesOpen, setExamplesOpen] = useState(false);
  const [instructionsOpen, setInstructionsOpen] = useState(false);
  const [mobilePanel, setMobilePanel] = useState<Panel>("editor");
  const [expanded, setExpanded] = useState<Panel | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [pending, setPending] = useState<PendingDocument | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const noticeId = useRef(0);
  const visiblePanel = isMobile ? mobilePanel : expanded;

  function notify(text: string) {
    noticeId.current += 1;
    setNotice({ text, id: noticeId.current });
  }

  function requestReplace(next: PendingDocument) {
    if (!source.trim() || source === next.source) {
      setSource(next.source);
      return;
    }
    setPending(next);
  }

  async function copySource() {
    try {
      await navigator.clipboard.writeText(source);
      notify("Markdown copied");
    } catch {
      notify("Clipboard unavailable. Select and copy the source manually.");
    }
  }

  function download() {
    const url = URL.createObjectURL(
      new Blob([source], { type: "text/markdown;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "diagram.md";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify("Markdown downloaded");
  }

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    try {
      if (file.size > 1_000_000) {
        notify("Choose a Markdown file smaller than 1 MB.");
        return;
      }
      const content = await file.text();
      requestReplace({
        source: content,
        title: "Import Markdown?",
        description:
          "This will replace the current document. Download a copy first if you need to keep it.",
      });
    } catch {
      notify("Unable to read the selected file.");
    }
  }

  function toggleExpanded(panel: Panel) {
    setExpanded((current) => (current === panel ? null : panel));
    setMobilePanel(panel);
  }

  return (
    <main className={styles.studio}>
      <StudioHeader
        theme={theme}
        onThemeChange={setTheme}
        onNew={() =>
          requestReplace({
            source: "",
            title: "Start a new document?",
            description:
              "The current document will be replaced with a blank editor.",
          })
        }
        onImport={() => input.current?.click()}
        onDownload={download}
        onExamples={() => setExamplesOpen(true)}
        onInstructions={() => setInstructionsOpen(true)}
      />
      <input
        ref={input}
        type="file"
        accept=".md,.markdown,.txt,text/markdown,text/plain"
        onChange={importFile}
        hidden
      />
      <Resizable
        className={styles.workspace}
        value={panelSizes}
        onValueChange={setPanelSizes}
      >
        <ResizablePanel
          className={styles.panel}
          role="region"
          aria-label="Markdown editor"
          minSize={25}
          maxSize={75}
          hidden={visiblePanel === "preview"}
        >
          <div className={styles.panelHeader}>
            <div className={styles.panelTitle}>
              <LuPanelLeft aria-hidden="true" />
              <strong>Markdown editor</strong>
            </div>
            <div className={styles.panelActions}>
              <Button
                variant="ghost"
                size="sm"
                leadingIcon={<LuCopy />}
                onClick={copySource}
              >
                Copy
              </Button>
              <IconButton
                variant="ghost"
                size="sm"
                label={
                  expanded === "editor" ? "Restore split view" : "Expand editor"
                }
                onClick={() => toggleExpanded("editor")}
              >
                {expanded === "editor" ? <LuMinimize /> : <LuExpand />}
              </IconButton>
            </div>
          </div>
          <MarkdownEditor value={source} onChange={setSource} />
        </ResizablePanel>
        <ResizableHandle
          aria-label="Resize editor and preview"
          onDoubleClick={() => setPanelSizes([45, 55])}
        />
        <ResizablePanel
          className={styles.panel}
          role="region"
          aria-label="Live preview"
          minSize={25}
          maxSize={75}
          hidden={visiblePanel === "editor"}
        >
          <div className={styles.panelHeader}>
            <div className={styles.panelTitle}>
              <LuPanelRight aria-hidden="true" />
              <strong>Live preview</strong>
              <span className={styles.liveDot} aria-hidden="true" />
            </div>
            <div className={styles.panelActions}>
              <IconButton
                variant="ghost"
                size="sm"
                label={
                  expanded === "preview"
                    ? "Restore split view"
                    : "Expand preview"
                }
                onClick={() => toggleExpanded("preview")}
              >
                {expanded === "preview" ? <LuMinimize /> : <LuExpand />}
              </IconButton>
            </div>
          </div>
          <MarkdownPreview content={preview} />
          <div className={styles.previewFooter}>
            <span>
              {ready
                ? storageAvailable
                  ? "Saved on this device"
                  : "Local storage unavailable"
                : "Restoring document…"}
            </span>
            {ready && storageAvailable && <LuCheck aria-hidden="true" />}
          </div>
        </ResizablePanel>
      </Resizable>
      <nav className={styles.mobileNav} aria-label="Workspace panels">
        <Button
          variant={mobilePanel === "editor" ? "primary" : "ghost"}
          aria-pressed={mobilePanel === "editor"}
          leadingIcon={<LuPanelLeft />}
          onClick={() => {
            setMobilePanel("editor");
            setExpanded(null);
          }}
        >
          Editor
        </Button>
        <Button
          variant={mobilePanel === "preview" ? "primary" : "ghost"}
          aria-pressed={mobilePanel === "preview"}
          leadingIcon={<LuPanelRight />}
          onClick={() => {
            setMobilePanel("preview");
            setExpanded(null);
          }}
        >
          Preview
        </Button>
      </nav>
      <ExamplesDialog
        open={examplesOpen}
        onOpenChange={setExamplesOpen}
        onInsert={(content) => {
          setSource(source.trimEnd() + (source.trim() ? "\n\n" : "") + content);
          notify("Example inserted");
        }}
        onReplace={(content) =>
          requestReplace({
            source: content,
            title: "Replace this document?",
            description:
              "The selected example will replace the current Markdown.",
          })
        }
      />
      <AgentInstructionsDialog
        open={instructionsOpen}
        onOpenChange={setInstructionsOpen}
        onNotify={notify}
      />
      <Dialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) setPending(null);
        }}
        title={pending?.title ?? "Replace document?"}
        description={pending?.description}
        actions={
          <>
            <Button variant="ghost" onClick={() => setPending(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (pending) setSource(pending.source);
                setPending(null);
              }}
            >
              Replace document
            </Button>
          </>
        }
      />
      {notice && (
        <Toast
          key={notice.id}
          title={notice.text}
          open
          duration={3500}
          onOpenChange={(open) => {
            if (!open) setNotice(null);
          }}
        />
      )}
    </main>
  );
}
