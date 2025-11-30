// src/core/tools/smudgeTool.ts
"use client";

import type { Tool, PointerData, ToolContext } from "./ToolBase";
import { useEditorStore } from "@/state/useEditorStore";
import { getBitmap, ensureBitmap } from "@/core/rendering/bitmapStore";
import { brushMask } from "@/core/rendering/brushUtils";
import { getSelectionMask } from "@/core/selection/selectionState";
import { sampleAround } from "@/core/raster/painting/smudgeKernel";
import { markDirty } from "@/core/rendering/dirtyTracker";
import { useBrushSettings } from "@/state/useBrushSettings";
import { clearLayerCache } from "@/core/rendering/cacheStore";
import { smoothPoints } from "./strokeSmoothing";

export function createSmudgeTool(): Tool {
  let dragging = false;
  let last = { x: 0, y: 0 };
  let cachedSample: number[] | null = null;

  const smudgeDab = (bitmap: ImageData, x: number, y: number) => {
    if (!cachedSample) return;

    const { size, hardness, smudgeStrength } = useBrushSettings.getState();
    const radius = size / 2;
    const intX = Math.floor(x);
    const intY = Math.floor(y);
    const mask = getSelectionMask();

    for (let j = -radius; j <= radius; j++) {
      for (let i = -radius; i <= radius; i++) {
        const xx = intX + i;
        const yy = intY + j;

        if (xx < 0 || yy < 0 || xx >= bitmap.width || yy >= bitmap.height) continue;

        if (mask) {
          const mi = (yy * mask.width + xx) * 4;
          if (mask.data[mi] === 0) continue;
        }

        const falloff = brushMask(radius, hardness, i, j);
        if (falloff <= 0) continue;

        const di = (yy * bitmap.width + xx) * 4;
        const [sr, sg, sb, sa] = cachedSample;
        const br = bitmap.data[di];
        const bg = bitmap.data[di + 1];
        const bb = bitmap.data[di + 2];
        const ba = bitmap.data[di + 3];

        const blend = falloff * smudgeStrength;

        bitmap.data[di]     = br + (sr - br) * blend;
        bitmap.data[di + 1] = bg + (sg - bg) * blend;
        bitmap.data[di + 2] = bb + (sb - bb) * blend;
        bitmap.data[di + 3] = ba + (sa - ba) * blend;
      }
    }
    // Update the sample with the now smudged area
    cachedSample = sampleAround(bitmap, intX, intY, radius / 2);
  }

  const onPointerDown = (e: PointerData, ctx: ToolContext) => {
    if (e.buttons !== 1) return;

    const { document: doc, activeLayerId } = useEditorStore.getState();
    if (!doc || !activeLayerId) return;

    const layer = doc.layers[activeLayerId];
    if (layer.type !== "raster") return;

    clearLayerCache(activeLayerId);
    
    const bmp = getBitmap(layer.bitmapId);
    if (!bmp) return;

    const { size } = useBrushSettings.getState();
    cachedSample = sampleAround(bmp, Math.floor(e.x), Math.floor(e.y), size / 4);

    last = { x: Math.floor(e.x), y: Math.floor(e.y) };
    dragging = true;

    ctx.history.pushHistory("Smudge stroke");
  };

  const onPointerMove = (e: PointerData, ctx: ToolContext) => {
    if (!dragging || e.buttons !== 1) return;

    const { document: doc, activeLayerId } = useEditorStore.getState();
    if (!doc || !activeLayerId) return;
    
    const layer = doc.layers[activeLayerId];
    if (layer.type !== "raster") return;

    clearLayerCache(activeLayerId);

    const bmp = ensureBitmap(layer.bitmapId, doc.meta.width, doc.meta.height);
    const { size } = useBrushSettings.getState();
    const radius = size / 2;

    const currentPos = smoothPoints(last, {x: e.x, y: e.y});

    const dist = Math.hypot(currentPos.x - last.x, currentPos.y - last.y);
    const spacing = radius * 0.5;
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
        smudgeDab(bmp, x, y);
    }
    
    last = currentPos;
    ctx.setDocument({...doc});
  };

  const onPointerUp = () => {
    dragging = false;
    cachedSample = null;
  };

  return {
    id: "smudge",
    label: "Smudge",
    cursor: "crosshair",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
