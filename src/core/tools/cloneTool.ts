
"use client";

import type { Tool, PointerData } from "./ToolBase";
import { useEditorStore } from "@/state/useEditorStore";
import { useBrushSettings } from "@/state/useBrushSettings";
import { brushMask } from "@/core/rendering/brushUtils";
import { getSelectionMask } from "@/core/selection/selectionState";
import { getBitmap, ensureBitmap, setPixel } from "@/core/rendering/bitmapStore";
import { clearLayerCache } from "../rendering/cacheStore";
import { markDirty } from "../rendering/dirtyTracker";

// module-level state
let samplePoint: { x: number; y: number } | null = null;

export function createCloneTool(): Tool {
  let drawing = false;
  let last = { x: 0, y: 0 };
  let baseBitmap: ImageData | null = null;
  let offset = { x: 0, y: 0 }; // from cursor to sample origin

  function sampleAt(e: PointerData) {
    samplePoint = { x: Math.floor(e.x), y: Math.floor(e.y) };
  }

  function paintDot(bitmap: ImageData, x: number, y: number) {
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

        const alpha = brushMask(radius, hardness, i, j);
        if (alpha <= 0) continue;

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
        const srcA = baseBitmap.data[si + 3];

        const a = alpha; // 0–1 blend factor

        // simple alpha blend over destination
        const dstR = bitmap.data[di];
        const dstG = bitmap.data[di + 1];
        const dstB = bitmap.data[di + 2];
        const dstA = bitmap.data[di + 3];

        const outA = dstA + (srcA - dstA) * a;
        const outR = dstR + (srcR - dstR) * a;
        const outG = dstG + (srcG - dstG) * a;
        const outB = dstB + (srcB - dstB) * a;

        bitmap.data[di] = outR;
        bitmap.data[di + 1] = outG;
        bitmap.data[di + 2] = outB;
        bitmap.data[di + 3] = outA;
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

    // right-click (or secondary button) → set sample
    if (e.buttons === 2) {
      sampleAt(e);
      return;
    }

    if (!samplePoint) {
      // no sample yet, ignore
      return;
    }

    const targetBitmap = ensureBitmap(
      layer.bitmapId,
      doc.meta.width,
      doc.meta.height
    );
    const srcBitmap = getBitmap(layer.bitmapId);
    if (!srcBitmap) return;

    // snapshot source for the stroke
    baseBitmap = new ImageData(srcBitmap.width, srcBitmap.height);
    baseBitmap.data.set(srcBitmap.data);

    offset = {
      x: samplePoint.x - Math.floor(e.x),
      y: samplePoint.y - Math.floor(e.y),
    };

    last = { x: Math.floor(e.x), y: Math.floor(e.y) };
    drawing = true;
    state.pushHistory("Clone stroke");

    paintDot(targetBitmap, last.x, last.y);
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

    const bitmap = getBitmap(layer.bitmapId);
    if (!bitmap) return;

    last = {
      x: Math.floor(e.x),
      y: Math.floor(e.y),
    };

    paintDot(bitmap, last.x, last.y);
  };

  const onPointerUp = () => {
    drawing = false;
    baseBitmap = null;
  };

  return {
    id: "clone",
    cursor: "copy",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}

    