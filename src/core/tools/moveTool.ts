// src/core/tools/moveTool.ts

import type { Tool, PointerData, ToolContext } from "./ToolBase";
import { useEditorStore } from "@/state/useEditorStore";
import { AnyLayer } from "../document/types";
import { markDirty } from "../rendering/dirtyTracker";
import { clearLayerCache } from "../rendering/cacheStore";

export function createMoveTool(): Tool {
  let dragging = false;
  let layer: AnyLayer | null = null;
  let startOffset = { x: 0, y: 0 };
  let initialLayerPos = { x: 0, y: 0 };

  function onPointerDown(e: PointerData, ctx: ToolContext) {
    if (e.buttons !== 1) return;

    const activeLayerId = useEditorStore.getState().activeLayerId;
    if (!activeLayerId) {
      // If no layer is selected, act as pan tool
      dragging = true;
      startOffset = { x: e.x, y: e.y };
      initialLayerPos = useEditorStore.getState().offset;
      return;
    }

    layer = ctx.document.layers[activeLayerId];
    if (!layer) return;

    dragging = true;
    startOffset = { x: e.x, y: e.y };
    initialLayerPos = layer.position;

    ctx.history.pushHistory("Move Layer");
  }

  function onPointerMove(e: PointerData, ctx: ToolContext) {
    if (!dragging || e.buttons !== 1) return;
    
    if (!layer) {
      // Pan mode
      const dx = (e.x - startOffset.x);
      const dy = (e.y - startOffset.y);
      useEditorStore.getState().setOffset(initialLayerPos.x + dx, initialLayerPos.y + dy);
      return;
    }
    
    const dx = e.x - startOffset.x;
    const dy = e.y - startOffset.y;

    const snapped = ctx.snapPosition(initialLayerPos.x + dx, initialLayerPos.y + dy);

    // Mark old position as dirty
    markDirty(layer.position.x, layer.position.y, layer.size.width, layer.size.height);
    
    layer.position.x = snapped.x;
    layer.position.y = snapped.y;

    // Mark new position as dirty
    markDirty(layer.position.x, layer.position.y, layer.size.width, layer.size.height);

    clearLayerCache(layer.id);
    ctx.setDocument({ ...ctx.document });
  }

  function onPointerUp() {
    dragging = false;
    layer = null;
  }

  return {
    id: "move",
    label: "Move / Pan",
    cursor: "grab",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
