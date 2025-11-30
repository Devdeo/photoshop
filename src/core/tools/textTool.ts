// src/core/tools/textTool.ts
import type { Tool, PointerData, ToolContext } from "./ToolBase";
import { useEditorStore } from "@/state/useEditorStore";
import type { TextLayer } from "@/core/document/types";

export function createTextTool(): Tool {
  const onPointerDown = (e: PointerData, ctx: ToolContext) => {
    const { document: doc, setActiveLayer, setActiveTool } = useEditorStore.getState();
    if (!doc || e.buttons !== 1) return;

    const id = "text-" + crypto.randomUUID().slice(0, 6);

    const newLayer: TextLayer = {
      id,
      name: "Text Layer",
      type: "text",
      visible: true,
      opacity: 1,
      blendMode: "normal",
      position: { x: e.x, y: e.y },
      size: { width: 300, height: 100 }, // Default size
      rotation: 0,
      text: "Double-click to edit",
      fontFamily: "Inter, system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
      fontSize: 32,
      fontWeight: "normal",
      fontStyle: "normal",
      color: "#000000",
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

    ctx.history.pushHistory("Add Text Layer");
    ctx.setDocument(newDoc);
    setActiveLayer(id);
    setActiveTool("transform"); // Switch to transform tool to allow immediate resizing/moving
  };

  return {
    id: "text",
    label: "Text Tool",
    cursor: "text",
    onPointerDown,
  };
}
