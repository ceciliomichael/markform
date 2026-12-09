"use client";

import { useEffect } from "react";

export function PwaSetup() {
  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" ||
      !window.isSecureContext ||
      !("serviceWorker" in navigator)
    )
      return;
    navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .catch((error) => {
        console.warn("Markform offline setup unavailable", error);
      });
  }, []);
  return null;
}
