"use client";

import {
  Dialog,
  type DialogProps,
} from "@/components/ui/components/dialog/Dialog";
import styles from "./AppDialog.module.css";

export function AppDialog({
  mobile = "inset",
  className,
  ...props
}: DialogProps & { mobile?: "inset" | "sheet" }) {
  return (
    <Dialog
      {...props}
      className={[styles.dialog, className].filter(Boolean).join(" ")}
      data-mobile={mobile}
    />
  );
}
