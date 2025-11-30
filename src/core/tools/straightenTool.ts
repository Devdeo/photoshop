import type { Tool, PointerData } from "./ToolBase";
import { getCropBox } from "@/core/crop/cropState";

let angle = 0;

export function getStraightenAngle() {
  return angle;
}

export function createStraightenTool(): Tool {
  let dragging = false;
  let start = { x: 0, y: 0 };

  const onPointerDown = (e: PointerData) => {
    dragging = true;
    start = { x: e.x, y: e.y };
  };

  const onPointerMove = (e: PointerData) => {
    if (!dragging) return;

    const dx = e.x - start.x;
    angle = dx * 0.1; // small rotation per pixel
  };

  const onPointerUp = () => {
    dragging = false;
  };

  return {
    id: "straighten",
    cursor: "ns-resize",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
