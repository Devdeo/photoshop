
"use client";

import type { Tool, PointerData, ToolContext } from "./ToolBase";
import { useEditorStore } from "@/state/useEditorStore";
import { useBrushSettings } from "@/state/useBrushSettings";
import { brushMask } from "@/core/rendering/brushUtils";
import { getSelectionMask } from "@/core/selection/selectionState";
import { getBitmap, ensureBitmap } from "@/core/rendering/bitmapStore";
import { clearLayerCache } from "../rendering/cacheStore";
import { markDirty } from "../rendering/dirtyTracker";
import { smoothPoints } from "./strokeSmoothing";

// module-level state
let samplePoint: { x: number; y: number } | null = null;

export function createCloneTool(): Tool {
  let drawing = false;
  let last = { x: 0, y: 0 };
  let baseBitmap: ImageData | null = null;
  let offset = { x: 0, y: 0 }; // from cursor to sample origin

  const paintDab = (bitmap: ImageData, x: number, y: number) => {
    if (!baseBitmap || !samplePoint) return;

    const { size, hardness, opacity } = useBrushSettings.getState();
    const radius = size / 2;
    const mask = getSelectionMask();
    const intX = Math.floor(x);
    const intY = Math.floor(y);

    for (let j = -radius; j <= radius; j++) {
      for (let i = -radius; i <= radius; i++) {
        const dstX = intX + i;
        const dstY = intY + j;

        if (mask) {
          if (dstX < 0 || dstY < 0 || dstX >= mask.width || dstY >= mask.height) continue;
          const mi = (dstY * mask.width + dstX) * 4;
          if (mask.data[mi] === 0) continue;
        }

        const falloff = brushMask(radius, hardness, i, j);
        if (falloff <= 0) continue;

        const srcX = Math.floor(dstX + offset.x);
        const srcY = Math.floor(dstY + offset.y);

        if (srcX < 0 || srcY < 0 || srcX >= baseBitmap.width || srcY >= baseBitmap.height) continue;

        const si = (srcY * baseBitmap.width + srcX) * 4;
        const di = (dstY * bitmap.width + dstX) * 4;

        const srcR = baseBitmap.data[si];
        const srcG = baseBitmap.data[si + 1];
        const srcB = baseBitmap.data[si + 2];
        const srcA = baseBitmap.data[si + 3];

        const blendAmount = falloff * opacity;

        const oldR = bitmap.data[di];
        const oldG = bitmap.data[di + 1];
        const oldB = bitmap.data[di + 2];
        const oldA = bitmap.data[di + 3];

        bitmap.data[di] = oldR + (srcR - oldR) * blendAmount;
        bitmap.data[di + 1] = oldG + (srcG - oldG) * blendAmount;
        bitmap.data[di + 2] = oldB + (srcB - oldB) * blendAmount;
        bitmap.data[di + 3] = oldA + (srcA - oldA) * blendAmount;
      }
    }
  }

  const onPointerDown = (e: PointerData, ctx: ToolContext) => {
    const { document: doc, activeLayerId } = useEditorStore.getState();

    if (!doc || !activeLayerId) return;
    const layer = doc.layers[activeLayerId];
    if (layer.type !== "raster") return;
    
    clearLayerCache(activeLayerId);

    // Alt+click (or secondary button) -> set sample
    if (e.altKey || e.buttons === 2) {
      samplePoint = { x: Math.floor(e.x), y: Math.floor(e.y) };
      // TODO: Render overlay to show sample point
      return;
    }
    
    if (e.buttons !== 1 || !samplePoint) return;

    const targetBitmap = ensureBitmap(layer.bitmapId, doc.meta.width, doc.meta.height);
    const srcBitmap = getBitmap(layer.bitmapId);
    if (!srcBitmap) return;

    baseBitmap = new ImageData(srcBitmap.data.slice(), srcBitmap.width, srcBitmap.height);

    offset = {
      x: samplePoint.x - Math.floor(e.x),
      y: samplePoint.y - Math.floor(e.y),
    };

    last = { x: e.x, y: e.y };
    drawing = true;
    ctx.history.pushHistory("Clone stroke");

    paintDab(targetBitmap, last.x, last.y);
    ctx.setDocument({...doc});
  };

  const onPointerMove = (e: PointerData, ctx: ToolContext) => {
    if (!drawing || e.buttons !== 1) return;

    const { document: doc, activeLayerId } = useEditorStore.getState();
    if (!doc || !activeLayerId) return;

    const layer = doc.layers[activeLayerId];
    if (layer.type !== "raster") return;

    clearLayerCache(activeLayerId);

    const bitmap = getBitmap(layer.bitmapId);
    if (!bitmap) return;
    
    const { size } = useBrushSettings.getState();
    const radius = size / 2;

    const currentPos = smoothPoints(last, {x: e.x, y: e.y});
    const dist = Math.hypot(currentPos.x - last.x, currentPos.y - last.y);
    const spacing = radius * 0.2;
    const steps = Math.max(1, Math.floor(dist / spacing));
    
    markDirty(
      Math.min(last.x, currentPos.x) - radius,
      Math.min(last.y, currentPos.y) - radius,
      Math.abs(currentPos.x - last.x) + size,
      Math.abs(currentPos.y - last.y) + size,
    );

    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = last.x + (currentPos.x - last.x) * t;
        const y = last.y + (currentPos.y - last.y) * t;
        paintDab(bitmap, x, y);
    }
    
    last = currentPos;
    ctx.setDocument({...doc});
  };

  const onPointerUp = () => {
    if (drawing) {
      useEditorStore.getState().setDocument({...useEditorStore.getState().document!});
    }
    drawing = false;
    baseBitmap = null;
  };

  return {
    id: "clone",
    label: "Clone Stamp",
    cursor: "copy",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
