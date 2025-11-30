
// src/core/tools/brushTool.ts
"use client";

import type { Tool, PointerData, ToolContext } from "./ToolBase";
import { smoothPoints } from "./strokeSmoothing";
import {
  getBitmap,
  ensureBitmap,
  setPixel,
} from "@/core/rendering/bitmapStore";
import { useEditorStore } from "@/state/useEditorStore";
import { useBrushSettings } from "@/state/useBrushSettings";
import { brushMask } from "@/core/rendering/brushUtils";
import { getSelectionMask } from "@/core/selection/selectionState";
import { clearLayerCache } from "../rendering/cacheStore";
import { markDirty } from "../rendering/dirtyTracker";

export function createBrushTool(): Tool {
  let drawing = false;
  let last = { x: 0, y: 0 };

  function paintDot(bitmap: ImageData, x: number, y: number, useMask: boolean) {
    const { size, hardness, color } = useBrushSettings.getState();
    const radius = size / 2;
  
    const r = useMask ? 255 : parseInt(color.slice(1, 3), 16);
    const g = useMask ? 255 : parseInt(color.slice(3, 5), 16);
    const b = useMask ? 255 : parseInt(color.slice(5, 7), 16);
  
    const selectionMask = getSelectionMask();
    const intX = Math.floor(x);
    const intY = Math.floor(y);
    
    markDirty(intX - radius, intY - radius, radius * 2, radius * 2);
  
    for (let j = -radius; j <= radius; j++) {
      for (let i = -radius; i <= radius; i++) {
        const mx = intX + i;
        const my = intY + j;
  
        if (selectionMask) {
          if (
            mx < 0 ||
            my < 0 ||
            mx >= selectionMask.width ||
            my >= selectionMask.height
          ) {
            continue;
          }
          const mi = (my * selectionMask.width + mx) * 4;
          if (selectionMask.data[mi] === 0) continue;
        }
  
        const alpha = brushMask(radius, hardness, i, j);
        if (alpha > 0) {
          const a = Math.floor(alpha * 255);
          setPixel(bitmap, mx, my, r, g, b, a);
        }
      }
    }
  }

  function onPointerDown(e: PointerData, ctx: ToolContext) {
    const state = useEditorStore.getState();
    const doc = state.document;
    const activeLayerId = state.activeLayerId;
    const editingMaskLayerId = state.editingMaskLayerId;

    if (!doc || !activeLayerId) return;

    const layer = doc.layers[activeLayerId];
    if (layer.type !== "raster") return;

    const useMask = editingMaskLayerId === activeLayerId && layer.maskId;
    let targetBitmapId = layer.bitmapId;

    clearLayerCache(activeLayerId);
    if (useMask) {
        clearLayerCache(layer.maskId!);
    }

    if (useMask && doc.masks && layer.maskId && doc.masks[layer.maskId]) {
      targetBitmapId = doc.masks[layer.maskId]!.bitmapId;
    }

    drawing = true;
    ctx.startAction(useMask ? "Paint mask" : "Brush stroke");

    const bitmap = ensureBitmap(
      targetBitmapId,
      doc.meta.width,
      doc.meta.height
    );

    last = { x: e.x, y: e.y };
    paintDot(bitmap, last.x, last.y, !!useMask);
  }

  function onPointerMove(e: PointerData, ctx: ToolContext) {
    if (!drawing) return;

    const state = useEditorStore.getState();
    const doc = state.document;
    const activeLayerId = state.activeLayerId;
    const editingMaskLayerId = state.editingMaskLayerId;

    if (!doc || !activeLayerId) return;

    const layer = doc.layers[activeLayerId];
    if (layer.type !== "raster") return;

    const useMask = editingMaskLayerId === activeLayerId && layer.maskId;
    let targetBitmapId = layer.bitmapId;
    
    clearLayerCache(activeLayerId);
    if (useMask) {
        clearLayerCache(layer.maskId!);
    }

    if (useMask && doc.masks && layer.maskId && doc.masks[layer.maskId]) {
      targetBitmapId = doc.masks[layer.maskId]!.bitmapId;
    }

    const bitmap = getBitmap(targetBitmapId);
    if (!bitmap) return;

    const smoothed = smoothPoints(last, { x: e.x, y: e.y });
    last = { x: smoothed.x, y: smoothed.y };

    paintDot(bitmap, last.x, last.y, !!useMask);
  }

  const onPointerUp = () => (drawing = false);

  return {
    id: "brush",
    cursor: "crosshair",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}

    