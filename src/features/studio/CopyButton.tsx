"use client";

import { useEffect, useRef, useState } from "react";
import { LuCheck, LuCopy } from "react-icons/lu";
import {
  Button,
  type ButtonProps,
  IconButton,
} from "@/components/ui/components/button/Button";
import { Tooltip } from "@/components/ui/components/tooltip/Tooltip";
import styles from "./Studio.module.css";

interface CopyButtonProps
  extends Pick<ButtonProps, "variant" | "size" | "disabled"> {
  text: string;
  label?: string;
  iconOnly?: boolean;
}

export function CopyButton({
  text,
  label = "Copy",
  variant = "ghost",
  size = "sm",
  disabled,
  iconOnly = false,
}: CopyButtonProps) {
  const [feedback, setFeedback] = useState<{
    text: string;
    status: "copied" | "failed";
  } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const status = feedback?.text === text ? feedback.status : null;
  const caption =
    status === "copied"
      ? "Copied"
      : status === "failed"
        ? "Copy failed"
        : label;

  useEffect(
    () => () => {
      if (timer.current !== null) clearTimeout(timer.current);
    },
    [],
  );

  async function copy() {
    if (timer.current !== null) clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(text);
      setFeedback({ text, status: "copied" });
    } catch {
      setFeedback({ text, status: "failed" });
    }
    timer.current = setTimeout(() => setFeedback(null), 2000);
  }

  if (iconOnly) {
    const description =
      status === "copied"
        ? "Markdown copied"
        : status === "failed"
          ? "Copy failed; retry"
          : "Copy Markdown";
    return (
      <Tooltip content={description} side="top">
        <IconButton
          variant={variant}
          size={size}
          disabled={disabled}
          label={description}
          onClick={copy}
        >
          {status === "copied" ? <LuCheck /> : <LuCopy />}
          <span className={styles.copyAnnouncement} aria-live="polite">
            {status ? description : ""}
          </span>
        </IconButton>
      </Tooltip>
    );
  }

  return (
    <Tooltip
      content={
        status === "failed"
          ? "Clipboard unavailable. Try again or select and copy the text manually."
          : caption
      }
      side="top"
      className={styles.copyTooltip}
    >
      <Button
        variant={variant}
        size={size}
        disabled={disabled}
        leadingIcon={status === "copied" ? <LuCheck /> : <LuCopy />}
        onClick={copy}
      >
        <span className={styles.copyLabel}>
          <span aria-hidden="true" className={styles.copySizer}>
            {label}
          </span>
          <span aria-hidden="true" className={styles.copySizer}>
            Copied
          </span>
          <span aria-hidden="true" className={styles.copySizer}>
            Copy failed
          </span>
          <span aria-live="polite">{caption}</span>
        </span>
      </Button>
    </Tooltip>
  );
}
