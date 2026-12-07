"use client";

import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import type { TextareaProps } from "../Input";
import { cx } from "../../../utilities/classes";
import { useMergedRef } from "../../../utilities/useMergedRef";
import { useFormReset } from "../../../utilities/useFormReset";
import s from "../Input.module.css";

function countLines(value: TextareaProps["value"]) {
  return String(value ?? "").split(/\r\n|\r|\n/).length;
}

/** Native textarea with a decorative, synchronized logical-line gutter. */
export function NumberedTextarea({
  className,
  variant = "default",
  value,
  defaultValue,
  ref,
  onChange,
  onValueChange,
  onScroll,
  form,
  ...props
}: Omit<TextareaProps, "lineNumbers">) {
  const field = useRef<HTMLTextAreaElement>(null);
  const gutter = useRef<HTMLSpanElement>(null);
  const numbers = useRef<HTMLSpanElement>(null);
  const mergedRef = useMergedRef(field, ref);
  const [uncontrolledCount, setUncontrolledCount] = useState(() =>
    countLines(defaultValue),
  );
  const count = value === undefined ? uncontrolledCount : countLines(value);
  const text = useMemo(
    () => Array.from({ length: count }, (_, i) => i + 1).join("\n"),
    [count],
  );
  const reset = useCallback(() => {
    if (value === undefined && field.current) {
      setUncontrolledCount(countLines(field.current.value));
    }
  }, [value]);
  useFormReset(field, reset, form);

  const syncScroll = useCallback(() => {
    if (field.current && numbers.current) {
      numbers.current.style.transform = `translateY(${-field.current.scrollTop}px)`;
    }
  }, []);

  const syncGeometry = useCallback(() => {
    const input = field.current;
    const surface = gutter.current;
    const labels = numbers.current;
    if (!input || !surface || !labels) return;
    const computed = getComputedStyle(input);
    // Keep the gutter inside the native border and above its horizontal scrollbar.
    surface.style.top =
      input.offsetTop + (parseFloat(computed.borderTopWidth) || 0) + "px";
    surface.style.left =
      input.offsetLeft + (parseFloat(computed.borderLeftWidth) || 0) + "px";
    surface.style.height = input.clientHeight + "px";
    const codeInset = Math.max(0, parseFloat(computed.paddingLeft) || 0);
    const gutterWidth = Math.max(0, codeInset - 4);
    surface.style.width = gutterWidth + "px";
    // Both native and overlay tracks use the measured inset, including
    // caller padding overrides and changes in the gutter's digit count.
    const trackInset = gutterWidth + "px";
    if (
      input.style.getPropertyValue("--ss-numbered-scrollbar-inset") !==
      trackInset
    ) {
      input.style.setProperty("--ss-numbered-scrollbar-inset", trackInset);
    }
    surface.style.borderTopLeftRadius = computed.borderTopLeftRadius;
    surface.style.borderBottomLeftRadius = computed.borderBottomLeftRadius;
    labels.style.fontFamily = computed.fontFamily;
    labels.style.fontSize = computed.fontSize;
    labels.style.fontWeight = computed.fontWeight;
    labels.style.lineHeight = computed.lineHeight;
    labels.style.letterSpacing = computed.letterSpacing;
    labels.style.paddingTop = computed.paddingTop;
    syncScroll();
  }, [syncScroll]);

  // Native value changes, caller styling, and resizing must not desynchronize
  // the number column. Observe the control, not the number content.
  useLayoutEffect(() => {
    if (value === undefined && field.current) {
      const nextCount = countLines(field.current.value);
      if (nextCount !== uncontrolledCount) setUncontrolledCount(nextCount);
    }
    syncGeometry();
  });
  useLayoutEffect(() => {
    const input = field.current;
    if (!input) return;
    const observer =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(syncGeometry);
    observer?.observe(input);
    const styleObserver =
      typeof MutationObserver === "undefined"
        ? undefined
        : new MutationObserver(syncGeometry);
    for (
      let node: HTMLElement | null = input;
      node;
      node = node.parentElement
    ) {
      styleObserver?.observe(node, {
        attributes: true,
        attributeFilter: ["class", "style", "data-theme"],
      });
    }
    let active = true;
    document.fonts?.ready.then(() => {
      if (active) syncGeometry();
    });
    document.fonts?.addEventListener("loadingdone", syncGeometry);
    window.addEventListener("resize", syncGeometry);
    return () => {
      active = false;
      observer?.disconnect();
      styleObserver?.disconnect();
      document.fonts?.removeEventListener("loadingdone", syncGeometry);
      window.removeEventListener("resize", syncGeometry);
    };
  }, [syncGeometry]);

  return (
    <span
      className={s.numberedWrap}
      data-line-numbered=""
      style={
        {
          "--ss-textarea-gutter": Math.max(2, String(count).length) + "ch",
        } as CSSProperties
      }
    >
      <textarea
        ref={mergedRef}
        className={cx(s.field, s.textarea, s[variant], s.numbered, className)}
        {...props}
        form={form}
        value={value}
        defaultValue={defaultValue}
        wrap="off"
        onChange={(event) => {
          if (value === undefined)
            setUncontrolledCount(countLines(event.currentTarget.value));
          onChange?.(event);
          onValueChange?.(event.currentTarget.value);
        }}
        onScroll={(event) => {
          syncScroll();
          onScroll?.(event);
        }}
      />
      <span
        ref={gutter}
        className={s.numberGutter}
        data-line-number-gutter=""
        aria-hidden="true"
      >
        <span ref={numbers} className={s.lineNumbers}>
          {text}
        </span>
      </span>
    </span>
  );
}
