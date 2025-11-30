"use client";

import type { Tool, PointerData } from "./ToolBase";
import { useEditorStore } from "@/state/useEditorStore";
import { hitTestPoint } from "@/core/vector/pathOps";
import type { VecPath, VecLayer } from "@/core/vector/vecTypes";

export function createPathSelectTool(): Tool {
  let hover: {path: VecPath, index: number} | null = null;

  const onPointerDown = (e: PointerData) => {
    const s = useEditorStore.getState();
    const doc = s.document;
    const id = s.activeLayerId;

    if (!doc || !id) return;

    const layer = doc.layers[id];
    if (layer.type !== "vector") return;

    for (const path of (layer as VecLayer).paths) {
      const hit = hitTestPoint(path, e.x, e.y);
      if (hit) {
        hover = { path, index: hit.index };
        break;
      }
    }
  };

  const onPointerMove = (e: PointerData) => {
    if (!hover) return;

    const { path, index } = hover;
    const p = path.points[index];
    p.x = e.x;
    p.y = e.y;

    const s = useEditorStore.getState();
    s.setDocument({ ...s.document! });
  };

  const onPointerUp = () => {
    hover = null;
  };

  return {
    id: "pathSelect",
    cursor: "pointer",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
