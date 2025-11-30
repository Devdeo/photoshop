"use client";

import type { Tool, PointerData } from "./ToolBase";
import { useEditorStore } from "@/state/useEditorStore";
import { createShapePath } from "@/core/vector/shapeFactory";
import { VecLayer } from "../vector/vecTypes";

export function createShapeTool(): Tool {
  let start = { x: 0, y: 0 };
  let tempShape: VecLayer | null = null;

  let shapeType = "rect";
  let shapeOptions = {};

  return {
    id: "shape",
    cursor: "crosshair",

    setShapeType(type: string, opts = {}) {
      shapeType = type;
      shapeOptions = opts;
    },

    onPointerDown(e: PointerData) {
      start = { x: e.x, y: e.y };

      const s = useEditorStore.getState();
      const doc = s.document;
      if (!doc) return;

      const vec: VecLayer = {
        id: "vector-" + crypto.randomUUID().slice(0, 6),
        type: "vector",
        name: "Shape",
        visible: true,
        opacity: 1,
        blendMode: "normal",
        position: {x: 0, y: 0},
        size: {width: 0, height: 0},
        rotation: 0,
        stroke: "#ffffff",
        fill: "#000000",
        strokeWidth: 2,
        paths: [],
        styles: {},
        filters: {},
      };

      const newDoc = {
        ...doc,
        layers: {
          ...doc.layers,
          [vec.id]: vec,
        },
        layerOrder: [vec.id, ...doc.layerOrder]
      }

      tempShape = vec;
      s.setDocument(newDoc);
      s.setActiveLayer(vec.id);
    },

    onPointerMove(e: PointerData) {
      if (!tempShape) return;
      const s = useEditorStore.getState();
      const doc = s.document;
      if (!doc) return;

      const w = e.x - start.x;
      const h = e.y - start.y;

      const newPath = createShapePath(shapeType, start.x, start.y, w, h, shapeOptions);
      tempShape.paths = [newPath];
      tempShape.position = {x: Math.min(start.x, e.x), y: Math.min(start.y, e.y) };
      tempShape.size = {width: Math.abs(w), height: Math.abs(h)};


      const newDoc = {
        ...doc,
        layers: {
            ...doc.layers,
            [tempShape.id]: {
                ...tempShape,
            }
        }
      };

      s.setDocument(newDoc);
    },

    onPointerUp() {
        if (tempShape) {
            useEditorStore.getState().pushHistory("Create Shape");
        }
      tempShape = null;
    },
  };
}
