// src/core/tools/eraserTool.ts
"use client";

import type { Tool, PointerData, ToolContext } from "./ToolBase";
import { smoothPoints } from "./strokeSmoothing";
import { getBitmap, ensureBitmap, setPixel } from "@/core/rendering/bitmapStore";
import { useEditorStore } from "@/state/useEditorStore";
import { useBrushSettings } from "@/state/useBrushSettings";
import { brushMask } from "@/core/rendering/brushUtils";
import { getSelectionMask } from "@/core/selection/selectionState";

export function createEraserTool(): Tool {
  let drawing = false;
  let last = { x: 0, y: 0 };

  function eraseDot(bitmap: ImageData, x: number, y: number) {
    const { size, hardness } = useBrushSettings.getState();
    const radius = size / 2;
    const mask = getSelectionMask();
    const intX = Math.floor(x);
    const intY = Math.floor(y);

    for (let j = -radius; j <= radius; j++) {
      for (let i = -radius; i <= radius; i++) {
        const mx = intX + i;
        const my = intY + j;

        if (mask) {
          if (
            mx < 0 ||
            my < 0 ||
            mx >= mask.width ||
            my >= mask.height
          ) {
            continue;
          }
          const mi = (my * mask.width + mx) * 4;
          if (mask.data[mi] === 0) continue;
        }

        const alpha = brushMask(radius, hardness, i, j);
        if (alpha > 0) {
          // This simply sets the pixel to transparent.
          // A more advanced implementation might blend with a checkerboard pattern
          // or a background color, but transparent is correct for the data.
          setPixel(bitmap, mx, my, 0, 0, 0, 0);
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
    ctx.startAction("Erase");

    const bitmap = ensureBitmap(
      layer.bitmapId,
      doc.meta.width,
      doc.meta.height
    );

    last = { x: e.x, y: e.y };
    eraseDot(bitmap, last.x, last.y);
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

    eraseDot(bitmap, last.x, last.y);
  }

  const onPointerUp = () => (drawing = false);

  return {
    id: "eraser",
    cursor: "cell", // Should be a custom eraser cursor
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
