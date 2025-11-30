
"use client";

import type { Tool, PointerData } from "./ToolBase";
import { useEditorStore } from "@/state/useEditorStore";
import { startLiquify, applyDisplacement } from "@/core/liquify/liquifyState";
import { liquifyOperation, LiquifyMode } from "@/core/liquify/liquifyBrush";
import { markDirty } from "@/core/rendering/dirtyTracker";

export function createLiquifyTool(): Tool {
  let activeLayer = null;
  let last = { x: 0, y: 0 };
  let mode: string = LiquifyMode.PUSH;
  let brushSize = 80;

  const onPointerDown = (e: PointerData) => {
    const state = useEditorStore.getState();
    const doc = state.document;
    const id = state.activeLayerId;

    if (!doc || !id) return;
    const layer = doc.layers[id];
    if (layer.type !== "raster") return;

    activeLayer = layer;

    startLiquify(doc.meta.width, doc.meta.height);

    last = { x: e.x, y: e.y };
  };

  const onPointerMove = (e: PointerData) => {
    if (!activeLayer) return;

    const dx = e.x - last.x;
    const dy = e.y - last.y;

    const op = liquifyOperation(mode, dx, dy);
    applyDisplacement(op.dx, op.dy, brushSize, Math.floor(e.x), Math.floor(e.y));

    markDirty(
      e.x - brushSize / 2,
      e.y - brushSize / 2,
      brushSize,
      brushSize
    );

    last = { x: e.x, y: e.y };
  };

  const onPointerUp = () => {};

  return {
    id: "liquify",
    cursor: "none",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}

    