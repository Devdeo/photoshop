import { serializeDocument } from "@/core/file/projectSerializer";
import { renderDocument } from "@/core/rendering/renderer";
import type { DocumentState } from "@/core/document/types";

const KEY = "pixflow-autosave";

export function saveAutosave(doc: DocumentState) {
  const serialized = serializeDocument(doc);

  const canvas = document.createElement("canvas");
  canvas.width = 160;
  canvas.height = (doc.meta.height / doc.meta.width) * 160;
  const ctx = canvas.getContext("2d")!;
  renderDocument(ctx, doc, null, 0);
  const thumbnail = canvas.toDataURL("image/png");

  const payload = {
    doc: serialized.doc, 
    bitmaps: serialized.bitmaps,
    thumbnail,
    updatedAt: Date.now(),
  };

  try {
    localStorage.setItem(KEY, JSON.stringify(payload));
  } catch (e) {
    console.error("Failed to save to localStorage", e);
  }
}

export function loadAutosave(): null | {
  doc: DocumentState;
  bitmaps: Record<string, string>;
  thumbnail: string;
  updatedAt: number;
} {
  const raw = localStorage.getItem(KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearAutosave() {
  localStorage.removeItem(KEY);
}
