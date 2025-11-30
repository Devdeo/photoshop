// src/core/tools/transformTool.ts
import type { Tool, PointerData, ToolContext } from "./ToolBase";
import { useEditorStore } from "@/state/useEditorStore";
import { computeTransformBox } from "@/core/transform/computeBox";
import { hitTestTransformHandles } from "@/core/transform/handleHitTest";
import type { AnyLayer } from "../document/types";
import { clearAllLayerCache } from "../rendering/cacheStore";
import { markDirty } from "../rendering/dirtyTracker";

export function createTransformTool(): Tool {
  let mode: "move" | "scale" | "rotate" | null = null;
  let handleId: string | null = null;
  let dragging = false;

  let start = { x: 0, y: 0 };
  let initialLayer: AnyLayer | null = null;
  let initialBox: {x:number, y:number}[] = [];

  const onPointerDown = (e: PointerData, ctx: ToolContext) => {
    if (e.buttons !== 1) return;

    const { document: doc, activeLayerId } = useEditorStore.getState();
    if (!doc || !activeLayerId) return;

    const layer = doc.layers[activeLayerId];
    if (!layer) return;

    const box = computeTransformBox(layer);
    const zoom = useEditorStore.getState().zoom;
    const hitHandleId = hitTestTransformHandles(e.x, e.y, box, zoom);

    start = { x: e.x, y: e.y };
    initialLayer = structuredClone(layer);
    initialBox = box;
    dragging = true;

    if (hitHandleId === "rotate") {
        mode = "rotate";
    } else if (hitHandleId) {
        mode = "scale";
        handleId = hitHandleId;
    } else {
        mode = "move";
    }

    ctx.history.pushHistory(`${mode.charAt(0).toUpperCase() + mode.slice(1)} Layer`);
  };

  const onPointerMove = (e: PointerData, ctx: ToolContext) => {
    if (!dragging || !mode || !initialLayer) return;

    const { document: doc, activeLayerId, setDocument } = useEditorStore.getState();
    if (!doc || !activeLayerId) return;

    clearAllLayerCache();
    markDirty(0, 0, doc.meta.width, doc.meta.height);

    let newLayer = { ...doc.layers[activeLayerId] };
    const dx = e.x - start.x;
    const dy = e.y - start.y;

    if (mode === "move") {
      newLayer.position = {
        x: initialLayer.position.x + dx,
        y: initialLayer.position.y + dy,
      };
    }

    if (mode === "scale" && handleId) {
      // This is a simplified scaling logic. A proper implementation would handle rotation.
      let w = initialLayer.size.width;
      let h = initialLayer.size.height;
      let x = initialLayer.position.x;
      let y = initialLayer.position.y;
      
      const aspect = w / h;

      if (handleId.includes("e")) { w += dx; }
      if (handleId.includes("w")) { w -= dx; x += dx; }
      if (handleId.includes("s")) { h += dy; }
      if (handleId.includes("n")) { h -= dy; y += dy; }

      if (e.shiftKey) {
        if (handleId.includes('e') || handleId.includes('w')) {
            h = w / aspect;
        } else {
            w = h * aspect;
        }
      }

      newLayer.size = { width: Math.max(10, w), height: Math.max(10, h) };
      newLayer.position = {x, y};
    }

    if (mode === "rotate") {
      const cx = initialLayer.position.x + initialLayer.size.width / 2;
      const cy = initialLayer.position.y + initialLayer.size.height / 2;
      const startAngle = Math.atan2(start.y - cy, start.x - cx);
      const currentAngle = Math.atan2(e.y - cy, e.x - cx);
      const angleDelta = currentAngle - startAngle;
      
      let newRotation = initialLayer.rotation + (angleDelta * 180 / Math.PI);
      if (e.shiftKey) {
        newRotation = Math.round(newRotation / 15) * 15;
      }
      newLayer.rotation = newRotation;
    }

    setDocument({
      ...doc,
      layers: { ...doc.layers, [activeLayerId]: newLayer },
    });
  };

  const onPointerUp = () => {
    if (dragging) {
        useEditorStore.getState().setDocument({...useEditorStore.getState().document!});
    }
    dragging = false;
    mode = null;
    handleId = null;
    initialLayer = null;
  };

  return {
    id: "transform",
    label: "Free Transform",
    cursor: "move",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
