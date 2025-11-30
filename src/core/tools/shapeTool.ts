// src/core/tools/shapeTool.ts
import type { Tool, PointerData } from "./ToolBase";
import { useEditorStore } from "@/state/useEditorStore";
import type { VecLayer } from "@/core/vector/vecTypes";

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

    const layer: VecLayer = {
      id,
      name: "Shape",
      type: "vector",
      visible: true,
      opacity: 1,
      blendMode: "normal",
      position: { x: start.x, y: start.y },
      size: { width: 1, height: 1 },
      rotation: 0,
      paths: [
        {
          id: "path-1",
          closed: true,
          points: [
            { x: 0, y: 0, cx1: 0, cy1: 0, cx2: 0, cy2: 0, smooth: true },
            { x: 1, y: 0, cx1: 1, cy1: 0, cx2: 1, cy2: 0, smooth: true },
            { x: 1, y: 1, cx1: 1, cy1: 1, cx2: 1, cy2: 1, smooth: true },
            { x: 0, y: 1, cx1: 0, cy1: 1, cx2: 0, cy2: 1, smooth: true },
          ],
        },
      ],
      stroke: "#ffffff",
      fill: "#22c55e",
      strokeWidth: 2,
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

    const layer = doc.layers[tempLayerId] as VecLayer;
    if (!layer || layer.type !== "vector") return;

    const width = e.x - start.x;
    const height = e.y - start.y;

    const updatedLayer: VecLayer = {
      ...layer,
      position: { x: start.x, y: start.y },
      size: { width, height },
      paths: [
        {
          ...layer.paths[0],
          points: [
            { x: 0, y: 0, cx1: 0, cy1: 0, cx2: 0, cy2: 0, smooth: true },
            { x: width, y: 0, cx1: width, cy1: 0, cx2: width, cy2: 0, smooth: true },
            { x: width, y: height, cx1: width, cy1: height, cx2: width, cy2: height, smooth: true },
            { x: 0, y: height, cx1: 0, cy1: height, cx2: 0, cy2: height, smooth: true },
          ],
        },
      ],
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
