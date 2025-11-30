// src/core/tools/selectLassoTool.ts
import type { Tool, PointerData, ToolContext } from "./ToolBase";
import {
  createEmptyMask,
  clearSelection,
  setSelectionPixel,
  getSelectionMask,
} from "@/core/selection/selectionState";
import { polygonSelectionMask } from "@/core/selection/lasso";
import { useEditorStore } from "@/state/useEditorStore";
import { markDirty } from "../rendering/dirtyTracker";

export function createLassoTool(): Tool {
  let points: { x: number; y: number }[] = [];
  let drawing = false;
  let mode: 'replace' | 'add' | 'subtract' = 'replace';


  const onPointerDown = (e: PointerData, ctx: ToolContext) => {
    if (e.buttons !== 1) return;
    const doc = ctx.document;
    if (!doc) return;

    drawing = true;
    points = [{ x: e.x, y: e.y }];

    if (e.shiftKey) mode = 'add';
    else if (e.altKey) mode = 'subtract';
    else mode = 'replace';

    if (mode === 'replace') {
        clearSelection();
    }
    
    createEmptyMask(doc.meta.width, doc.meta.height);
    useEditorStore.setState({ selectionPath: null });
  };

  const onPointerMove = (e: PointerData, ctx: ToolContext) => {
    if (!drawing) return;
    points.push({ x: e.x, y: e.y });

    const path = new Path2D();
    if (points.length > 0) {
      path.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        path.lineTo(points[i].x, points[i].y);
      }
    }
    useEditorStore.setState({ selectionPath: path });
    markDirty(0,0,ctx.document.meta.width,ctx.document.meta.height);
  };

  const onPointerUp = (e: PointerData, ctx: ToolContext) => {
    if (!drawing) return;
    drawing = false;

    const doc = ctx.document;
    if (!doc) return;
    
    const mask = getSelectionMask();
    if(!mask) return;

    const value = mode === 'subtract' ? 0 : 255;
    
    polygonSelectionMask(points, doc.meta.width, doc.meta.height, (x, y) => {
        if (x < 0 || y < 0 || x >= mask.width || y >= mask.height) return;
        const idx = (y * mask.width + x) * 4;
        mask.data[idx] = value;
        mask.data[idx+1] = value;
        mask.data[idx+2] = value;
        mask.data[idx+3] = 255;
    });

    const path = new Path2D();
    if (points.length > 0) {
      path.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        path.lineTo(points[i].x, points[i].y);
      }
      path.closePath();
    }
    useEditorStore.setState({ selectionPath: path });
    markDirty(0,0,doc.meta.width,doc.meta.height);
  };

  return {
    id: "lasso",
    label: "Lasso Select",
    cursor: "crosshair",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
