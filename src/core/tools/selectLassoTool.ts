// src/core/tools/selectLassoTool.ts
import type { Tool, PointerData } from "./ToolBase";
import {
  createEmptyMask,
  clearSelection,
  setSelectionPixel,
} from "@/core/selection/selectionState";
import { polygonSelectionMask } from "@/core/selection/lasso";
import { useEditorStore } from "@/state/useEditorStore";

export function createLassoTool(): Tool {
  let points: { x: number; y: number }[] = [];
  let drawing = false;

  const onPointerDown = (e: PointerData) => {
    const doc = useEditorStore.getState().document;
    if (!doc) return;

    drawing = true;
    points = [{ x: e.x, y: e.y }];

    createEmptyMask(doc.meta.width, doc.meta.height);
    useEditorStore.setState({ selectionPath: null });
  };

  const onPointerMove = (e: PointerData) => {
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
  };

  const onPointerUp = () => {
    if (!drawing) return;
    drawing = false;

    clearSelection();

    const doc = useEditorStore.getState().document;
    if (!doc) return;

    // Close the polygon for the mask fill
    if (points.length > 2) {
       points.push(points[0]);
    }

    polygonSelectionMask(points, doc.meta.width, doc.meta.height, (x, y) =>
      setSelectionPixel(x, y, 255)
    );

    const path = new Path2D();
    if (points.length > 0) {
      path.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        path.lineTo(points[i].x, points[i].y);
      }
      path.closePath();
    }
    useEditorStore.setState({ selectionPath: path });
  };

  return {
    id: "lasso",
    cursor: "crosshair",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
