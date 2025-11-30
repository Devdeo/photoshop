// src/core/raster/selection/clipboard.ts

import type { DocumentState, RasterLayer } from "@/core/document/types";
import { getSelectionMask } from "./selectionState";
import { getBitmap, setBitmap } from "@/core/rendering/bitmapStore";

let clipboardBitmap: ImageData | null = null;
let clipboardFormat = "pixflow/selection";

export function hasClipboard() {
  return clipboardBitmap !== null;
}

export function copySelectionFromDocument(
  doc: DocumentState,
  layerId: string
): boolean {
  const mask = getSelectionMask();
  if (!mask) return false;

  const layer = doc.layers[layerId] as RasterLayer;
  if (!layer || layer.type !== "raster") return false;

  const source = getBitmap(layer.bitmapId);
  if (!source) return false;

  let minX = source.width,
    minY = source.height,
    maxX = -1,
    maxY = -1;

  for (let y = 0; y < mask.height; y++) {
    for (let x = 0; x < mask.width; x++) {
      const mi = (y * mask.width + x) * 4;
      if (mask.data[mi] > 0) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return false;
  }

  const w = maxX - minX + 1;
  const h = maxY - minY + 1;

  const clipped = new ImageData(w, h);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sx = minX + x;
      const sy = minY + y;

      const mi = (sy * mask.width + sx) * 4;
      if (mask.data[mi] === 0) {
        continue;
      }

      const si = (sy * source.width + sx) * 4;
      const di = (y * w + x) * 4;

      clipped.data[di] = source.data[si];
      clipped.data[di + 1] = source.data[si + 1];
      clipped.data[di + 2] = source.data[si + 2];
      clipped.data[di + 3] = source.data[si + 3];
    }
  }

  clipboardBitmap = clipped;

  // Also write to system clipboard
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  canvas.getContext('2d')?.putImageData(clipped, 0, 0);
  canvas.toBlob(blob => {
    if (blob) {
      navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
    }
  });


  return true;
}

export async function pasteClipboardAsNewLayer(
  doc: DocumentState
): Promise<DocumentState | null> {

  // Try system clipboard first
  try {
    const items = await navigator.clipboard.read();
    for (const item of items) {
      for (const type of item.types) {
        if (type.startsWith("image/")) {
          const blob = await item.getType(type);
          const bmp = await new Promise<ImageData>((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
              const canvas = document.createElement('canvas');
              canvas.width = img.width;
              canvas.height = img.height;
              const ctx = canvas.getContext('2d');
              ctx?.drawImage(img, 0, 0);
              const data = ctx?.getImageData(0,0,img.width, img.height);
              if (data) resolve(data);
              else reject();
            }
            img.src = URL.createObjectURL(blob);
          });

          if (bmp) {
            clipboardBitmap = bmp;
            break;
          }
        }
      }
    }
  } catch(e) {
    console.warn("Could not read from system clipboard", e);
  }


  if (!clipboardBitmap) return null;

  const bitmapId = `clipboard-${Date.now()}-${Math.floor(
    Math.random() * 10000
  )}`;

  setBitmap(bitmapId, clipboardBitmap);

  const layerId = `layer-clip-${Date.now()}`;

  const newLayer: RasterLayer = {
    id: layerId,
    name: "Pasted Layer",
    type: "raster",
    visible: true,
    opacity: 1,
    blendMode: "normal",
    bitmapId,
    position: { x: 0, y: 0 },
    size: { width: clipboardBitmap.width, height: clipboardBitmap.height },
    rotation: 0
  };

  return {
    ...doc,
    layers: {
      ...doc.layers,
      [layerId]: newLayer,
    },
    layerOrder: [layerId, ...doc.layerOrder],
  };
}
