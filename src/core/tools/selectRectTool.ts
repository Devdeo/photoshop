// src/core/tools/selectRectTool.ts
import type { Tool, PointerData } from "./ToolBase";
import {
  createEmptyMask,
  clearSelection,
  setSelectionPixel,
} from "@/core/selection/selectionState";
import { rectSelectionMask } from "@/core/selection/rectSelect";
import { useEditorStore } from "@/state/useEditorStore";

export function createRectSelectTool(): Tool {
  let selecting = false;
  let start = { x: 0, y: 0 };
  let end = { x: 0, y: 0 };

  const onPointerDown = (e: PointerData) => {
    const doc = useEditorStore.getState().document;
    if (!doc) return;

    selecting = true;
    start = { x: e.x, y: e.y };
    end = start;

    createEmptyMask(doc.meta.width, doc.meta.height);
    useEditorStore.setState({ selectionPath: null });
  };

  const onPointerMove = (e: PointerData) => {
    if (!selecting) return;
    end = { x: e.x, y: e.y };

    const path = new Path2D();
    path.rect(start.x, start.y, end.x - start.x, end.y - start.y);
    useEditorStore.setState({ selectionPath: path });
  };

  const onPointerUp = () => {
    if (!selecting) return;
    selecting = false;

    clearSelection();

    rectSelectionMask(start.x, start.y, end.x, end.y, (x, y) =>
      setSelectionPixel(x, y, 255)
    );
    // Final path is stored in state, no need to update here
  };

  return {
    id: "rectSelect",
    cursor: "crosshair",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
