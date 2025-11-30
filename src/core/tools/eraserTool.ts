
// src/core/tools/eraserTool.ts
"use client";

import type { Tool, PointerData, ToolContext } from "./ToolBase";
import { smoothPoints } from "./strokeSmoothing";
import { getBitmap, ensureBitmap } from "@/core/rendering/bitmapStore";
import { useEditorStore } from "@/state/useEditorStore";
import { useBrushSettings } from "@/state/useBrushSettings";
import { brushMask } from "@/core/rendering/brushUtils";
import { getSelectionMask } from "@/core/selection/selectionState";
import { clearLayerCache } from "../rendering/cacheStore";
import { markDirty } from "../rendering/dirtyTracker";

export function createEraserTool(): Tool {
  let drawing = false;
  let last = { x: 0, y: 0 };

  const eraseDab = (bitmap: ImageData, x: number, y: number, useMask: boolean) => {
    const { size, hardness, opacity } = useBrushSettings.getState();
    const radius = size / 2;
    const intX = Math.floor(x);
    const intY = Math.floor(y);
  
    const selectionMask = getSelectionMask();
  
    for (let j = -radius; j <= radius; j++) {
      for (let i = -radius; i <= radius; i++) {
        const mx = intX + i;
        const my = intY + j;
  
        if (mx < 0 || my < 0 || mx >= bitmap.width || my >= bitmap.height) {
          continue;
        }

        if (selectionMask) {
          const mi = (my * selectionMask.width + mx) * 4;
          if (selectionMask.data[mi] === 0) continue;
        }
  
        const falloff = brushMask(radius, hardness, i, j);
        if (falloff > 0) {
          const eraseAmount = falloff * opacity;
          const idx = (my * bitmap.width + mx) * 4;

          if (useMask) {
            // "Erase" mask by painting black
            const currentAlpha = bitmap.data[idx] / 255;
            const newAlpha = Math.max(0, currentAlpha - eraseAmount);
            const val = newAlpha * 255;
            bitmap.data[idx] = val;
            bitmap.data[idx+1] = val;
            bitmap.data[idx+2] = val;
            bitmap.data[idx+3] = 255;
          } else {
            // Erase from layer by reducing alpha
            const currentAlpha = bitmap.data[idx + 3] / 255;
            const newAlpha = Math.max(0, currentAlpha - eraseAmount);
            bitmap.data[idx + 3] = newAlpha * 255;
          }
        }
      }
    }
  }

  const eraseStroke = (bitmap: ImageData, fromX: number, fromY: number, toX: number, toY: number, useMask: boolean) => {
    const { size } = useBrushSettings.getState();
    const dist = Math.hypot(toX - fromX, toY - fromY);
    const spacing = size * 0.2;
    const steps = Math.max(1, Math.floor(dist / spacing));
    
    markDirty(
      Math.min(fromX, toX) - size/2,
      Math.min(fromY, toY) - size/2,
      Math.abs(toX - fromX) + size,
      Math.abs(toY - fromY) + size
    );

    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = fromX + (toX - fromX) * t;
        const y = fromY + (toY - fromY) * t;
        eraseDab(bitmap, x, y, useMask);
    }
  }

  const onPointerDown = (e: PointerData, ctx: ToolContext) => {
    const state = useEditorStore.getState();
    const doc = state.document;
    const activeLayerId = state.activeLayerId;
    const editingMaskLayerId = state.editingMaskLayerId;

    if (!doc || !activeLayerId || e.buttons !== 1) return;

    const layer = doc.layers[activeLayerId];
    if (layer.type !== "raster") return;

    const useMask = editingMaskLayerId === activeLayerId && !!layer.maskId;
    let targetBitmapId = layer.bitmapId;
    
    if (useMask && doc.masks && layer.maskId && doc.masks[layer.maskId]) {
        targetBitmapId = doc.masks[layer.maskId]!.bitmapId;
    }
    
    clearLayerCache(activeLayerId);
    if (useMask) clearLayerCache(layer.maskId!);

    drawing = true;
    ctx.history.pushHistory(useMask ? "Erase from mask" : "Erase");

    const bitmap = ensureBitmap(targetBitmapId, doc.meta.width, doc.meta.height);
    last = { x: e.x, y: e.y };
    eraseStroke(bitmap, e.x, e.y, e.x, e.y, useMask);
  }

  const onPointerMove = (e: PointerData, ctx: ToolContext) => {
    if (!drawing || e.buttons !== 1) return;

    const { document: doc, activeLayerId, editingMaskLayerId } = useEditorStore.getState();

    if (!doc || !activeLayerId) return;

    const layer = doc.layers[activeLayerId];
    if (layer.type !== "raster") return;

    const useMask = editingMaskLayerId === activeLayerId && !!layer.maskId;
    let targetBitmapId = layer.bitmapId;

    if (useMask && doc.masks && layer.maskId && doc.masks[layer.maskId]) {
        targetBitmapId = doc.masks[layer.maskId]!.bitmapId;
    }

    const bitmap = getBitmap(targetBitmapId);
    if (!bitmap) return;
    
    clearLayerCache(activeLayerId);
    if (useMask) clearLayerCache(layer.maskId!);

    const smoothed = smoothPoints(last, { x: e.x, y: e.y });
    eraseStroke(bitmap, last.x, last.y, smoothed.x, smoothed.y, useMask);
    last = smoothed;
  }

  const onPointerUp = () => {
    if (drawing) {
        useEditorStore.getState().setDocument({...useEditorStore.getState().document!});
    }
    drawing = false;
  };

  return {
    id: "eraser",
    label: "Eraser",
    cursor: "cell",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
