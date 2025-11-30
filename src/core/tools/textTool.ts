// src/core/tools/textTool.ts
import type { Tool, PointerData } from "./ToolBase";
import { useEditorStore } from "@/state/useEditorStore";
import type { TextLayer } from "@/core/document/types";

export function createTextTool(): Tool {
  const onPointerDown = (e: PointerData) => {
    const state = useEditorStore.getState();
    const doc = state.document;
    if (!doc) return;

    const id = "text-" + crypto.randomUUID().slice(0, 6);

    const newLayer: TextLayer = {
      id,
      name: "Text",
      type: "text",
      visible: true,
      opacity: 1,
      blendMode: "normal",
      position: { x: e.x, y: e.y },
      size: { width: 150, height: 50 },
      rotation: 0,
      text: "New Text",
      fontSize: 32,
      color: "#ffffff",
      align: "left",
    };

    const newDoc = {
      ...doc,
      layers: {
        ...doc.layers,
        [id]: newLayer,
      },
      layerOrder: [id, ...doc.layerOrder],
    };

    state.setDocument(newDoc);
    state.setActiveLayer(id);
    state.setActiveTool("transform"); // Switch to transform tool after creating text
  };

  return {
    id: "text",
    cursor: "text",
    onPointerDown,
  };
}
