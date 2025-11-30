// src/core/tools/shapeTool.ts
"use client";

import type { Tool, PointerData, ToolContext } from "./ToolBase";
import { useEditorStore } from "@/state/useEditorStore";
import { createShapePath } from "@/core/vector/shapeFactory";
import type { VecLayer } from "../vector/vecTypes";

export function createShapeTool(): Tool {
  let start = { x: 0, y: 0 };
  let tempShapeLayer: VecLayer | null = null;
  let drawing = false;

  let shapeType = "rect"; // Default shape
  let shapeOptions = {};

  return {
    id: "shape",
    label: "Shape Tool",
    cursor: "crosshair",

    // Custom method for this tool
    setShape(type: string, opts = {}) {
      shapeType = type;
      shapeOptions = opts;
    },

    onPointerDown(e: PointerData, ctx: ToolContext) {
      if (e.buttons !== 1) return;
      drawing = true;
      start = { x: e.x, y: e.y };
      const s = useEditorStore.getState();

      const newLayer: VecLayer = {
        id: "vector-" + crypto.randomUUID().slice(0, 6),
        type: "vector",
        name: `${shapeType.charAt(0).toUpperCase() + shapeType.slice(1)}`,
        visible: true,
        opacity: 1,
        blendMode: "normal",
        position: {x: start.x, y: start.y},
        size: {width: 1, height: 1},
        rotation: 0,
        stroke: "#000000",
        fill: "#ffffff",
        strokeWidth: 2,
        paths: [],
        styles: {},
        filters: {},
      };
      
      tempShapeLayer = newLayer;
      s.addLayer(newLayer);
      s.setActiveLayer(newLayer.id);
      ctx.history.pushHistory("Create Shape");
    },

    onPointerMove(e: PointerData, ctx: ToolContext) {
      if (!drawing || !tempShapeLayer) return;
      const s = useEditorStore.getState();

      const w = e.x - start.x;
      const h = e.y - start.y;

      const newPath = createShapePath(shapeType, 0, 0, w, h, shapeOptions);
      
      s.updateLayer(tempShapeLayer.id, (layer) => {
        const vecLayer = layer as VecLayer;
        return {
          ...vecLayer,
          paths: [newPath],
          position: {x: Math.min(start.x, e.x), y: Math.min(start.y, e.y)},
          size: {width: Math.abs(w), height: Math.abs(h)}
        }
      });
    },

    onPointerUp() {
      if (drawing) {
        useEditorStore.getState().setDocument({...useEditorStore.getState().document!});
      }
      drawing = false;
      tempShapeLayer = null;
    },
  };
}
