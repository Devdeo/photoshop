// src/core/file/imageExporter.ts
import { renderDocument } from "../rendering/renderer";
import type { DocumentState } from "@/core/document/types";

export async function exportDocumentAsPNG(doc: DocumentState): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = doc.meta.width;
  canvas.height = doc.meta.height;
  const ctx = canvas.getContext("2d")!;

  // We pass 0 for time as we don't want animations in the export
  renderDocument(ctx, doc, null, 0);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob!), "image/png");
  });
}
