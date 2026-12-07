const DOCUMENT_KEY = "softsurface-studio:document:v1";

export type StudioTheme = "light" | "dark";
export interface SavedDocument {
  source: string;
  theme: StudioTheme;
}

export function readDocument(): SavedDocument | null {
  const raw = window.localStorage.getItem(DOCUMENT_KEY);
  if (!raw) return null;
  const value: unknown = JSON.parse(raw);
  if (
    typeof value === "object" &&
    value !== null &&
    "source" in value &&
    typeof value.source === "string" &&
    "theme" in value &&
    (value.theme === "light" || value.theme === "dark")
  ) {
    return { source: value.source, theme: value.theme };
  }
  return null;
}

export function saveDocument(document: SavedDocument) {
  window.localStorage.setItem(DOCUMENT_KEY, JSON.stringify(document));
}
