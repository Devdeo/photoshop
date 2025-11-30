// src/core/tools/brushTool.ts

import type { Tool, PointerData, ToolContext } from "./ToolBase";
import { smoothPoints } from "./strokeSmoothing";
import { getBitmap, ensureBitmap, setPixel } from "@/core/rendering/bitmapStore";
import { useEditorStore } from "@/state/useEditorStore";

export function createBrushTool(): Tool {
  let drawing = false;
  let last = { x: 0, y: 0 };
  const brushSize = 12;

  function paintDot(bitmap: ImageData, x: number, y: number) {
    const radius = brushSize / 2;

    for (let j = -radius; j < radius; j++) {
      for (let i = -radius; i < radius; i++) {
        const dx = i;
        const dy = j;
        if (dx * dx + dy * dy <= radius * radius) {
          setPixel(bitmap, x + i, y + j, 255, 255, 255, 255);
        }
      }
    }
  }

  function onPointerDown(e: PointerData, ctx: ToolContext) {
    const activeLayerId = useEditorStore.getState().activeLayerId;
    const doc = useEditorStore.getState().document;

    if (!doc || !activeLayerId) return;

    const layer = doc.layers[activeLayerId];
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

    const activeLayerId = useEditorStore.getState().activeLayerId;
    const doc = useEditorStore.getState().document;
    if (!doc || !activeLayerId) return;

    const layer = doc.layers[activeLayerId];
    if (layer.type !== "raster") return;

    const bitmap = getBitmap(layer.bitmapId);
    if (!bitmap) return;

    const smoothed = smoothPoints(last, { x: e.x, y: e.y });
    last = { x: smoothed.x, y: smoothed.y };

    paintDot(bitmap, Math.floor(last.x), Math.floor(last.y));
  }

  function onPointerUp() {
    drawing = false;
  }

  return {
    id: "brush",
    cursor: "crosshair",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
