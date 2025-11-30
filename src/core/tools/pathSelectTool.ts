"use client";

import type { Tool, PointerData } from "./ToolBase";
import { useEditorStore } from "@/state/useEditorStore";
import { hitTestPoint, hitTestHandles } from "@/core/vector/pathOps";
import type { VecLayer } from "../vector/vecTypes";

type DragTarget =
  | { kind: "anchor"; pathIndex: number; pointIndex: number }
  | { kind: "handleIn"; pathIndex: number; pointIndex: number }
  | { kind: "handleOut"; pathIndex: number; pointIndex: number }
  | null;

export function createPathSelectTool(): Tool {
  let drag: DragTarget = null;

  const onPointerDown = (e: PointerData) => {
    const state = useEditorStore.getState();
    const doc = state.document;
    const activeLayerId = state.activeLayerId;

    if (!doc || !activeLayerId) return;

    const layer = doc.layers[activeLayerId] as VecLayer;
    if (!layer || layer.type !== "vector") return;

    const x = e.x;
    const y = e.y;

    drag = null;

    // search through all paths for a handle, then anchors
    for (let pi = 0; pi < layer.paths.length; pi++) {
      const path = layer.paths[pi];

      const handleHit = hitTestHandles(path, x, y);
      if (handleHit) {
        drag = {
          kind: handleHit.type,
          pathIndex: pi,
          pointIndex: handleHit.index,
        };
        return;
      }

      const anchorHit = hitTestPoint(path, x, y);
      if (anchorHit) {
        drag = {
          kind: "anchor",
          pathIndex: pi,
          pointIndex: anchorHit.index,
        };
        // set selection
        path.points.forEach((p, idx) => {
          p.selected = idx === anchorHit.index;
        });
        state.setDocument({ ...doc });
        return;
      }
    }
  };

  const onPointerMove = (e: PointerData) => {
    if (!drag) return;

    const state = useEditorStore.getState();
    const doc = state.document;
    const activeLayerId = state.activeLayerId;
    if (!doc || !activeLayerId) return;

    const layer = doc.layers[activeLayerId] as VecLayer;
    if (!layer || layer.type !== "vector") return;

    const { pathIndex, pointIndex, kind } = drag;
    const path = layer.paths[pathIndex];
    const p = path.points[pointIndex];
    const x = e.x;
    const y = e.y;

    if (kind === "anchor") {
      const dx = x - p.x;
      const dy = y - p.y;

      p.x = x;
      p.y = y;
      p.cx1 += dx;
      p.cy1 += dy;
      p.cx2 += dx;
      p.cy2 += dy;
    } else if (kind === "handleIn") {
      p.cx1 = x;
      p.cy1 = y;
      if (p.smooth) {
        // move opposite handle symmetrically
        const vx = p.x - x;
        const vy = p.y - y;
        p.cx2 = p.x + vx;
        p.cy2 = p.y + vy;
      }
    } else if (kind === "handleOut") {
      p.cx2 = x;
      p.cy2 = y;
      if (p.smooth) {
        const vx = p.x - x;
        const vy = p.y - y;
        p.cx1 = p.x + vx;
        p.cy1 = p.y + vy;
      }
    }

    state.setDocument({ ...doc });
  };

  const onPointerUp = () => {
    drag = null;
  };

  return {
    id: "pathSelect",
    cursor: "pointer",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
