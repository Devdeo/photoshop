

"use client";

import type { Tool, PointerData } from "./ToolBase";
import { useEditorStore } from "@/state/useEditorStore";
import { getBitmap, ensureBitmap } from "@/core/rendering/bitmapStore";
import { brushMask } from "@/core/rendering/brushUtils";
import { getSelectionMask } from "@/core/selection/selectionState";
import { sampleAround } from "@/core/raster/painting/smudgeKernel";
import { markDirty } from "@/core/rendering/dirtyTracker";
import { useBrushSettings } from "@/state/useBrushSettings";
import { clearLayerCache } from "@/core/rendering/cacheStore";

export function createSmudgeTool(): Tool {
  let dragging = false;
  let last = { x: 0, y: 0 };
  let cachedSample: number[] | null = null;

  const onPointerDown = (e: PointerData) => {
    const s = useEditorStore.getState();
    const doc = s.document;
    const id = s.activeLayerId;

    if (!doc || !id) return;

    const layer = doc.layers[id];
    if (layer.type !== "raster") return;
    
    clearLayerCache(id);

    const bmp = getBitmap(layer.bitmapId);
    if (!bmp) return;

    const { size } = useBrushSettings.getState();
    cachedSample = sampleAround(bmp, Math.floor(e.x), Math.floor(e.y), size / 4);

    last = { x: Math.floor(e.x), y: Math.floor(e.y) };
    dragging = true;

    s.pushHistory("Smudge stroke");
  };

  const onPointerMove = (e: PointerData) => {
    if (!dragging) return;

    const s = useEditorStore.getState();
    const doc = s.document;
    const id = s.activeLayerId;

    if (!doc || !id) return;
    
    clearLayerCache(id);

    const layer = doc.layers[id];
    if (layer.type !== "raster") return;

    const bmp = ensureBitmap(layer.bitmapId, doc.meta.width, doc.meta.height);
    const mask = getSelectionMask();
    const { size, hardness, smudgeStrength } = useBrushSettings.getState();

    const x = Math.floor(e.x);
    const y = Math.floor(e.y);

    const radius = size / 2;

    for (let j = -radius; j <= radius; j++) {
      for (let i = -radius; i <= radius; i++) {
        const xx = x + i;
        const yy = y + j;

        if (xx < 0 || yy < 0 || xx >= bmp.width || yy >= bmp.height) continue;

        if (mask) {
          const mi = (yy * mask.width + xx) * 4;
          if (mask.data[mi] === 0) continue;
        }

        const f = brushMask(radius, hardness, i, j);
        if (f <= 0) continue;

        const di = (yy * bmp.width + xx) * 4;

        const [sr, sg, sb, sa] = cachedSample!;
        const br = bmp.data[di];
        const bg = bmp.data[di + 1];
        const bb = bmp.data[di + 2];
        const ba = bmp.data[di + 3];

        const blend = f * smudgeStrength;

        bmp.data[di]     = br + (sr - br) * blend;
        bmp.data[di + 1] = bg + (sg - bg) * blend;
        bmp.data[di + 2] = bb + (sb - bb) * blend;
        bmp.data[di + 3] = ba + (sa - ba) * blend;
      }
    }

    cachedSample = sampleAround(bmp, x, y, radius / 2);
    last = { x, y };

    markDirty(x - radius, y - radius, size, size);
  };

  const onPointerUp = () => {
    dragging = false;
    cachedSample = null;
  };

  return {
    id: "smudge",
    cursor: "crosshair",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}

    