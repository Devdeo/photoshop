// src/core/tools/cropTool.ts
import type { Tool, PointerData, ToolContext } from "./ToolBase";
import { getCropBox, moveCrop, resizeCrop } from "@/core/crop/cropState";
import { useEditorStore } from "@/state/useEditorStore";
import { markDirty } from "../rendering/dirtyTracker";

export function createCropTool(): Tool {
  let dragging = false;
  let mode: "move" | "resize" | null = null;
  let handle: string | null = null;
  let start = { x: 0, y: 0 };
  let initialCropBox: {x: number, y: number, width: number, height: number} | null = null;

  const hitHandle = (px: number, py: number, crop: {x: number, y: number, width: number, height: number}) => {
    const handleSize = 10 / useEditorStore.getState().zoom; // Make handles easier to grab when zoomed out
    const handles = {
        nw: { x: crop.x, y: crop.y },
        ne: { x: crop.x + crop.width, y: crop.y },
        se: { x: crop.x + crop.width, y: crop.y + crop.height },
        sw: { x: crop.x, y: crop.y + crop.height },
    };
    for (const [id, pos] of Object.entries(handles)) {
      if (Math.hypot(px - pos.x, py - pos.y) < handleSize) return id;
    }
    return null;
  }

  const onPointerDown = (e: PointerData, ctx: ToolContext) => {
    if (e.buttons !== 1) return;
    const crop = getCropBox();
    if (!crop) return;

    start = { x: e.x, y: e.y };
    initialCropBox = {...crop};

    const h = hitHandle(e.x, e.y, crop);
    if (h) {
      mode = "resize";
      handle = h;
    } else if (e.x > crop.x && e.x < crop.x + crop.width && e.y > crop.y && e.y < crop.y + crop.height) {
      mode = "move";
    } else {
      mode = null;
    }
    
    if (mode) {
      dragging = true;
    }
  };

  const onPointerMove = (e: PointerData, ctx: ToolContext) => {
    if (!dragging || !initialCropBox) return;

    const dx = e.x - start.x;
    const dy = e.y - start.y;

    if (mode === "move") {
      moveCrop(dx, dy);
      start = {x: e.x, y: e.y}; // update start to prevent cumulative delta
    }
    if (mode === "resize" && handle) {
      resizeCrop(handle, dx, dy);
    }
    
    markDirty(0,0,ctx.document.meta.width, ctx.document.meta.height);
    ctx.setDocument({...ctx.document});
  };

  const onPointerUp = () => {
    dragging = false;
    mode = null;
    handle = null;
    initialCropBox = null;
  };

  return {
    id: "crop",
    label: "Crop Tool",
    cursor: "crosshair",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
