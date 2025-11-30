// src/core/tools/transformTool.ts
import type { Tool, PointerData, ToolContext } from "./ToolBase";
import { useEditorStore } from "@/state/useEditorStore";

export function createTransformTool(): Tool {
  let dragging = false;
  let start = { x: 0, y: 0 };
  let initialPos = { x: 0, y: 0 };
  let zoom = 1;

  const onPointerDown = (e: PointerData, ctx: ToolContext) => {
    const state = useEditorStore.getState();
    const doc = state.document;
    const activeLayerId = state.activeLayerId;
    if (!doc || !activeLayerId) return;

    const layer = doc.layers[activeLayerId];
    if (!layer) return;
    
    zoom = state.zoom;

    dragging = true;
    start = { x: e.x, y: e.y };
    initialPos = { ...layer.position };

    ctx.startAction("Transform layer");
  };

  const onPointerMove = (e: PointerData) => {
    if (!dragging) return;

    const state = useEditorStore.getState();
    const doc = state.document;
    const activeLayerId = state.activeLayerId;
    if (!doc || !activeLayerId) return;

    const dx = e.x - start.x;
    const dy = e.y - start.y;

    state.updateLayerPosition(
      activeLayerId,
      initialPos.x + dx,
      initialPos.y + dy
    );
  };

  const onPointerUp = () => {
    dragging = false;
  };

  return {
    id: "transform",
    cursor: "move",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
