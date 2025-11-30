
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

let samplePoint: { x: number; y: number } | null = null;

export function createHealTool(): Tool {
  let drawing = false;
  let last = { x: 0, y: 0 };
  let baseBitmap: ImageData | null = null; // Snapshot of the layer at stroke start
  let offset = { x: 0, y: 0 };

  const healDab = (bitmap: ImageData, x: number, y: number) => {
    if (!baseBitmap || !samplePoint) return;

    const { size, hardness } = useBrushSettings.getState();
    const radius = size / 2;
    const mask = getSelectionMask();
    const intX = Math.floor(x);
    const intY = Math.floor(y);

    for (let j = -radius; j <= radius; j++) {
      for (let i = -radius; i <= radius; i++) {
        const dstX = intX + i;
        const dstY = intY + j;

        if (dstX < 0 || dstY < 0 || dstX >= bitmap.width || dstY >= bitmap.height) continue;
        
        if (mask) {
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

        const srcLuma = baseBitmap.data[si] * 0.299 + baseBitmap.data[si+1] * 0.587 + baseBitmap.data[si+2] * 0.114;
        
        const dstR = bitmap.data[di];
        const dstG = bitmap.data[di+1];
        const dstB = bitmap.data[di+2];
        const dstLuma = dstR * 0.299 + dstG * 0.587 + dstB * 0.114;
        
        const lumaDiff = dstLuma - srcLuma;

        const finalR = Math.max(0, Math.min(255, baseBitmap.data[si] + lumaDiff));
        const finalG = Math.max(0, Math.min(255, baseBitmap.data[si+1] + lumaDiff));
        const finalB = Math.max(0, Math.min(255, baseBitmap.data[si+2] + lumaDiff));

        const blend = falloff;

        bitmap.data[di] = dstR + (finalR - dstR) * blend;
        bitmap.data[di+1] = dstG + (finalG - dstG) * blend;
        bitmap.data[di+2] = dstB + (finalB - dstB) * blend;
        // Alpha is not changed
      }
    }
  };

  const onPointerDown = (e: PointerData, ctx: ToolContext) => {
    const { document: doc, activeLayerId } = useEditorStore.getState();

    if (!doc || !activeLayerId) return;
    const layer = doc.layers[activeLayerId];
    if (layer.type !== "raster") return;
    
    clearLayerCache(activeLayerId);

    if (e.altKey || e.buttons === 2) {
      samplePoint = { x: Math.floor(e.x), y: Math.floor(e.y) };
      return;
    }

    if (e.buttons !== 1 || !samplePoint) return;

    const bmp = getBitmap(layer.bitmapId);
    if (!bmp) return;

    baseBitmap = new ImageData(bmp.data.slice(), bmp.width, bmp.height);

    offset = {
      x: samplePoint.x - Math.floor(e.x),
      y: samplePoint.y - Math.floor(e.y),
    };

    last = { x: e.x, y: e.y };
    drawing = true;
    ctx.history.pushHistory("Heal stroke");
    
    const target = ensureBitmap(layer.bitmapId, doc.meta.width, doc.meta.height);
    healDab(target, last.x, last.y);
    ctx.setDocument({...doc});
  };

  const onPointerMove = (e: PointerData, ctx: ToolContext) => {
    if (!drawing || e.buttons !== 1) return;

    const { document: doc, activeLayerId } = useEditorStore.getState();
    if (!doc || !activeLayerId) return;

    const layer = doc.layers[activeLayerId];
    if (layer.type !== "raster") return;

    clearLayerCache(activeLayerId);

    const target = getBitmap(layer.bitmapId);
    if (!target) return;
    
    const { size } = useBrushSettings.getState();
    const radius = size/2;
    const currentPos = smoothPoints(last, {x: e.x, y: e.y});

    markDirty(
      Math.min(last.x, currentPos.x) - radius,
      Math.min(last.y, currentPos.y) - radius,
      Math.abs(currentPos.x - last.x) + size,
      Math.abs(currentPos.y - last.y) + size,
    );

    const dist = Math.hypot(currentPos.x - last.x, currentPos.y - last.y);
    const spacing = radius * 0.2;
    const steps = Math.max(1, Math.floor(dist / spacing));

    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = last.x + (currentPos.x - last.x) * t;
        const y = last.y + (currentPos.y - last.y) * t;
        healDab(target, x, y);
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
    id: "heal",
    label: "Healing Brush",
    cursor: "cell",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
