// src/core/file/projectSerializer.ts
import type { DocumentState } from "@/core/document/types";
import { getBitmap } from "../rendering/bitmapStore";

export function serializeProject(doc: DocumentState) {
  const layers = JSON.parse(JSON.stringify(doc.layers));

  const bitmaps: Record<string, string> = {};

  for (const id of Object.keys(layers)) {
    const layer = layers[id];
    if (layer.type === "raster") {
      const bmp = getBitmap(layer.bitmapId);
      if (bmp) {
        const canvas = document.createElement("canvas");
        canvas.width = bmp.width;
        canvas.height = bmp.height;

        const ctx = canvas.getContext("2d")!;
        ctx.putImageData(bmp, 0, 0);

        bitmaps[layer.bitmapId] = canvas.toDataURL("image/png");
      }
    }
  }

  return { doc, bitmaps };
}
