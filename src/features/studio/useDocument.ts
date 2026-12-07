"use client";

import { useEffect, useState } from "react";
import {
  readDocument,
  type StudioTheme,
  saveDocument,
} from "./documentStorage";
import { initialDocument } from "./examples";

export function useDocument() {
  const [source, setSource] = useState(initialDocument);
  const [theme, setTheme] = useState<StudioTheme>("light");
  const [ready, setReady] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [preview, setPreview] = useState(initialDocument);

  useEffect(() => {
    try {
      const saved = readDocument();
      if (saved) {
        setSource(saved.source);
        setTheme(saved.theme);
        setPreview(saved.source);
      }
    } catch {
      setStorageAvailable(false);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.dataset.theme = theme;
    try {
      saveDocument({ source, theme });
      setStorageAvailable(true);
    } catch {
      setStorageAvailable(false);
    }
  }, [ready, source, theme]);

  useEffect(() => {
    const timeout = window.setTimeout(() => setPreview(source), 180);
    return () => window.clearTimeout(timeout);
  }, [source]);

  return {
    source,
    setSource,
    theme,
    setTheme,
    preview,
    ready,
    storageAvailable,
  };
}
