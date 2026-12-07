"use client";

/**
 * Keep native :focus-visible for target selection, but allow ordinary focus
 * feedback only after keyboard navigation rather than any key press.
 */
if (typeof document !== "undefined") {
  const root = document.documentElement;
  const installed = Symbol.for("softsurface.focusModality");
  if (!Reflect.get(document, installed)) {
    Reflect.set(document, installed, true);
    const pointer = () => {
      root.setAttribute("data-ss-input", "pointer");
    };
    const navigationKeys = new Set([
      "Tab",
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      "Home",
      "End",
      "PageUp",
      "PageDown",
    ]);
    const keyboard = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (navigationKeys.has(event.key)) {
        root.setAttribute("data-ss-input", "keyboard");
      }
    };
    document.addEventListener("pointerdown", pointer, {
      capture: true,
      passive: true,
    });
    document.addEventListener("wheel", pointer, {
      capture: true,
      passive: true,
    });
    document.addEventListener("keydown", keyboard, true);
  }
}

// A standalone server-rendered FileTree can load the same client policy
// without adding a DOM wrapper or changing its public ref target.
export function FocusModality() {
  return null;
}
