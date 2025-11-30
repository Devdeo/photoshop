import type { Tool, PointerData } from "./ToolBase";
import { startCrop, getCropBox, moveCrop, resizeCrop } from "@/core/crop/cropState";

export function createCropTool(): Tool {
  let dragging = false;
  let mode: "move" | "resize" | null = null;
  let handle: string | null = null;
  let start = { x: 0, y: 0 };

  function hitHandle(px: number, py: number, crop: {x: number, y: number, width: number, height: number}) {
    const handles = [
      { id: "nw", x: crop.x, y: crop.y },
      { id: "ne", x: crop.x + crop.width, y: crop.y },
      { id: "se", x: crop.x + crop.width, y: crop.y + crop.height },
      { id: "sw", x: crop.x, y: crop.y + crop.height },
    ];

    for (const h of handles) {
      if (Math.abs(px - h.x) < 10 && Math.abs(py - h.y) < 10) return h.id;
    }
    return null;
  }

  const onPointerDown = (e: PointerData) => {
    const crop = getCropBox();
    if (!crop) return;

    start = { x: e.x, y: e.y };

    const h = hitHandle(e.x, e.y, crop);
    if (h) {
      mode = "resize";
      handle = h;
      dragging = true;
      return;
    }

    // inside crop?
    if (
      e.x > crop.x &&
      e.x < crop.x + crop.width &&
      e.y > crop.y &&
      e.y < crop.y + crop.height
    ) {
      mode = "move";
      dragging = true;
    }
  };

  const onPointerMove = (e: PointerData) => {
    if (!dragging) return;

    const dx = e.x - start.x;
    const dy = e.y - start.y;

    if (mode === "move") moveCrop(dx, dy);
    if (mode === "resize" && handle) resizeCrop(handle, dx, dy);

    start = { x: e.x, y: e.y };
  };

  const onPointerUp = () => {
    dragging = false;
    mode = null;
    handle = null;
  };

  return {
    id: "crop",
    cursor: "crosshair",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
