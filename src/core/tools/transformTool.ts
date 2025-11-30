
// src/core/tools/transformTool.ts
import type { Tool, PointerData } from "./ToolBase";
import { useEditorStore } from "@/state/useEditorStore";
import { computeTransformBox } from "@/core/transform/computeBox";
import { hitTestTransformHandles } from "@/core/transform/handleHitTest";
import type { AnyLayer } from "../document/types";
import { clearAllLayerCache } from "../rendering/cacheStore";
import { markDirty } from "../rendering/dirtyTracker";

export function createTransformTool(): Tool {
  let mode: "move" | "scale" | "rotate" | null = null;
  let handleId: string | null = null;

  let start = { x: 0, y: 0 };
  let initial: AnyLayer | null = null;

  const onPointerDown = (e: PointerData) => {
    const state = useEditorStore.getState();
    const doc = state.document;
    const layerId = state.activeLayerId;

    if (!doc || !layerId) return;

    const layer = doc.layers[layerId];
    if (!layer) return;

    const box = computeTransformBox(layer);
    handleId = hitTestTransformHandles(e.x, e.y, box);

    start = { x: e.x, y: e.y };
    initial = structuredClone(layer);

    if (handleId === "rotate") mode = "rotate";
    else if (handleId) mode = "scale";
    else mode = "move";
  };

  const onPointerMove = (e: PointerData) => {
    if (!mode || !initial) return;

    const dx = e.x - start.x;
    const dy = e.y - start.y;

    const state = useEditorStore.getState();
    const doc = state.document;
    const layerId = state.activeLayerId;
    if (!doc || !layerId) return;
    
    clearAllLayerCache();
    markDirty(0, 0, doc.meta.width, doc.meta.height);

    let newLayer = { ...initial };

    if (mode === "move") {
      newLayer.position.x = initial.position.x + dx;
      newLayer.position.y = initial.position.y + dy;
    }

    if (mode === "scale") {
      let w = initial.size.width;
      let h = initial.size.height;

      if (handleId === "se") {
        w += dx;
        h += dy;
      }
      if (handleId === "ne") {
        w += dx;
        h -= dy;
        newLayer.position.y = initial.position.y + dy;
      }
      if (handleId === "sw") {
        w -= dx;
        h += dy;
        newLayer.position.x = initial.position.x + dx;
      }
      if (handleId === "nw") {
        w -= dx;
        h -= dy;
        newLayer.position.x = initial.position.x + dx;
        newLayer.position.y = initial.position.y + dy;
      }

      w = Math.max(10, w);
      h = Math.max(10, h);

      newLayer.size = { width: w, height: h };
    }

    if (mode === "rotate") {
      const cx = initial.position.x + initial.size.width / 2;
      const cy = initial.position.y + initial.size.height / 2;

      const angle = Math.atan2(e.y - cy, e.x - cx);
      newLayer.rotation = (angle * 180) / Math.PI + 90; //+90 to align with corner
    }

    const updatedDoc = {
      ...doc,
      layers: { ...doc.layers, [layerId]: newLayer },
    };

    state.setDocument(updatedDoc);
  };

  const onPointerUp = () => {
    if (mode) {
      useEditorStore.getState().pushHistory(`${mode} layer`);
    }
    mode = null;
    handleId = null;
    initial = null;
  };

  return {
    id: "transform",
    cursor: "move",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}

    