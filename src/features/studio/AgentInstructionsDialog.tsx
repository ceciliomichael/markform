"use client";

import { useEffect, useState } from "react";
import { LuCopy, LuExternalLink } from "react-icons/lu";
import { Button } from "@/components/ui/components/button/Button";
import { Dialog } from "@/components/ui/components/dialog/Dialog";
import { Textarea } from "@/components/ui/components/input/Input";
import styles from "./Studio.module.css";

interface AgentInstructionsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNotify: (message: string) => void;
}

export function AgentInstructionsDialog({
  open,
  onOpenChange,
  onNotify,
}: AgentInstructionsDialogProps) {
  const [instructions, setInstructions] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    setFailed(false);
    fetch("/llms-full.txt", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Instructions unavailable");
        return response.text();
      })
      .then(setInstructions)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [open]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(instructions);
      onNotify("AI instructions copied");
    } catch {
      onNotify(
        "Clipboard unavailable. Select and copy the instructions manually.",
      );
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Create diagrams with AI"
      description="Give your AI agent the syntax guide, then describe the diagram you want. Paste its Markdown into the studio."
      size="lg"
      actions={
        <>
          <Button
            variant="ghost"
            leadingIcon={<LuExternalLink />}
            onClick={() =>
              window.open("/llms-full.txt", "_blank", "noopener,noreferrer")
            }
          >
            Open guide
          </Button>
          <Button
            variant="primary"
            leadingIcon={<LuCopy />}
            onClick={copy}
            disabled={!instructions || failed}
          >
            Copy AI instructions
          </Button>
        </>
      }
    >
      <div className={styles.agentInstructions}>
        <ol>
          <li>Copy the instructions below and send them to any AI agent.</li>
          <li>Describe the workflow, system, or architecture you need.</li>
          <li>Paste the generated Markdown into the editor.</li>
        </ol>
        <Textarea
          aria-label="AI generation instructions"
          readOnly
          rows={10}
          value={
            failed
              ? "The guide could not be loaded. Open the guide directly to try again."
              : instructions || "Loading instructions…"
          }
        />
      </div>
    </Dialog>
  );
}
