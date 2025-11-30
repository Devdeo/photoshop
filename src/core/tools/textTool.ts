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
      size: { width: 300, height: 100 },
      rotation: 0,
      text: "Double-click to edit",
      fontFamily: "Inter, system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
      fontSize: 32,
      fontWeight: "normal",
      fontStyle: "normal",
      color: "#ffffff",
      align: "left",
      lineHeight: 1.3,
      letterSpacing: 0,
      styles: {},
      filters: {},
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
