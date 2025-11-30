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

export function createBrushTool(): Tool {
  let drawing = false;
  let last = { x: 0, y: 0 };

  function paintDot(bitmap: ImageData, x: number, y: number) {
    const { size, hardness, color } = useBrushSettings.getState();
    const r = parseInt(color.slice(1, 3), 16);
    const g = parseInt(color.slice(3, 5), 16);
    const b = parseInt(color.slice(5, 7), 16);

    const radius = size / 2;

    for (let j = -radius; j <= radius; j++) {
      for (let i = -radius; i <= radius; i++) {
        const alpha = brushMask(radius, hardness, i, j);
        if (alpha > 0) {
          // This is a simple alpha blend. A more correct implementation would
          // consider the existing pixel color.
          // For now, we just overwrite.
          setPixel(
            bitmap,
            Math.floor(x + i),
            Math.floor(y + j),
            r,
            g,
            b,
            Math.floor(alpha * 255)
          );
        }
      }
    }
  }

  function onPointerDown(e: PointerData, ctx: ToolContext) {
    const state = useEditorStore.getState();
    const doc = state.document;
    const activeLayer = state.activeLayerId;

    if (!doc || !activeLayer) return;

    const layer = doc.layers[activeLayer];
    if (layer.type !== "raster") return;

    drawing = true;
    ctx.startAction("Brush stroke");

    const bitmap = ensureBitmap(
      layer.bitmapId,
      doc.meta.width,
      doc.meta.height
    );

    last = { x: Math.floor(e.x), y: Math.floor(e.y) };
    paintDot(bitmap, last.x, last.y);
  }

  function onPointerMove(e: PointerData, ctx: ToolContext) {
    if (!drawing) return;

    const state = useEditorStore.getState();
    const doc = state.document;
    const activeLayer = state.activeLayerId;
    if (!doc || !activeLayer) return;

    const layer = doc.layers[activeLayer];
    if (layer.type !== "raster") return;

    const bitmap = getBitmap(layer.bitmapId);
    if (!bitmap) return;

    const smoothed = smoothPoints(last, { x: e.x, y: e.y });
    last = { x: smoothed.x, y: smoothed.y };

    paintDot(bitmap, Math.floor(last.x), Math.floor(last.y));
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
