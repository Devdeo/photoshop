// src/core/export/rasterize.ts
import { renderDocument } from "@/core/rendering/renderer";
import type { DocumentState } from "@/core/document/types";

export async function rasterizeDocument(
  doc: DocumentState,
  widthScale = 1
): Promise<HTMLCanvasElement> {
  const w = Math.floor(doc.meta.width * widthScale);
  const h = Math.floor(doc.meta.height * widthScale);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Could not get canvas context for export");
  }

  ctx.scale(widthScale, widthScale);

  // full render using the existing document renderer
  // We pass 0 for time as we don't want animations in the export
  await renderDocument(ctx, doc, null, 0);

  return canvas;
}
