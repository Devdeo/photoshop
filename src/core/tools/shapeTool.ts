// src/core/tools/shapeTool.ts
import type { Tool, PointerData } from "./ToolBase";
import { useEditorStore } from "@/state/useEditorStore";
import type { VectorLayer, VectorShape } from "@/core/document/types";

export function createShapeTool(): Tool {
  let drawing = false;
  let start = { x: 0, y: 0 };
  let tempLayerId: string | null = null;

  const onPointerDown = (e: PointerData) => {
    const state = useEditorStore.getState();
    const doc = state.document;
    if (!doc) return;

    drawing = true;
    start = { x: e.x, y: e.y };

    const id = "shape-" + crypto.randomUUID().slice(0, 6);

    const shape: VectorShape = {
      id: "shape-rect-1",
      type: "rect",
      x: 0,
      y: 0,
      width: 1,
      height: 1,
      fill: "#22c55e",
      stroke: "#ffffff",
      strokeWidth: 0,
    };

    const layer: VectorLayer = {
      id,
      name: "Shape",
      type: "vector",
      visible: true,
      opacity: 1,
      blendMode: "normal",
      position: { x: start.x, y: start.y },
      shapes: [shape],
    };

    const newDoc = {
      ...doc,
      layers: { ...doc.layers, [id]: layer },
      layerOrder: [id, ...doc.layerOrder],
    };

    tempLayerId = id;
    state.setDocument(newDoc);
    state.setActiveLayer(id);
  };

  const onPointerMove = (e: PointerData) => {
    if (!drawing || !tempLayerId) return;

    const state = useEditorStore.getState();
    const doc = state.document;
    if (!doc) return;

    const layer = doc.layers[tempLayerId] as VectorLayer;
    if (!layer || layer.type !== "vector") return;

    const shape = layer.shapes[0];
    const x2 = e.x;
    const y2 = e.y;
    const x1 = layer.position.x;
    const y1 = layer.position.y;

    const newShape: VectorShape = {
      ...shape,
      width: x2 - x1,
      height: y2 - y1,
    };

    const updatedLayer: VectorLayer = {
      ...layer,
      shapes: [newShape],
    };

    const newDoc = {
      ...doc,
      layers: {
        ...doc.layers,
        [tempLayerId]: updatedLayer,
      },
    };

    state.setDocument(newDoc);
  };

  const onPointerUp = () => {
    drawing = false;
    tempLayerId = null;
    useEditorStore.getState().setActiveTool("transform");
  };

  return {
    id: "shape",
    cursor: "crosshair",
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
