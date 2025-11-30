
// src/core/tools/brushTool.ts
"use client";

import type { Tool, PointerData, ToolContext } from "./ToolBase";
import { smoothPoints } from "./strokeSmoothing";
import {
  getBitmap,
  ensureBitmap,
} from "@/core/rendering/bitmapStore";
import { useEditorStore } from "@/state/useEditorStore";
import { useBrushSettings } from "@/state/useBrushSettings";
import { brushMask } from "@/core/rendering/brushUtils";
import { getSelectionMask } from "@/core/selection/selectionState";
import { clearLayerCache } from "../rendering/cacheStore";
import { markDirty } from "../rendering/dirtyTracker";

function hexToRgb(hex: string) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

export function createBrushTool(): Tool {
  let drawing = false;
  let last = { x: 0, y: 0 };

  const paintDab = (bitmap: ImageData, x: number, y: number, color: {r: number, g: number, b: number}, alpha: number) => {
    const { size, hardness } = useBrushSettings.getState();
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
          const dabAlpha = falloff * alpha;
          const idx = (my * bitmap.width + mx) * 4;
          
          const oldR = bitmap.data[idx];
          const oldG = bitmap.data[idx + 1];
          const oldB = bitmap.data[idx + 2];
          const oldA = bitmap.data[idx + 3] / 255;

          const newA = dabAlpha + oldA * (1 - dabAlpha);
          if (newA === 0) continue;

          bitmap.data[idx] = (color.r * dabAlpha + oldR * oldA * (1 - dabAlpha)) / newA;
          bitmap.data[idx+1] = (color.g * dabAlpha + oldG * oldA * (1 - dabAlpha)) / newA;
          bitmap.data[idx+2] = (color.b * dabAlpha + oldB * oldA * (1 - dabAlpha)) / newA;
          bitmap.data[idx+3] = newA * 255;
        }
      }
    }
  }

  const paintStroke = (bitmap: ImageData, fromX: number, fromY: number, toX: number, toY: number) => {
    const { size, color: hexColor, opacity } = useBrushSettings.getState();
    const dist = Math.hypot(toX - fromX, toY - fromY);
    const spacing = size * 0.2; // 20% spacing
    const steps = Math.max(1, Math.floor(dist / spacing));
    const color = hexToRgb(hexColor);
    if (!color) return;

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
        paintDab(bitmap, x, y, color, opacity);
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

    const useMask = editingMaskLayerId === activeLayerId && layer.maskId;
    let targetBitmapId = layer.bitmapId;

    if (useMask && doc.masks && layer.maskId && doc.masks[layer.maskId]) {
      targetBitmapId = doc.masks[layer.maskId]!.bitmapId;
    }

    clearLayerCache(activeLayerId);
    if (useMask) clearLayerCache(layer.maskId!);

    drawing = true;
    ctx.history.pushHistory(useMask ? "Paint mask" : "Brush stroke");

    const bitmap = ensureBitmap(targetBitmapId, doc.meta.width, doc.meta.height);
    last = { x: e.x, y: e.y };
    paintStroke(bitmap, e.x, e.y, e.x, e.y);
  }

  const onPointerMove = (e: PointerData, ctx: ToolContext) => {
    if (!drawing || e.buttons !== 1) return;

    const { document: doc, activeLayerId, editingMaskLayerId } = useEditorStore.getState();

    if (!doc || !activeLayerId) return;

    const layer = doc.layers[activeLayerId];
    if (layer.type !== "raster") return;
    
    const useMask = editingMaskLayerId === activeLayerId && layer.maskId;
    let targetBitmapId = layer.bitmapId;
    
    if (useMask && doc.masks && layer.maskId && doc.masks[layer.maskId]) {
      targetBitmapId = doc.masks[layer.maskId]!.bitmapId;
    }

    const bitmap = getBitmap(targetBitmapId);
    if (!bitmap) return;
    
    clearLayerCache(activeLayerId);
    if (useMask) clearLayerCache(layer.maskId!);

    const smoothed = smoothPoints(last, { x: e.x, y: e.y });
    paintStroke(bitmap, last.x, last.y, smoothed.x, smoothed.y);
    last = smoothed;
  }

  const onPointerUp = () => {
    if (drawing) {
        useEditorStore.getState().setDocument({...useEditorStore.getState().document!});
    }
    drawing = false;
  };

  return {
    id: "brush",
    label: "Brush",
    cursor: "crosshair",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
