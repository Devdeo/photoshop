// src/core/tools/selectRectTool.ts
import type { Tool, PointerData, ToolContext } from "./ToolBase";
import {
  createEmptyMask,
  clearSelection,
  getSelectionMask,
} from "@/core/selection/selectionState";
import { useEditorStore } from "@/state/useEditorStore";
import { markDirty } from "../rendering/dirtyTracker";

export function createRectSelectTool(): Tool {
  let selecting = false;
  let start = { x: 0, y: 0 };
  let end = { x: 0, y: 0 };
  let mode: 'replace' | 'add' | 'subtract' = 'replace';

  const onPointerDown = (e: PointerData, ctx: ToolContext) => {
    if (e.buttons !== 1) return;
    
    const doc = ctx.document;
    if (!doc) return;

    selecting = true;
    start = { x: Math.round(e.x), y: Math.round(e.y) };
    end = start;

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
    if (!selecting) return;
    end = { x: Math.round(e.x), y: Math.round(e.y) };

    const path = new Path2D();
    path.rect(start.x, start.y, end.x - start.x, end.y - start.y);
    useEditorStore.setState({ selectionPath: path });
    markDirty(0,0,ctx.document.meta.width,ctx.document.meta.height);
  };

  const onPointerUp = (e: PointerData, ctx: ToolContext) => {
    if (!selecting) return;
    selecting = false;

    const mask = getSelectionMask();
    if (!mask) return;

    const left = Math.min(start.x, end.x);
    const right = Math.max(start.x, end.x);
    const top = Math.min(start.y, end.y);
    const bottom = Math.max(start.y, end.y);
    
    for (let y = top; y < bottom; y++) {
      for (let x = left; x < right; x++) {
        if (x < 0 || y < 0 || x >= mask.width || y >= mask.height) continue;
        const idx = (y * mask.width + x) * 4;
        let value = 255;
        if (mode === 'subtract') value = 0;

        if (mode === 'add') {
            mask.data[idx] = 255;
            mask.data[idx+1] = 255;
            mask.data[idx+2] = 255;
            mask.data[idx+3] = 255;
        } else {
            mask.data[idx] = value;
            mask.data[idx+1] = value;
            mask.data[idx+2] = value;
            mask.data[idx+3] = 255;
        }
      }
    }
    markDirty(0,0,ctx.document.meta.width,ctx.document.meta.height);
  };

  return {
    id: "rectSelect",
    label: "Rectangle Select",
    cursor: "crosshair",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
