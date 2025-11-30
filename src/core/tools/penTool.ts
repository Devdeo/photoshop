"use client";

import type { Tool, PointerData } from "./ToolBase";
import { useEditorStore } from "@/state/useEditorStore";
import { createPath, addPoint, hitTestPoint } from "@/core/vector/pathOps";
import type { VecPath, VecLayer } from "@/core/vector/vecTypes";

export function createPenTool(): Tool {
  let currentPath: VecPath | null = null;
  let dragPoint: number | null = null;

  const onPointerDown = (e: PointerData) => {
    const s = useEditorStore.getState();
    const doc = s.document;
    const id = s.activeLayerId;

    if (!doc || !id) return;

    const layer = doc.layers[id];
    if (layer.type !== "vector") return;

    // check hit existing point
    if (currentPath) {
      const hit = hitTestPoint(currentPath, e.x, e.y);
      if (hit && hit.type === "anchor") {
        dragPoint = hit.index;
        return;
      }
    }

    // create path if missing
    if (!currentPath) {
      currentPath = createPath();
      (layer as VecLayer).paths.push(currentPath);
    }

    addPoint(currentPath, e.x, e.y);
    s.setDocument({ ...doc });
  };

  const onPointerMove = (e: PointerData) => {
    if (dragPoint === null || !currentPath) return;

    const p = currentPath.points[dragPoint];
    p.x = e.x;
    p.y = e.y;
    p.cx1 = e.x;
    p.cy1 = e.y;
    p.cx2 = e.x;
    p.cy2 = e.y;

    const s = useEditorStore.getState();
    s.setDocument({ ...s.document! });
  };

  const onPointerUp = () => {
    dragPoint = null;
  };

  return {
    id: "pen",
    cursor: "crosshair",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
