
"use client";

import type { Tool, PointerData } from "./ToolBase";
import { useEditorStore } from "@/state/useEditorStore";
import { useBrushSettings } from "@/state/useBrushSettings";
import { brushMask } from "@/core/rendering/brushUtils";
import { getSelectionMask } from "@/core/selection/selectionState";
import { getBitmap, ensureBitmap } from "@/core/rendering/bitmapStore";
import { clearLayerCache } from "../rendering/cacheStore";
import { markDirty } from "../rendering/dirtyTracker";

let samplePoint: { x: number; y: number } | null = null;

export function createHealTool(): Tool {
  let drawing = false;
  let last = { x: 0, y: 0 };
  let baseBitmap: ImageData | null = null;
  let offset = { x: 0, y: 0 };

  function sampleAt(e: PointerData) {
    samplePoint = { x: Math.floor(e.x), y: Math.floor(e.y) };
  }

  function healDot(bitmap: ImageData, x: number, y: number) {
    if (!baseBitmap || !samplePoint) return;

    const { size, hardness } = useBrushSettings.getState();
    const radius = size / 2;
    const mask = getSelectionMask();
    const intX = Math.floor(x);
    const intY = Math.floor(y);

    markDirty(intX - radius, intY - radius, radius * 2, radius * 2);

    for (let j = -radius; j <= radius; j++) {
      for (let i = -radius; i <= radius; i++) {
        const dstX = intX + i;
        const dstY = intY + j;

        if (mask) {
          if (
            dstX < 0 ||
            dstY < 0 ||
            dstX >= mask.width ||
            dstY >= mask.height
          ) {
            continue;
          }
          const mi = (dstY * mask.width + dstX) * 4;
          if (mask.data[mi] === 0) continue;
        }

        const falloff = brushMask(radius, hardness, i, j);
        if (falloff <= 0) continue;

        const srcX = dstX + offset.x;
        const srcY = dstY + offset.y;

        if (
          srcX < 0 ||
          srcY < 0 ||
          srcX >= baseBitmap.width ||
          srcY >= baseBitmap.height
        ) {
          continue;
        }

        const si = (srcY * baseBitmap.width + srcX) * 4;
        const di = (dstY * bitmap.width + dstX) * 4;

        const srcR = baseBitmap.data[si];
        const srcG = baseBitmap.data[si + 1];
        const srcB = baseBitmap.data[si + 2];

        const dstR = bitmap.data[di];
        const dstG = bitmap.data[di + 1];
        const dstB = bitmap.data[di + 2];

        // "healing" blend: lean more toward local destination
        const blend = 0.4 * falloff; // small gentle change
        const outR = dstR + (srcR - dstR) * blend;
        const outG = dstG + (srcG - dstG) * blend;
        const outB = dstB + (srcB - dstB) * blend;

        bitmap.data[di] = outR;
        bitmap.data[di + 1] = outG;
        bitmap.data[di + 2] = outB;
        // keep alpha unchanged
      }
    }
  }

  const onPointerDown = (e: PointerData) => {
    const state = useEditorStore.getState();
    const doc = state.document;
    const activeLayerId = state.activeLayerId;

    if (!doc || !activeLayerId) return;
    const layer = doc.layers[activeLayerId];
    if (layer.type !== "raster") return;
    
    clearLayerCache(activeLayerId);

    if (e.buttons === 2) {
      sampleAt(e);
      return;
    }

    if (!samplePoint) return;

    const bmp = getBitmap(layer.bitmapId);
    if (!bmp) return;

    baseBitmap = new ImageData(bmp.width, bmp.height);
    baseBitmap.data.set(bmp.data);

    ensureBitmap(layer.bitmapId, doc.meta.width, doc.meta.height);

    offset = {
      x: samplePoint.x - Math.floor(e.x),
      y: samplePoint.y - Math.floor(e.y),
    };

    last = { x: Math.floor(e.x), y: Math.floor(e.y) };
    drawing = true;
    state.pushHistory("Heal stroke");

    const target = getBitmap(layer.bitmapId);
    if (!target) return;
    healDot(target, last.x, last.y);
  };

  const onPointerMove = (e: PointerData) => {
    if (!drawing) return;

    const state = useEditorStore.getState();
    const doc = state.document;
    const activeLayerId = state.activeLayerId;
    if (!doc || !activeLayerId) return;

    const layer = doc.layers[activeLayerId];
    if (layer.type !== "raster") return;

    clearLayerCache(activeLayerId);

    const target = getBitmap(layer.bitmapId);
    if (!target) return;

    last = { x: Math.floor(e.x), y: Math.floor(e.y) };
    healDot(target, last.x, last.y);
  };

  const onPointerUp = () => {
    drawing = false;
    baseBitmap = null;
  };

  return {
    id: "heal",
    cursor: "cell",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}

    