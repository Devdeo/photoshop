// src/core/tools/liquifyTool.ts
"use client";

import type { Tool, PointerData, ToolContext } from "./ToolBase";
import { useEditorStore } from "@/state/useEditorStore";
import { startLiquify, applyDisplacement } from "@/core/liquify/liquifyState";
import { liquifyOperation, LiquifyMode } from "@/core/liquify/liquifyBrush";
import { markDirty } from "@/core/rendering/dirtyTracker";

export function createLiquifyTool(): Tool {
  let isDragging = false;
  let last = { x: 0, y: 0 };
  let mode: string = LiquifyMode.PUSH;
  let brushSize = 80;

  const onPointerDown = (e: PointerData, ctx: ToolContext) => {
    if (e.buttons !== 1) return;

    const { document: doc, activeLayerId } = useEditorStore.getState();
    if (!doc || !activeLayerId) return;
    const layer = doc.layers[activeLayerId];
    if (layer.type !== "raster") return;

    startLiquify(doc.meta.width, doc.meta.height);
    isDragging = true;
    last = { x: e.x, y: e.y };
  };

  const onPointerMove = (e: PointerData, ctx: ToolContext) => {
    if (!isDragging || e.buttons !== 1) return;

    const { document: doc } = useEditorStore.getState();
    if (!doc) return;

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
    ctx.setDocument({...doc});
  };

  const onPointerUp = () => {
    isDragging = false;
  };

  return {
    id: "liquify",
    label: "Liquify",
    cursor: "none", // Custom cursor should be rendered by the viewport
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
