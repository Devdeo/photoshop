// src/core/tools/penTool.ts
"use client";

import type { Tool, PointerData, ToolContext } from "./ToolBase";
import { useEditorStore } from "@/state/useEditorStore";
import { createPath, addPoint, hitTestPoint } from "@/core/vector/pathOps";
import type { VecPath, VecLayer } from "@/core/vector/vecTypes";
import { clearLayerCache } from "../rendering/cacheStore";
import { markDirty } from "../rendering/dirtyTracker";

export function createPenTool(): Tool {
  let currentPath: VecPath | null = null;
  let dragPointIndex: number | null = null;
  let activeLayerId: string | null = null;

  const onPointerDown = (e: PointerData, ctx: ToolContext) => {
    if (e.buttons !== 1) return;
    const { document: doc, activeLayerId: currentActiveLayerId } = useEditorStore.getState();
    if (!doc) return;
    
    let layer = doc.layers[currentActiveLayerId as string] as VecLayer;

    // If no active layer, or active layer is not a vector layer, create a new one.
    if (!layer || layer.type !== 'vector') {
      const newLayerId = "vector-" + crypto.randomUUID().slice(0, 6);
      const newLayer: VecLayer = {
        id: newLayerId,
        type: "vector",
        name: "Vector Path",
        visible: true,
        opacity: 1,
        blendMode: "normal",
        position: {x: 0, y: 0},
        size: {width: doc.meta.width, height: doc.meta.height},
        rotation: 0,
        stroke: "#000000",
        fill: "rgba(0,0,0,0)",
        strokeWidth: 2,
        paths: [],
        styles: {},
        filters: {},
      };
      ctx.setDocument({...doc, layers: {...doc.layers, [newLayerId]: newLayer}, layerOrder: [newLayerId, ...doc.layerOrder]});
      ctx.setActiveLayer(newLayerId);
      layer = newLayer;
      activeLayerId = newLayerId;
      currentPath = null;
    } else {
        activeLayerId = currentActiveLayerId;
    }

    if (!currentPath) {
      currentPath = createPath();
      layer.paths.push(currentPath);
      ctx.history.pushHistory("Start Pen Path");
    }

    const hit = hitTestPoint(currentPath, e.x, e.y);
    if (hit && hit.type === "anchor") {
      if (hit.index === 0 && currentPath.points.length > 1) {
        currentPath.closed = true;
        currentPath = null; // Finalize path
      } else {
        dragPointIndex = hit.index; // Drag existing point
      }
    } else {
      addPoint(currentPath, e.x, e.y);
      dragPointIndex = currentPath.points.length - 1;
    }
    
    clearLayerCache(activeLayerId!);
    markDirty(0,0, doc.meta.width, doc.meta.height);
    ctx.setDocument({ ...doc });
  };

  const onPointerMove = (e: PointerData, ctx: ToolContext) => {
    if (dragPointIndex === null || !currentPath || !activeLayerId) return;

    const { document: doc } = useEditorStore.getState();
    if (!doc) return;

    const layer = doc.layers[activeLayerId] as VecLayer;
    const p = currentPath.points[dragPointIndex];
    
    const dx = e.x - p.x;
    const dy = e.y - p.y;
    
    p.cx2 = e.x;
    p.cy2 = e.y;
    
    // Symmetric handle
    p.cx1 = p.x - dx;
    p.cy1 = p.y - dy;
    
    clearLayerCache(activeLayerId);
    markDirty(0,0, doc.meta.width, doc.meta.height);
    ctx.setDocument({ ...doc });
  };

  const onPointerUp = () => {
    dragPointIndex = null;
    if (currentPath && currentPath.closed) {
        currentPath = null;
    }
  };

  return {
    id: "pen",
    label: "Pen Tool",
    cursor: "crosshair",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
