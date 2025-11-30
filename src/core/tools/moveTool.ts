// src/core/tools/moveTool.ts

import type { Tool, PointerData, ToolContext } from "./ToolBase";

export function createMoveTool(): Tool {
  let dragging = false;
  let startX = 0;
  let startY = 0;
  let initialOffset = { x: 0, y: 0 };

  function onPointerDown(e: PointerData, ctx: ToolContext) {
    dragging = true;
    startX = e.x;
    startY = e.y;
    initialOffset = ctx.getOffset();
    ctx.startAction("Pan view");
  }

  function onPointerMove(e: PointerData, ctx: ToolContext) {
    if (!dragging) return;
    const dx = e.x - startX;
    const dy = e.y - startY;
    ctx.setOffset(initialOffset.x + dx, initialOffset.y + dy);
  }

  function onPointerUp() {
    dragging = false;
  }

  return {
    id: "move",
    cursor: "grab",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
