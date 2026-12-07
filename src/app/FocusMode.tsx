"use client";

import { useEffect } from "react";

const modifierKeys = new Set([
  "Alt",
  "AltGraph",
  "CapsLock",
  "Control",
  "Meta",
  "NumLock",
  "ScrollLock",
  "Shift",
  " ",
  "Spacebar",
]);

export function FocusMode() {
  useEffect(() => {
    const root = document.documentElement;

    function onPointerDown() {
      root.dataset.focusMode = "pointer";
    }

    function onKeyDown(event: KeyboardEvent) {
      if (
        !modifierKeys.has(event.key) &&
        event.code !== "Space" &&
        !event.isComposing
      ) {
        root.dataset.focusMode = "keyboard";
      }
    }

    root.dataset.focusMode = "pointer";
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown, true);
      delete root.dataset.focusMode;
    };
  }, []);

  return null;
}
