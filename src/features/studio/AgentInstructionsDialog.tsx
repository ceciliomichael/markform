"use client";

import { useEffect, useState } from "react";
import { LuExternalLink } from "react-icons/lu";
import { AppDialog } from "@/components/AppDialog";
import { Button } from "@/components/ui/components/button/Button";
import { Textarea } from "@/components/ui/components/input/Input";
import { CopyButton } from "./CopyButton";
import styles from "./Studio.module.css";

interface AgentInstructionsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AgentInstructionsDialog({
  open,
  onOpenChange,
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

  return (
    <AppDialog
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
          <CopyButton
            text={instructions}
            label="Copy AI instructions"
            variant="primary"
            size="md"
            disabled={!instructions || failed}
          />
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
    </AppDialog>
  );
}
