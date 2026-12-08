import { useState } from "react";
import { IconButton, Button } from "../button/Button";
import { Tooltip } from "../tooltip/Tooltip";
import type { ElementProps } from "../../utilities/types";
import { CloseIcon } from "../../utilities/CloseIcon";
import s from "./Diagram.module.css";
export interface DiagramToolbarProps extends ElementProps<"div", "children"> {
  zoom: number;
  onZoomChange: (zoom: number) => void;
  onFit: () => void;
  onReset?: () => void;
  onExport: () => void | Promise<void>;
  onSave?: () => void | Promise<void>;
  onClose?: () => void;
  onExpand?: () => void;
  onSource?: () => void;
  showingSource?: boolean;
  disabled?: boolean;
}
export function DiagramToolbar({
  zoom,
  onZoomChange,
  onFit,
  onReset,
  onExport,
  onSave,
  onClose,
  onExpand,
  onSource,
  showingSource,
  disabled,
  ...props
}: DiagramToolbarProps) {
  const [copyStatus, setCopyStatus] = useState<
    "idle" | "copying" | "copied" | "error"
  >("idle");
  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const saveLabel =
    saveStatus === "saving"
      ? "Saving image"
      : saveStatus === "saved"
        ? "Save image again"
        : saveStatus === "error"
          ? "Save unavailable; retry"
          : "Save image";
  const exporting = copyStatus === "copying" || saveStatus === "saving";
  const copyLabel =
    copyStatus === "copied"
      ? "Image copied"
      : copyStatus === "error"
        ? "Copy unavailable"
        : copyStatus === "copying"
          ? "Copying image"
          : "Copy as image";
  return (
    <div
      {...props}
      className={[s.toolbar, props.className].filter(Boolean).join(" ")}
    >
      {onSource && (
        <Button variant="ghost" size="sm" onClick={onSource}>
          {showingSource ? "Diagram" : "Source"}
        </Button>
      )}
      <Tooltip content="Zoom out">
        <IconButton
          label="Zoom out"
          size="sm"
          variant="ghost"
          disabled={disabled || zoom <= 0.25}
          onClick={() => onZoomChange(Math.max(0.25, zoom - 0.25))}
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="var(--ss-stroke-width, 1.5px)"
          >
            <path d="M3 8h10" />
          </svg>
        </IconButton>
      </Tooltip>
      <span className={s.zoomValue} aria-live="polite">
        {Math.round(zoom * 100)}%
      </span>
      <Tooltip content="Zoom in">
        <IconButton
          label="Zoom in"
          size="sm"
          variant="ghost"
          disabled={disabled || zoom >= 3}
          onClick={() => onZoomChange(Math.min(3, zoom + 0.25))}
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="var(--ss-stroke-width, 1.5px)"
          >
            <path d="M3 8h10M8 3v10" />
          </svg>
        </IconButton>
      </Tooltip>
      <Tooltip content="Fit and center diagram">
        <IconButton
          label="Fit to view"
          size="sm"
          variant="ghost"
          disabled={disabled}
          onClick={onFit}
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="var(--ss-stroke-width, 1.5px)"
          >
            <path d="M2 6V2h4m4 0h4v4m0 4v4h-4m-4 0H2v-4" />
            <rect x="5" y="5" width="6" height="6" rx="1" />
          </svg>
        </IconButton>
      </Tooltip>
      {onReset && (
        <Tooltip content="Reset zoom and center diagram">
          <IconButton
            label="Reset zoom"
            size="sm"
            variant="ghost"
            disabled={disabled}
            onClick={onReset}
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="var(--ss-stroke-width, 1.5px)"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 3v4h4M3.4 6.6a5.5 5.5 0 1 1 0 3.8" />
            </svg>
          </IconButton>
        </Tooltip>
      )}
      <Tooltip content={copyLabel}>
        <IconButton
          label={copyLabel}
          size="sm"
          variant="ghost"
          disabled={disabled || exporting}
          onClick={async () => {
            setCopyStatus("copying");
            try {
              await onExport();
              setCopyStatus("copied");
            } catch {
              setCopyStatus("error");
            }
          }}
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="var(--ss-stroke-width, 1.5px)"
          >
            {copyStatus === "copied" ? (
              <path
                d="m3 8 3 3 7-7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : (
              <>
                <rect x="5" y="5" width="9" height="9" rx="1.5" />
                <path
                  d="M11 3H4a2 2 0 0 0-2 2v6M5 11l3-3 3 3 1.5-1.5L14 11"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </>
            )}
          </svg>
        </IconButton>
      </Tooltip>
      {onSave && (
        <Tooltip content={saveLabel}>
          <IconButton
            label={saveLabel}
            size="sm"
            variant="ghost"
            disabled={disabled || exporting}
            onClick={async () => {
              setSaveStatus("saving");
              try {
                await onSave();
                setSaveStatus("saved");
              } catch {
                setSaveStatus("error");
              }
            }}
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="var(--ss-stroke-width, 1.5px)"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M8 2v8m-3-3 3 3 3-3M2 11v2a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-2" />
            </svg>
          </IconButton>
        </Tooltip>
      )}
      {onExpand && (
        <Tooltip content="Expand diagram">
          <IconButton
            label="Expand diagram"
            size="sm"
            variant="ghost"
            disabled={disabled}
            onClick={onExpand}
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="var(--ss-stroke-width, 1.5px)"
            >
              <path d="M2 6V2h4m4 0h4v4m0 4v4h-4m-4 0H2v-4M2 2l4 4m8-4-4 4M2 14l4-4m8 4-4-4" />
            </svg>
          </IconButton>
        </Tooltip>
      )}
      {onClose && (
        <div className={s.closeAction}>
          <Tooltip content="Close expanded diagram">
            <IconButton
              label="Close dialog"
              size="sm"
              variant="ghost"
              onClick={onClose}
            >
              <CloseIcon />
            </IconButton>
          </Tooltip>
        </div>
      )}
    </div>
  );
}
