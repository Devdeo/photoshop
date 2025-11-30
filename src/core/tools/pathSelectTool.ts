// src/core/tools/pathSelectTool.ts
"use client";

import type { Tool, PointerData, ToolContext } from "./ToolBase";
import { useEditorStore } from "@/state/useEditorStore";
import { hitTestPoint, hitTestHandles } from "@/core/vector/pathOps";
import type { VecLayer } from "../vector/vecTypes";
import { clearLayerCache } from "../rendering/cacheStore";
import { markDirty } from "../rendering/dirtyTracker";

type DragTarget =
  | { kind: "anchor"; pathIndex: number; pointIndex: number }
  | { kind: "handleIn"; pathIndex: number; pointIndex: number }
  | { kind: "handleOut"; pathIndex: number; pointIndex: number }
  | null;

export function createPathSelectTool(): Tool {
  let drag: DragTarget = null;
  let dragging = false;

  const onPointerDown = (e: PointerData, ctx: ToolContext) => {
    if (e.buttons !== 1) return;

    const { document: doc, activeLayerId } = useEditorStore.getState();
    if (!doc || !activeLayerId) return;

    const layer = doc.layers[activeLayerId] as VecLayer;
    if (!layer || layer.type !== "vector") return;

    drag = null;

    for (let pi = 0; pi < layer.paths.length; pi++) {
      const path = layer.paths[pi];
      const hitHandle = hitTestHandles(path, e.x, e.y);
      if (hitHandle) {
        drag = { ...hitHandle, pathIndex: pi };
        break;
      }
      const hitAnchor = hitTestPoint(path, e.x, e.y);
      if (hitAnchor) {
        drag = { ...hitAnchor, pathIndex: pi };
        if (!e.shiftKey) {
            path.points.forEach(p => p.selected = false);
        }
        path.points[hitAnchor.index].selected = true;
        break;
      }
    }
    
    if (drag) {
        dragging = true;
        ctx.history.pushHistory("Edit Vector Path");
    } else {
        // Deselect all points if clicking on nothing
        layer.paths.forEach(p => p.points.forEach(pt => pt.selected = false));
    }
    
    clearLayerCache(activeLayerId);
    markDirty(0,0,doc.meta.width,doc.meta.height);
    ctx.setDocument({ ...doc });
  };

  const onPointerMove = (e: PointerData, ctx: ToolContext) => {
    if (!dragging || !drag) return;

    const { document: doc, activeLayerId } = useEditorStore.getState();
    if (!doc || !activeLayerId) return;

    const layer = doc.layers[activeLayerId] as VecLayer;
    if (!layer || layer.type !== "vector") return;

    const { pathIndex, pointIndex, kind } = drag;
    const path = layer.paths[pathIndex];
    const p = path.points[pointIndex];
    
    if (kind === "anchor") {
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      p.x += dx;
      p.y += dy;
      p.cx1 += dx;
      p.cy1 += dy;
      p.cx2 += dx;
      p.cy2 += dy;
    } else if (kind === "handleIn") {
      p.cx1 = e.x;
      p.cy1 = e.y;
      if (p.smooth) {
        const dx = p.x - e.x;
        const dy = p.y - e.y;
        p.cx2 = p.x + dx;
        p.cy2 = p.y + dy;
      }
    } else if (kind === "handleOut") {
      p.cx2 = e.x;
      p.cy2 = e.y;
      if (p.smooth) {
        const dx = p.x - e.x;
        const dy = p.y - e.y;
        p.cx1 = p.x + dx;
        p.cy1 = p.y + dy;
      }
    }

    clearLayerCache(activeLayerId);
    markDirty(0,0,doc.meta.width,doc.meta.height);
    ctx.setDocument({ ...doc });
  };

  const onPointerUp = () => {
    dragging = false;
    drag = null;
  };

  return {
    id: "pathSelect",
    label: "Path Select",
    cursor: "pointer",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
