// src/core/rendering/renderer.ts

import type { DocumentState } from "@/core/document/types";
import { getBitmap } from "./bitmapStore";

export function renderDocument(
  ctx: CanvasRenderingContext2D,
  doc: DocumentState | null
) {
  const { canvas } = ctx;

  // Clear background
  ctx.fillStyle = "#2b2b2b";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (!doc) return;

  // For each layer top → bottom
  [...doc.layerOrder].reverse().forEach((id) => {
    const layer = doc.layers[id];
    if (!layer.visible) return;

    if (layer.type === "raster") {
      const bitmap = getBitmap(layer.bitmapId);
      if (bitmap) {
        ctx.putImageData(bitmap, 0, 0);
      }
    }

    if (layer.type === "text") {
      ctx.fillStyle = layer.color;
      ctx.font = `${layer.fontSize}px system-ui`;
      ctx.fillText(layer.text, 40, 40);
    }
  });
}
